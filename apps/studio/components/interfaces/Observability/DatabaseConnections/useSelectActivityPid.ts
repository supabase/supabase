import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import { filterActivities } from './DatabaseConnections.utils'
import { EMPTY_ACTIVITY_FILTERS, useActivityFilters } from './useActivityFilters'
import { useDatabaseActivityQuery } from '@/data/database/activity-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const connectionsRouteApi = getRouteApi('/project/$ref/observability/connections')

// Selecting a pid should always bring it into view. If the current filters would hide it (e.g.
// its role isn't in the default roles filter), clear all filters so it's guaranteed to render.
export const useSelectActivityPid = () => {
  const { data: project } = useSelectedProjectQuery()
  const { data } = useDatabaseActivityQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const { filters } = useActivityFilters()
  const updateSearch = useUpdateSearch('/project/$ref/observability/connections')

  const selectedPid = connectionsRouteApi.useSearch({
    select: (search) => search.pid ?? null,
  })

  const selectPid = useCallback(
    (pid: number) => {
      const isVisible = filterActivities(data ?? [], filters).some((x) => x.pid === pid)
      if (!isVisible) {
        void updateSearch({
          search: EMPTY_ACTIVITY_FILTERS.search,
          states: EMPTY_ACTIVITY_FILTERS.states,
          applications: EMPTY_ACTIVITY_FILTERS.applications,
          roles: EMPTY_ACTIVITY_FILTERS.roles,
          view: undefined,
          pid,
        })
      } else {
        void updateSearch({ pid })
      }
    },
    [data, filters, updateSearch]
  )

  return useMemo(() => ({ selectedPid, selectPid }), [selectedPid, selectPid])
}
