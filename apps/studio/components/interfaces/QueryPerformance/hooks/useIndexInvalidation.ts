import { useQueryClient } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { useCallback } from 'react'

import {
  QUERY_PERFORMANCE_PRESET_MAP,
  QUERY_PERFORMANCE_REPORT_TYPES,
} from '../QueryPerformance.constants'
import { useQueryPerformanceQuery } from '../useQueryPerformanceQuery'
import { useIndexAdvisorStatus } from './useIsIndexAdvisorStatus'
import { useQueryPerformanceSort } from './useQueryPerformanceSort'
import { useTableIndexAdvisor } from '@/components/grid/context/TableIndexAdvisorContext'
import { databaseIndexesKeys } from '@/data/database-indexes/keys'
import { databaseKeys } from '@/data/database/keys'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { EMPTY_ARR } from '@/lib/void'

const queryPerformanceRouteApi = getRouteApi('/project/$ref/observability/query-performance')

export function useIndexInvalidation() {
  const queryClient = useQueryClient()
  const { data: project } = useSelectedProjectQuery()
  const { isIndexAdvisorEnabled } = useIndexAdvisorStatus()
  const { sort: sortConfig } = useQueryPerformanceSort()

  // `shouldThrow: false` because `QueryIndexes` also mounts inside `TableIndexAdvisorProvider`
  // on `/project/$ref/editor/$id`, where the query-performance route is not matched.
  const search = queryPerformanceRouteApi.useSearch({
    shouldThrow: false,
    structuralSharing: true,
    select: (s) => ({
      search: s.search,
      preset: s.preset,
      roles: s.roles,
    }),
  })

  const { invalidate: invalidateTableIndexAdvisor } = useTableIndexAdvisor()

  const preset =
    QUERY_PERFORMANCE_PRESET_MAP[search?.preset ?? QUERY_PERFORMANCE_REPORT_TYPES.UNIFIED]

  const queryPerformanceQuery = useQueryPerformanceQuery({
    searchQuery: search?.search ?? '',
    orderBy: sortConfig ?? undefined,
    preset,
    roles: search?.roles ?? EMPTY_ARR,
    runIndexAdvisor: isIndexAdvisorEnabled,
  })

  return useCallback(() => {
    queryPerformanceQuery.runQuery()
    queryClient.invalidateQueries({
      queryKey: databaseKeys.indexAdvisorFromQuery(project?.ref, ''),
    })
    queryClient.invalidateQueries({ queryKey: databaseIndexesKeys.list(project?.ref) })

    invalidateTableIndexAdvisor()
  }, [queryPerformanceQuery, queryClient, project?.ref, invalidateTableIndexAdvisor])
}
