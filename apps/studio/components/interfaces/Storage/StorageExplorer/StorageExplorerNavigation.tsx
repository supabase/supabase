import { useQueryClient } from '@tanstack/react-query'
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  type PropsWithChildren,
} from 'react'
import { toast } from 'sonner'

import { STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItem, StorageItemWithColumn } from '../Storage.types'
import { useArchivedFilesContext } from './ArchivedFilesContext'
import { getArchivedObjectsUnderFolder } from './archivedOverlay.utils'
import { getFolderListingsFilter } from './columnQuery.utils'
import {
  getPathAlongFoldersToIndex,
  getPathAlongOpenedFolders,
  parseStoragePath,
} from './StorageExplorer.utils'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { useStorageExplorerUrlState } from './useStorageExplorerUrlState'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

interface StorageExplorerNavigationContextValue {
  openFolderAtIndex: (columnIndex: number, folder: StorageItem) => void
  navigateToPath: (paths: string[]) => void
  goUpOneLevel: () => void
  truncateToColumn: (columnIndex: number) => void
  setPreviewedFile: (item: StorageItemWithColumn) => void
  clearPreviewedFile: () => void
}

/** Shared, so that closing several folders in a row leaves one toast. */
const MISSING_FOLDER_TOAST_ID = 'storage-explorer-missing-folder'

const StorageExplorerNavigationContext =
  createContext<StorageExplorerNavigationContextValue | null>(null)

export const useStorageExplorerNavigation = () => {
  const context = useContext(StorageExplorerNavigationContext)
  if (!context) {
    throw new Error(
      'useStorageExplorerNavigation must be used within a StorageExplorerNavigationProvider'
    )
  }
  return context
}

interface StorageExplorerNavigationProviderProps {
  isBucketReady: boolean
  searchString: string
}

/**
 * Syncs `?path` / `?preview` with the valtio store, which stays authoritative. Whichever
 * side moved last decides the direction — one writer each way is what stops it looping.
 */
