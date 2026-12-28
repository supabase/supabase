import type { InfiniteData, Query } from '@tanstack/react-query'

import type { STORAGE_SORT_BY_ORDER } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { formatFolderItemsV2 } from './StorageExplorer.utils'
import type { ListV2SortColumn } from './useStoragePreference'
import {
  bucketObjectsInfiniteQueryOptions,
  type StorageObjectsPage,
} from '@/data/storage/bucket-objects-infinite-query'
import { storageKeys } from '@/data/storage/keys'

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
  // remounts reuses its listing.
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
})

/** Matches one folder's listings under every sort and search, and no other folder's. */
export const getFolderListingsFilter = (projectRef: string, bucketId: string, path: string) => {
  const bucketKey = storageKeys.bucketObjects(projectRef, bucketId)
  return {
    queryKey: bucketKey,
    // The key holds the path right after the bucket prefix, and omits it for the root
    predicate: ({ queryKey }: Query) => {
      const segment = queryKey[bucketKey.length]
      return path ? segment === path : typeof segment !== 'string'
    },
  }
}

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
