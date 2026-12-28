import { isCancelledError } from '@tanstack/react-query'
import { findIndex, pickBy, uniqBy } from 'lodash'
import { toast } from 'sonner'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { mergeColumnRows } from './columnOverlay.utils'
import { formatColumnPages, getColumnQueryOptions } from './columnQuery.utils'
import { getPathAlongFoldersToIndex, getStorageItemPath } from './StorageExplorer.utils'
import { getStoragePreference, toListV2SortColumn } from './useStoragePreference'
import { getQueryClient } from '@/data/query-client'
import { storageKeys } from '@/data/storage/keys'
import { getErrorMessage } from '@/lib/get-error-message'
import type { StorageExplorerState } from '@/state/storage-explorer'

// Everything here joins the store's UI state with the listings in the query cache. Pass the live
// store rather than a snapshot, since these read it again after awaiting.

const getSortOptions = (projectRef: string) => {
  const { sortBy, sortByOrder } = getStoragePreference(projectRef)
  return { column: toListV2SortColumn(sortBy), order: sortByOrder }
}

const getColumnIndexAt = (state: StorageExplorerState, path: string): number | undefined => {
  for (let index = 0; index <= state.openedFolders.length; index++) {
    if (getPathAlongFoldersToIndex(state, index) === path) return index
  }
  return undefined
}

/**
 * A column's rows as rendered: the cached server listing with the overlay merged in.
 * The overlay can already contain rows while the server listing is loading.
 */
export const getColumnItems = (
  state: StorageExplorerState,
  path: string
): StorageItem[] | undefined => {
  const columnIndex = getColumnIndexAt(state, path)
  if (columnIndex === undefined) return undefined

  const sortBy = getSortOptions(state.projectRef)
  const { queryKey } = getColumnQueryOptions({
    projectRef: state.projectRef,
    bucketId: state.bucketId,
    path,
    sortBy,
    search: columnIndex === state.openedFolders.length ? state.debouncedSearchString : undefined,
  })
  const data = getQueryClient().getQueryData(queryKey)
  const pendingRows = state.pendingRows[path]
  if (!data && !pendingRows?.length) return undefined

  return mergeColumnRows(formatColumnPages(data, sortBy, path), {
    pendingRows,
    rowOverrides: state.rowOverrides[path],
  })
}

export const openFolder = (
  state: StorageExplorerState,
  columnIndex: number,
  folder: StorageItem
) => {
  state.setSelectedFilePreview(undefined)
  state.clearSelectedItems(columnIndex + 1)
  const { queryKey } = getColumnQueryOptions({
    projectRef: state.projectRef,
    bucketId: state.bucketId,
    path: getStorageItemPath(state, { name: folder.name, columnIndex }),
    sortBy: getSortOptions(state.projectRef),
    search: state.debouncedSearchString,
  })
  // A new visit starts at page one even if this folder was opened before.
  void getQueryClient().resetQueries({ queryKey, exact: true })
  state.popOpenedFoldersAtIndex(columnIndex - 1)
  state.pushOpenedFolderAtIndex(folder, columnIndex)
}

export const refetchAllOpenedFolders = async (state: StorageExplorerState) => {
  const { projectRef, bucketId } = state
  const refreshId = ++state.refreshId
  const queryClient = getQueryClient()
  const sortBy = getSortOptions(projectRef)
  const paths = state.openedFolders.map((folder) => folder.name)
  const options = ['', ...paths].map((_, index) =>
    getColumnQueryOptions({
      projectRef,
      bucketId,
      path: paths.slice(0, index).join('/'),
      sortBy,
      search: index === paths.length ? state.debouncedSearchString : undefined,
    })
  )
  const isLatest = () => refreshId === state.refreshId

  // An in-flight next page belongs to the old listing. Cancel it before fetching
  // page one so it cannot append before the refreshed cursor takes over.
  await Promise.all(
    options.map(({ queryKey }) => queryClient.cancelQueries({ queryKey, exact: true }))
  )
  if (!isLatest()) return
  await queryClient.invalidateQueries({
    queryKey: storageKeys.bucketObjects(projectRef, bucketId),
    refetchType: 'none',
  })
  if (!isLatest()) return

  const listings = Promise.allSettled(
    options.map((queryOptions) =>
      queryClient.fetchInfiniteQuery({
        ...queryOptions,
        pages: 1,
        meta: { storageExplorerRefresh: true },
      })
    )
  )
  const [results] = await Promise.all([
    listings,
    queryClient.invalidateQueries({
      queryKey: storageKeys.archivedObjects(projectRef, bucketId),
    }),
  ])
  if (!isLatest()) return
  for (const listing of results) {
    // A bucket the user has since left has nowhere to show its error.
    if (state.isReplaced) break
    if (listing.status === 'rejected' && !isCancelledError(listing.reason)) {
      toast.error(`Failed to fetch folders: ${getErrorMessage(listing.reason, 'Unknown error')}`)
    }
  }
  state.clearOverlay()
}

