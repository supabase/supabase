import type { InfiniteData } from '@tanstack/react-query'

import type { STORAGE_SORT_BY_ORDER } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { formatFolderItemsV2 } from './StorageExplorer.utils'
import type { ListV2SortColumn } from './useStoragePreference'
import {
  bucketObjectsInfiniteQueryOptions,
  type StorageObjectsPage,
} from '@/data/storage/bucket-objects-infinite-query'

export type ColumnSortBy = { column: ListV2SortColumn; order: STORAGE_SORT_BY_ORDER }

/**
 * The one place a column's listing query is described, so the column hook, the store's
 * imperative reads and resets all land on the same cache entry.
 */
export const getColumnQueryOptions = (
  {
    projectRef,
    bucketId,
    path,
    sortBy,
    search,
  }: {
    projectRef?: string
    bucketId?: string
    path: string
    sortBy: ColumnSortBy
    /** Only the deepest column is ever searched. */
    search?: string
  },
  { enabled = true }: { enabled?: boolean } = {}
) => ({
  ...bucketObjectsInfiniteQueryOptions(
    { projectRef, bucketId, path, options: { sortBy, ...(search ? { search } : {}) } },
    { enabled }
  ),
  staleTime: 0,
  retry: false,
  retryOnMount: false,
  // Freshness is explicit (opening a folder, restoring a URL, refreshing), so a column that
  // remounts reuses its listing unless a write or refresh has since marked it out of date.
  refetchOnMount: (query: { state: { isInvalidated: boolean } }) => query.state.isInvalidated,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
})

/** Every loaded page of a column as one list, sorted across page boundaries. */
export const formatColumnPages = (
  data: InfiniteData<StorageObjectsPage> | undefined,
  sortBy: ColumnSortBy,
  path: string
): StorageItem[] => {
  if (!data) return []
  return formatFolderItemsV2(
    {
      folders: data.pages.flatMap((page) => page.folders),
      objects: data.pages.flatMap((page) => page.objects),
    },
    sortBy,
    path
  )
}
