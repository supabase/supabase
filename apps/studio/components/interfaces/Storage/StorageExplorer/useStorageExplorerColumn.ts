import { useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import { mergeColumnRows } from './columnOverlay.utils'
import { formatColumnPages, getColumnQueryOptions } from './columnQuery.utils'
import { getPathAlongFoldersToIndex } from './StorageExplorer.utils'
import { useStoragePreference } from './useStoragePreference'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

/**
 * One explorer column's listing, read from the query cache. The folder path comes from
 * `openedFolders`, and browser-only rows from the store's overlay are merged in.
 */
export const useStorageExplorerColumn = (
  columnIndex: number,
  { enabled = true }: { enabled?: boolean } = {}
) => {
  const snap = useStorageExplorerStateSnapshot()
  const { sortBy, sortByOrder } = useStoragePreference(snap.projectRef)

  const path = getPathAlongFoldersToIndex(snap, columnIndex)
  const isLastColumn = columnIndex === snap.openedFolders.length
  const sort = useMemo(() => ({ column: sortBy, order: sortByOrder }), [sortBy, sortByOrder])

  const query = useInfiniteQuery({
    ...getColumnQueryOptions({
      projectRef: snap.projectRef,
      bucketId: snap.selectedBucket.id,
      path,
      sortBy: sort,
      // Only the folder you are standing in is searched, so it never vanishes from its parent.
      search: isLastColumn ? snap.debouncedSearchString : undefined,
    }),
    enabled: enabled && !!snap.projectRef && !!snap.selectedBucket.id,
  })

  const serverItems = useMemo(
    () => formatColumnPages(query.data, sort, path),
    [query.data, sort, path]
  )

  const pendingRows = snap.pendingRows[path]
  const rowOverrides = snap.rowOverrides[path]
  const items = useMemo(
    () => mergeColumnRows(serverItems, { pendingRows, rowOverrides }),
    [serverItems, pendingRows, rowOverrides]
  )

  const { isPending, isError, error, hasNextPage, isFetchingNextPage, fetchNextPage } = query

  return useMemo(
    () => ({
      path,
      items,
      isPending,
      isError,
      error,
      hasMoreItems: hasNextPage,
      isLoadingMoreItems: isFetchingNextPage,
      fetchNextPage,
    }),
    [path, items, isPending, isError, error, hasNextPage, isFetchingNextPage, fetchNextPage]
  )
}
