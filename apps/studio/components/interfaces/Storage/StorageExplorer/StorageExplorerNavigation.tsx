import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  type PropsWithChildren,
} from 'react'

import { STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItem, StorageItemWithColumn } from '../Storage.types'
import { RestoredFolderCheck } from './RestoredFolderCheck'
import {
  getPathAlongFoldersToIndex,
  getPathAlongOpenedFolders,
  parseStoragePath,
} from './StorageExplorer.utils'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { useStorageExplorerListings } from './useStorageExplorerListings'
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
  const { openFolder, restoreOpenedFolders } = useStorageExplorerListings()
  const { urlPath, urlFolderPaths, urlPreview, setUrlLocation, setUrlPreview } =
    useStorageExplorerUrlState()

  const storePath = getPathAlongOpenedFolders(snap)
  const previewedFileName = snap.selectedFilePreview?.name
  const previewedFileId = snap.selectedFilePreview?.id
  const lastColumnIndex = snap.openedFolders.length
  const lastColumn = useStorageExplorerColumn(lastColumnIndex, { enabled: false })
  const isLastColumnReady = !lastColumn.isPending && !lastColumn.isError
  /** Nothing has been restored from the URL for this bucket yet. */
  const isRestorePending = !snap.isRestored

  const previousStorePathRef = useRef(storePath)
  /** Marks a store move as deliberate navigation (push), not a mutation side effect (replace). */
  const navigationHistoryModeRef = useRef<'push' | null>(null)
  const previousPreviewRef = useRef({ name: previewedFileName, id: previewedFileId })
  const restoreFromUrl = useEffectEvent(() => {
    // The open preview belongs to the location being left. Forgetting it on both sides lets
    // `?preview` be resolved afresh once the new listing loads.
    previousPreviewRef.current = { name: undefined, id: undefined }
    snap.setSelectedFilePreview(undefined)
    restoreOpenedFolders(urlFolderPaths)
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
  }, [isBucketReady, urlPath, storePath, isRestorePending, snap.bucketId])

  // Restoring `?preview` needs the full item, which only exists once its column has loaded.
  useEffect(() => {
    // Mid-restore the last column is still the one being replaced, so a missing file there proves nothing.
    if (!isBucketReady || !isLastColumnReady || isRestorePending || storePath !== urlPath) return

    const previous = previousPreviewRef.current
    previousPreviewRef.current = { name: previewedFileName, id: previewedFileId }
    if (previewedFileName !== previous.name) {
      // A rename keeps the file open under a new name, which `?preview` has to follow.
      const isRename = previewedFileId !== undefined && previewedFileId === previous.id
      if (isRename && urlPreview === previous.name) setUrlPreview(previewedFileName ?? null)
      return
    }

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

  const handleMissingFolder = (columnIndex: number) => {
    // A click that didn't move the store can leave 'push' behind.
    navigationHistoryModeRef.current = null
    snap.popOpenedFoldersAtIndex(columnIndex - 1)
    snap.setSelectedFilePreview(undefined)
    snap.clearSelectedItems()
  }

  const context = useMemo(() => {
    const openFolderAtIndex = (columnIndex: number, folder: StorageItem) => {
      navigationHistoryModeRef.current = 'push'
      openFolder(columnIndex, folder)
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
      const paths = snap.openedFolders.slice(0, item.columnIndex).map((folder) => folder.name)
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
  }, [openFolder, setUrlLocation, setUrlPreview, snap])

  return (
    <StorageExplorerNavigationContext.Provider value={context}>
      {children}
      {/* Here rather than in the columns, since list view mounts only the deepest one. */}
      {isBucketReady &&
        !isRestorePending &&
        snap.openedFolders.map(
          (folder, index) =>
            folder.isUnconfirmed && (
              <RestoredFolderCheck
                key={getPathAlongFoldersToIndex(snap, index + 1)}
                columnIndex={index}
                onMissing={handleMissingFolder}
              />
            )
        )}
    </StorageExplorerNavigationContext.Provider>
  )
}
