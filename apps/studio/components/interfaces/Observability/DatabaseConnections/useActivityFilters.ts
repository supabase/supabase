import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import { type ActivityFilters } from './DatabaseConnections.utils'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

export const DEFAULT_ROLES_FILTER = ['anon', 'authenticated', 'postgres']

export const EMPTY_ACTIVITY_FILTERS: ActivityFilters = {
  search: '',
  states: [],
  applications: [],
  roles: [],
  view: '',
}

const connectionsRouteApi = getRouteApi('/project/$ref/observability/connections')

// URL-backed so the Sessions table (Activity.tsx) and anything that selects a pid (Overview.tsx,
// ActivityRow.tsx) read/write the same filter state without prop drilling.
export const useActivityFilters = () => {
  const updateSearch = useUpdateSearch('/project/$ref/observability/connections')

  const filters = connectionsRouteApi.useSearch({
    structuralSharing: true,
    select: (s): ActivityFilters => ({
      search: s.search,
      states: s.states,
      applications: s.applications,
      roles: s.roles,
      view: s.view ?? '',
    }),
  })

  const setFilters = useCallback(
    (patch: Partial<ActivityFilters>) => {
      void updateSearch({
        ...('search' in patch ? { search: patch.search ?? '' } : undefined),
        ...('states' in patch ? { states: patch.states ?? [] } : undefined),
        ...('applications' in patch ? { applications: patch.applications ?? [] } : undefined),
        ...('roles' in patch ? { roles: patch.roles ?? DEFAULT_ROLES_FILTER } : undefined),
        ...('view' in patch
          ? { view: patch.view === 'blockers' ? 'blockers' : undefined }
          : undefined),
      })
    },
    [updateSearch]
  )

  return useMemo(() => ({ filters, setFilters }), [filters, setFilters])
}