/**
 * Opens every folder along a URL path without waiting for any listing. The folders not
 * already open are flagged unconfirmed until their parent listing is seen to have them.
 */
export const restoreOpenedFolders = (state: StorageExplorerState, paths: string[]) => {
  const sortBy = getSortOptions(state.projectRef)
  const queryClient = getQueryClient()

  const firstChange = paths.findIndex((name, index) => state.openedFolders[index]?.name !== name)
  const sharedCount = firstChange === -1 ? paths.length : firstChange

  // Going back up has nothing to prove, so like `popOpenedFolders` it keeps every listing
  // that stays open.
  const isGoingUp = state.isRestored && sharedCount === paths.length
  const firstResetColumn = isGoingUp ? paths.length + 1 : sharedCount

  // Columns don't refetch on mount, so a revisited folder would otherwise show a stale listing.
  for (let index = firstResetColumn; index <= paths.length; index++) {
    const { queryKey } = getColumnQueryOptions({
      projectRef: state.projectRef,
      bucketId: state.bucketId,
      path: paths.slice(0, index).join('/'),
      sortBy,
      search: index === paths.length ? state.debouncedSearchString : undefined,
    })
    void queryClient.resetQueries({ queryKey, exact: true })
  }

  const keptColumnPaths = new Set(
    Array.from({ length: firstResetColumn }, (_, index) => paths.slice(0, index).join('/'))
  )
  state.pendingRows = pickBy(state.pendingRows, (_, path) => keptColumnPaths.has(path))
  state.rowOverrides = pickBy(state.rowOverrides, (_, path) => keptColumnPaths.has(path))

  const unconfirmedFolders = paths.slice(sharedCount).map((name): StorageItem => ({
    id: null,
    name,
    type: STORAGE_ROW_TYPES.FOLDER,
    status: STORAGE_ROW_STATUS.READY,
    metadata: null,
    isCorrupted: false,
    created_at: null,
    updated_at: null,
    last_accessed_at: null,
    isUnconfirmed: true,
  }))
  state.openedFolders = state.openedFolders.slice(0, sharedCount).concat(unconfirmedFolders)
  state.isRestored = true
}

export const selectRangeItems = (
  state: StorageExplorerState,
  columnIndex: number,
  toItemId: string | null
) => {
  const columnPath = state.getColumnPathAt(columnIndex)
  const columnItems =
    (columnPath === undefined ? undefined : getColumnItems(state, columnPath)) ?? []
  // Addressed by id, not by the row's own position: the rendered column can carry
  // archived rows this list has never held, which shifts every index below them.
  const toItemIndex = toItemId === null ? -1 : findIndex(columnItems, { id: toItemId })
  if (toItemIndex === -1) return
  const toItem = columnItems[toItemIndex]
  const selectedItemIds = state.selectedItems.map((item) => item.id)
  const lastSelectedItemId = selectedItemIds[selectedItemIds.length - 1]
  const lastSelectedItemIndex = findIndex(columnItems, { id: lastSelectedItemId })

  // Get the start and end index of the range to select
  const start = Math.min(toItemIndex, lastSelectedItemIndex)
  const end = Math.max(toItemIndex, lastSelectedItemIndex)

  // Get the range to select and reverse the order if necessary
  const rangeToSelect = columnItems
    .slice(start, end + 1)
    // An archived row has no live object, so the bulk actions have nothing to act on.
    .filter((item) => item.archived === undefined)
    // we need `columnIndex` in all item of `selectedItems`
    .map((item) => ({ ...item, columnIndex }))
  if (toItemIndex < lastSelectedItemIndex) {
    rangeToSelect.reverse()
  }

  if (selectedItemIds.includes(toItem.id)) {
    const rangeToDeselectIds = rangeToSelect.map((item) => item.id)
    // Deselect all items within the selection range
    state.setSelectedItems(
      state.selectedItems.filter(
        (item) => item.id === toItem.id || !rangeToDeselectIds.includes(item.id)
      )
    )
  } else {
    // Select items within the range
    state.setSelectedItems(uniqBy(state.selectedItems.concat(rangeToSelect), 'id'))
  }
}
