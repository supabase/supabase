import { useCallback, useMemo } from 'react'

import {
  type QueryPerformanceSort,
  type QueryPerformanceSortColumn,
  type QueryPerformanceSortOrder,
} from '../QueryPerformance.types'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

// QueryIndexes also mounts in the table editor, where sort belongs to a different route.
const { useQueryStates } = createQueryHooks('/project/$ref/observability/query-performance', {
  strict: false,
})

export const useQueryPerformanceSort = () => {
  const [{ sort, order }, setSort] = useQueryStates(['sort', 'order'])
  const sortConfig = useMemo<QueryPerformanceSort | null>(
    () => (sort && order ? { column: sort, order } : null),
    [sort, order]
  )

  const setSortConfig = useCallback(
    (column: QueryPerformanceSortColumn, nextOrder: QueryPerformanceSortOrder) => {
      void setSort({ sort: column, order: nextOrder })
    },
    [setSort]
  )

  const clearSort = useCallback(() => {
    void setSort(null)
  }, [setSort])

  return useMemo(
    () => ({
      sort: sortConfig,
      setSortConfig,
      clearSort,
    }),
    [sortConfig, setSortConfig, clearSort]
  )
}
