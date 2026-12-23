import { useCallback, useMemo } from 'react'

import { filterActivities } from './DatabaseConnections.utils'
import { EMPTY_ACTIVITY_FILTERS, useActivityFilters } from './useActivityFilters'
import { useDatabaseActivityQuery } from '@/data/database/activity-query'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

const { useQueryStates } = createQueryHooks('/project/$ref/observability/connections')

// Selecting a pid should always bring it into view. If the current filters would hide it (e.g.
// its role isn't in the default roles filter), clear all filters so it's guaranteed to render.
export const useSelectActivityPid = () => {
  const { data: project } = useSelectedProjectQuery()
  const { data } = useDatabaseActivityQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
  })
  const { filters } = useActivityFilters()
  const [{ pid: selectedPid = null }, setActivity] = useQueryStates([
    'pid',
    'search',
    'states',
    'applications',
    'roles',
    'view',
  ])

  const selectPid = useCallback(
    (pid: number) => {
      const isVisible = filterActivities(data ?? [], filters).some((x) => x.pid === pid)
      void setActivity(isVisible ? { pid } : { ...EMPTY_ACTIVITY_FILTERS, view: null, pid })
    },
    [data, filters, setActivity]
  )

  return useMemo(() => ({ selectedPid, selectPid }), [selectedPid, selectPid])
}
