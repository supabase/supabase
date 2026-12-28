import { debounce, has } from 'lodash'
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useRef } from 'react'
import { proxy, useSnapshot } from 'valtio'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import {
  StorageItem,
  StorageItemMetadata,
  StorageItemWithColumn,
} from '@/components/interfaces/Storage/Storage.types'
import {
  type PendingRow,
  type RowOverride,
} from '@/components/interfaces/Storage/StorageExplorer/columnOverlay.utils'
import { getPathAlongFoldersToIndex } from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'

/** One per bucket: everything in it only means something for the bucket it was created for. */
export function createStorageExplorerState({
  projectRef,
  bucketId,
}: {
  projectRef: string
  bucketId: string
}) {
  const state = proxy({
    projectRef,
    bucketId,
    /** Set once another bucket's store takes over, for operations that outlive this one. */
    isReplaced: false,
    /** Shared by every caller of a listing refresh, so only the latest one applies its result. */
    refreshId: 0,
    itemSearchString: '',
    debouncedSearchString: '',
    setItemSearchString: (value: string) => {
      state.itemSearchString = value
      state.setDebouncedSearchString(value)
    },
    setDebouncedSearchString: debounce((value: string) => {
      state.debouncedSearchString = value
    }, 500),
    /** Browser-only rows (new-folder placeholder, files mid-upload), keyed by folder path. */
    pendingRows: {} as Record<string, PendingRow[]>,
    /** Status and optimistic name of rows the server lists, keyed by folder path then row name. */
    rowOverrides: {} as Record<string, Record<string, RowOverride>>,
    clearOverlay: () => {
      state.pendingRows = {}
      state.rowOverrides = {}
    },
    /** False until `openedFolders` has been restored from the URL. */
    isRestored: false,
    openedFolders: [] as StorageItem[],
    pushOpenedFolderAtIndex: (folder: StorageItem, index: number) => {
      state.openedFolders = state.openedFolders.slice(0, index).concat(folder)
    },
    popOpenedFolders: () => {
      state.openedFolders = state.openedFolders.slice(0, state.openedFolders.length - 1)
    },
    popOpenedFoldersAtIndex: (index: number) => {
      state.openedFolders = state.openedFolders.slice(0, index + 1)
    },

    /** Follows a renamed folder, or closes a deleted one. Does nothing unless it is open. */
    settleOpenedFolder: (folderPath: string, newName?: string) => {
      const index = state.openedFolders.findIndex(
        (_, i) => getPathAlongFoldersToIndex(state, i + 1) === folderPath
      )
      if (index === -1) return

      state.openedFolders =
        newName === undefined
          ? state.openedFolders.slice(0, index)
          : state.openedFolders.map((folder, i) =>
              i === index ? { ...folder, name: newName } : folder
            )
      // Both can hold paths inside the folder, which no longer exist.
      state.selectedFilePreview = undefined
      state.selectedItems = state.selectedItems.filter((item) => item.columnIndex <= index)
    },

    selectedItems: [] as StorageItemWithColumn[],
    setSelectedItems: (items: StorageItemWithColumn[]) => (state.selectedItems = items),
    clearSelectedItems: (columnIndex?: number) => {
      if (columnIndex !== undefined) {
        state.selectedItems = state.selectedItems.filter((item) => item.columnIndex !== columnIndex)
      } else {
        state.selectedItems = []
      }
    },

    selectedItemsToDelete: [] as StorageItemWithColumn[],
    setSelectedItemsToDelete: (items: StorageItemWithColumn[]) => {
      state.selectedItemsToDelete = items
    },

    // Separate from `selectedItemsToDelete`, which only archives on a versioned bucket.
    itemsToPurge: [] as StorageItemWithColumn[],
    setItemsToPurge: (items: StorageItemWithColumn[]) => {
      state.itemsToPurge = items
    },

    selectedItemsToMove: [] as StorageItemWithColumn[],
    setSelectedItemsToMove: (items: StorageItemWithColumn[]) => {
      state.selectedItemsToMove = items
    },

    setSelectedItemToRename: (file: { name: string; columnIndex: number }) => {
      state.updateRowStatus({
        name: file.name,
        status: STORAGE_ROW_STATUS.EDITING,
        columnIndex: file.columnIndex,
      })
    },

    isSearching: false,
    setIsSearching: (value: boolean) => (state.isSearching = value),

    selectedFilePreview: undefined as StorageItemWithColumn | undefined,
    setSelectedFilePreview: (file?: StorageItemWithColumn) => (state.selectedFilePreview = file),

    selectedFileCustomExpiry: undefined as StorageItem | undefined,
    selectedFileCustomExpiryVersionId: undefined as string | undefined,
    setSelectedFileCustomExpiry: (item?: StorageItem, versionId?: string) => {
      state.selectedFileCustomExpiry = item
      state.selectedFileCustomExpiryVersionId = versionId
    },

    getLatestColumnIndex: () => {
      return state.openedFolders.length
    },

    addNewFolderPlaceholder: (columnIndex: number) => {
      const isPrepend = true
      const folderName = 'Untitled folder'
      const folderType = STORAGE_ROW_TYPES.FOLDER
      const columnIdx = columnIndex === -1 ? state.getLatestColumnIndex() : columnIndex
      const path = state.getColumnPathAt(columnIdx)
      if (path === undefined) return
      state.addPendingRow(path, {
        type: folderType,
        name: folderName,
        status: STORAGE_ROW_STATUS.EDITING,
        metadata: null,
        isPrepend,
      })
    },

    /** Swaps a restored folder for the row its parent listing returned. */
    confirmOpenedFolder: (index: number, folder: StorageItem) => {
      const openedFolder = state.openedFolders[index]
      if (!openedFolder?.isUnconfirmed || openedFolder.name !== folder.name) return
      // Copied because the row can come from a frozen snapshot.
      state.openedFolders[index] = { ...folder }
    },

    updateFolderAfterEdit: ({
      folderName,
      columnIndex,
      status = STORAGE_ROW_STATUS.READY,
    }: {
      folderName: string
      columnIndex?: number
      status?: STORAGE_ROW_STATUS
    }) => {
      const path = state.getColumnPathAt(columnIndex)
      const pendingRows = path === undefined ? undefined : state.pendingRows[path]
      if (path === undefined || !pendingRows) return

      state.pendingRows[path] = pendingRows.map((row) => {
        if (row.item.status !== STORAGE_ROW_STATUS.EDITING) return row
        const currentTime = new Date().toISOString()
        const item: StorageItem = {
          ...row.item,
          status,
          name: folderName,
          created_at: currentTime,
          last_accessed_at: currentTime,
          updated_at: currentTime,
          metadata: null,
          id: null,
        }
        return { ...row, item }
      })
    },

    /** `columnIndex` omitted means the deepest column; `undefined` when no such column is open. */
    getColumnPathAt: (columnIndex?: number) => {
      const index = columnIndex !== undefined ? columnIndex : state.getLatestColumnIndex()
      if (index < 0 || index > state.openedFolders.length) return undefined
      return getPathAlongFoldersToIndex(state, index)
    },

    addPendingRow: (
      path: string,
      {
        type,
        name,
        status,
        metadata,
        isPrepend = false,
      }: {
        type: STORAGE_ROW_TYPES
        name: string
        status: STORAGE_ROW_STATUS
        metadata: StorageItemMetadata | null
        isPrepend?: boolean
      }
    ) => {
      const item = { type, name, status, metadata } as StorageItem
      state.pendingRows[path] = [...(state.pendingRows[path] ?? []), { item, isPrepend }]
    },

    /**
     * Drops the browser-only rows a listing now returns itself, which would otherwise show twice.
     * The unnamed new-folder placeholder is kept, since it can share its name with a real folder.
     */
    dropListedPendingRows: (path: string, listedRows: readonly StorageItem[]) => {
      const pendingRows = state.pendingRows[path]
      if (!pendingRows) return

      const remaining = pendingRows.filter(
        ({ item }) =>
          item.status === STORAGE_ROW_STATUS.EDITING ||
          !listedRows.some((row) => row.name === item.name && row.type === item.type)
      )
      if (remaining.length === pendingRows.length) return
      if (remaining.length > 0) state.pendingRows[path] = remaining
      else delete state.pendingRows[path]
    },

    removeTempRows: (columnIndex: number) => {
      const path = state.getColumnPathAt(columnIndex)
      const pendingRows = path === undefined ? undefined : state.pendingRows[path]
      if (path === undefined || !pendingRows) return

      // A row that has an id key, even a null one, is a folder that was just created.
      const remaining = pendingRows.filter((row) => has(row.item, 'id'))
      if (remaining.length > 0) state.pendingRows[path] = remaining
      else delete state.pendingRows[path]
    },

    setRowStatus: (
      path: string,
      {
        name,
        status,
        updatedName,
      }: { name: string; status: STORAGE_ROW_STATUS; updatedName?: string }
    ) => {
      const pendingRows = state.pendingRows[path]
      if (pendingRows?.some((row) => row.item.name === name)) {
        state.pendingRows[path] = pendingRows.map((row) =>
          row.item.name === name
            ? { ...row, item: { ...row.item, status, ...(updatedName && { name: updatedName }) } }
            : row
        )
        return
      }

      // Server rows are READY, so that override is just the absence of one.
      if (status === STORAGE_ROW_STATUS.READY && !updatedName) {
        const overrides = state.rowOverrides[path]
        if (!overrides) return
        delete overrides[name]
        if (Object.keys(overrides).length === 0) delete state.rowOverrides[path]
        return
      }

      state.rowOverrides[path] = {
        ...state.rowOverrides[path],
        [name]: { status, ...(updatedName && { updatedName }) },
      }
    },

    updateRowStatus: ({
      name,
      status,
      columnIndex,
      updatedName,
    }: {
      name: string
      status: STORAGE_ROW_STATUS
      columnIndex?: number
      updatedName?: string
    }) => {
      const path = state.getColumnPathAt(columnIndex)
      if (path !== undefined) state.setRowStatus(path, { name, status, updatedName })
    },
  })

  return state
}

export type StorageExplorerState = ReturnType<typeof createStorageExplorerState>

const StorageExplorerStateContext = createContext<StorageExplorerState>(
  createStorageExplorerState({ projectRef: '', bucketId: '' })
)

export const StorageExplorerStateContextProvider = ({
  projectRef,
  bucketId,
  children,
}: PropsWithChildren<{ projectRef: string; bucketId: string }>) => {
  const state = useMemo(
    () => createStorageExplorerState({ projectRef, bucketId }),
    [projectRef, bucketId]
  )

  const previousStateRef = useRef(state)
  useEffect(() => {
    if (previousStateRef.current === state) return
    previousStateRef.current.isReplaced = true
    previousStateRef.current = state
  }, [state])

  return (
    <StorageExplorerStateContext.Provider value={state}>
      {children}
    </StorageExplorerStateContext.Provider>
  )
}

/** The live store, which does not re-render on change. Render from the snapshot instead. */
export function useStorageExplorerState() {
  return useContext(StorageExplorerStateContext)
}

export function useStorageExplorerStateSnapshot(options?: Parameters<typeof useSnapshot>[1]) {
  const state = useContext(StorageExplorerStateContext)
  return useSnapshot(state, options) as StorageExplorerState
}