export const StorageExplorerNavigationProvider = ({
  isBucketReady,
  searchString,
  children,
}: PropsWithChildren<StorageExplorerNavigationProviderProps>) => {
  const snap = useStorageExplorerStateSnapshot()
  const { urlPath, urlFolderPaths, urlPreview, setUrlLocation, setUrlPreview } =
    useStorageExplorerUrlState()

  const storePath = getPathAlongOpenedFolders(snap, false)
  const previewedFileName = snap.selectedFilePreview?.name
  const previewedFileId = snap.selectedFilePreview?.id
  const lastColumnIndex = snap.openedFolders.length
  const lastColumn = useStorageExplorerColumn(lastColumnIndex, { enabled: false })
  const queryClient = useQueryClient()
  const {
    isOverlayEnabled,
    archivedObjects,
    isArchiveIncomplete,
    listingUpdatedAt: archiveUpdatedAt,
  } = useArchivedFilesContext()
  const isLastColumnReady = !lastColumn.isPending && !lastColumn.isError
  /** `openedFolders` still belongs to another bucket (or nothing was restored yet). */
  const isRestorePending = snap.restoredBucketId !== snap.selectedBucket.id

  const previousStorePathRef = useRef(storePath)
  /** Marks a store move as deliberate navigation (push), not a mutation side effect (replace). */
  const navigationHistoryModeRef = useRef<'push' | null>(null)
  const previousPreviewRef = useRef(previewedFileName)
  const restoreFromUrl = useEffectEvent(() => {
    // The open preview belongs to the location being left. Forgetting it on both sides lets
    // `?preview` be resolved afresh once the new listing loads.
    previousPreviewRef.current = undefined
    snap.setSelectedFilePreview(undefined)
    snap.restoreOpenedFolders(urlFolderPaths)
  })

  const reconcileUrlToStore = useEffectEvent((history: 'push' | 'replace') => {
    setUrlLocation(
      { paths: parseStoragePath(storePath), preview: snap.selectedFilePreview?.name ?? null },
      { history }
    )
  })

  useEffect(() => {
    if (!isBucketReady) return

    const hasStoreChanged = storePath !== previousStorePathRef.current
    previousStorePathRef.current = storePath

    if (!isRestorePending && storePath !== urlPath && hasStoreChanged) {
      const history = navigationHistoryModeRef.current ?? 'replace'
      navigationHistoryModeRef.current = null
      reconcileUrlToStore(history)
    } else if (isRestorePending || storePath !== urlPath) {
      restoreFromUrl()
    } else {
      navigationHistoryModeRef.current = null
    }
  }, [isBucketReady, urlPath, storePath, isRestorePending, snap.selectedBucket.id])

  // Restoring `?preview` needs the full item, which only exists once its column has loaded.
  useEffect(() => {
    // Mid-restore the last column is still the one being replaced, so a missing file there proves nothing.
    if (!isBucketReady || !isLastColumnReady || isRestorePending || storePath !== urlPath) return

    const hasPreviewChangedInStore = previewedFileName !== previousPreviewRef.current
    previousPreviewRef.current = previewedFileName
    if (hasPreviewChangedInStore) return

    if (!urlPreview) {
      if (previewedFileName) snap.setSelectedFilePreview(undefined)
      return
    }

    const item = lastColumn.items.find(
      (columnItem) => columnItem.name === urlPreview && columnItem.type === STORAGE_ROW_TYPES.FILE
    )
    if (!item) {
      const isListingComplete = !searchString && !lastColumn.hasMoreItems
      if (isListingComplete) setUrlPreview(null)
      return
    }

    if (previewedFileId === item.id) return

    snap.setSelectedFilePreview({ ...item, columnIndex: lastColumnIndex })
    // oxlint-disable-next-line react/exhaustive-deps
  }, [
    isBucketReady,
    isLastColumnReady,
    isRestorePending,
    storePath,
    urlPath,
    urlPreview,
    previewedFileName,
    previewedFileId,
    lastColumn.path,
    lastColumn.items.length,
    searchString,
  ])

  const lastFolderName = snap.openedFolders.at(-1)
  /**
   * Listing a folder that doesn't exist isn't an error, it comes back empty, while a real one
   * always holds something, if only its placeholder. So the deepest folder is missing when
   * its listing is empty, and its parents are judged in turn as each becomes the deepest.
   */
  const isLastFolderMissing =
    isBucketReady &&
    !isRestorePending &&
    storePath === urlPath &&
    lastFolderName !== undefined &&
    !snap.itemSearchString &&
    !searchString &&
    !lastColumn.isFetching &&
    !lastColumn.isError &&
    lastColumn.isEmptyOnServer &&
    lastColumn.items.length === 0 &&
    // A folder being created shows in its parent before its placeholder is uploaded
    !snap.pendingRows[getPathAlongFoldersToIndex(snap, lastColumnIndex - 1)]?.some(
      (row) => row.item.name === lastFolderName
    ) &&
    // A folder whose files are all archived is empty in the live listing
    !isArchiveIncomplete &&
    !(
      isOverlayEnabled &&
      getArchivedObjectsUnderFolder({
        folderSegments: lastColumn.path.split('/'),
        archivedObjects,
      }).length > 0
    )

  const closeMissingFolder = useEffectEvent(() => {
    // The archive is re-read without the listing (after a restore, or on window focus), so an
    // older listing may predate files that have since left the archive.
    if (isOverlayEnabled && lastColumn.dataUpdatedAt < archiveUpdatedAt) {
      void lastColumn.refetch()
      return
    }

    const { projectRef, selectedBucket } = snap
    const getListings = (path: string) =>
      getFolderListingsFilter(projectRef, selectedBucket.id, path)

    // A click that didn't move the store can leave 'push' behind.
    navigationHistoryModeRef.current = null
    // By depth rather than `popOpenedFolders`, so that running twice can't close two folders
    snap.popOpenedFoldersAtIndex(lastColumnIndex - 2)
    snap.setSelectedFilePreview(undefined)
    snap.clearSelectedItems()
    toast(`Folder "${lastFolderName}" doesn't exist`, { id: MISSING_FOLDER_TOAST_ID })

    // After popping, so no column is left to refetch it. A folder later renamed to this name
    // must not start from the empty listing.
    queryClient.removeQueries(getListings(lastColumn.path))
    // The parent may still list the folder
    void queryClient.invalidateQueries({
      ...getListings(getPathAlongFoldersToIndex(snap, lastColumnIndex - 1)),
      refetchType: 'all',
    })
  })

  useEffect(() => {
    if (isLastFolderMissing) closeMissingFolder()
  }, [isLastFolderMissing, lastColumn.path, lastColumn.dataUpdatedAt, archiveUpdatedAt])

  const context = useMemo(() => {
    const openFolderAtIndex = (columnIndex: number, folder: StorageItem) => {
      navigationHistoryModeRef.current = 'push'
      snap.openFolder(columnIndex, folder)
    }

    const goUpOneLevel = () => {
      navigationHistoryModeRef.current = 'push'
      snap.popOpenedFolders()
      snap.setSelectedFilePreview(undefined)
    }

    const truncateToColumn = (columnIndex: number) => {
      navigationHistoryModeRef.current = 'push'
      snap.popOpenedFoldersAtIndex(columnIndex - 1)
      snap.setSelectedFilePreview(undefined)
      snap.clearSelectedItems()
    }

    const navigateToPath = (paths: string[]) => {
      setUrlLocation({ paths, preview: null }, { history: 'push' })
    }

    const setPreviewedFile = (item: StorageItemWithColumn) => {
      const paths = snap.openedFolders.slice(0, item.columnIndex)
      // Collapsing back to the file's own column is a navigation; previewing in place isn't.
      const isCollapsingColumns = item.columnIndex < snap.openedFolders.length

      snap.popOpenedFoldersAtIndex(item.columnIndex - 1)
      snap.clearSelectedItems()
      snap.setSelectedFilePreview(item)
      // One write, so the URL never pairs the new file with the old, deeper path — a
      // separate `preview` write would leave exactly that pairing behind in history.
      setUrlLocation(
        { paths, preview: item.name },
        { history: isCollapsingColumns ? 'push' : 'replace' }
      )
    }

    const clearPreviewedFile = () => {
      snap.setSelectedFilePreview(undefined)
      setUrlPreview(null)
    }

    return {
      openFolderAtIndex,
      navigateToPath,
      goUpOneLevel,
      truncateToColumn,
      setPreviewedFile,
      clearPreviewedFile,
    }
  }, [setUrlLocation, setUrlPreview, snap])

  return (
    <StorageExplorerNavigationContext.Provider value={context}>
      {children}
    </StorageExplorerNavigationContext.Provider>
  )
}
