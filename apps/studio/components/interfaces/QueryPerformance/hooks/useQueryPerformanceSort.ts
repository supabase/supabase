import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import {
  type QueryPerformanceSort,
  type QueryPerformanceSortColumn,
  type QueryPerformanceSortOrder,
} from '../QueryPerformance.types'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const queryPerformanceRouteApi = getRouteApi('/project/$ref/observability/query-performance')

export const useQueryPerformanceSort = () => {
  const updateSearch = useUpdateSearch('/project/$ref/observability/query-performance')

  // `shouldThrow: false` because `useIndexInvalidation` calls this hook from `QueryIndexes`,
  // which also mounts inside `TableIndexAdvisorProvider` on `/project/$ref/editor/$id`.
  const sortConfig =
    queryPerformanceRouteApi.useSearch({
      shouldThrow: false,
      structuralSharing: true,
      select: (search): QueryPerformanceSort | null =>
        search.sort && search.order ? { column: search.sort, order: search.order } : null,
    }) ?? null

  const setSortConfig = useCallback(
    (column: QueryPerformanceSortColumn, nextOrder: QueryPerformanceSortOrder) => {
      void updateSearch({ sort: column, order: nextOrder })
    },
    [updateSearch]
  )

  const clearSort = useCallback(() => {
    void updateSearch({ sort: undefined, order: undefined })
  }, [updateSearch])

  return useMemo(
    () => ({
      sort: sortConfig,
      setSortConfig,
      clearSort,
    }),
    [sortConfig, setSortConfig, clearSort]
  )
}
