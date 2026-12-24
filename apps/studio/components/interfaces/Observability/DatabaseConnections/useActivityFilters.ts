import { useCallback, useMemo } from 'react'

import { type ActivityFilters } from './DatabaseConnections.utils'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

export const DEFAULT_ROLES_FILTER = ['anon', 'authenticated', 'postgres']

export const EMPTY_ACTIVITY_FILTERS: ActivityFilters = {
  search: '',
  states: [],
  applications: [],
  roles: [],
  view: '',
}

const { useQueryStates } = createQueryHooks('/project/$ref/observability/connections')

// URL-backed so the Sessions table (Activity.tsx) and anything that selects a pid (Overview.tsx,
// ActivityRow.tsx) read/write the same filter state without prop drilling.
export const useActivityFilters = () => {
  const [query, setQuery] = useQueryStates(['search', 'states', 'applications', 'roles', 'view'])
  const filters = useMemo<ActivityFilters>(() => ({ ...query, view: query.view ?? '' }), [query])

  const setFilters = useCallback(
    (patch: Partial<ActivityFilters>) => {
      const { view, ...fields } = patch
      void setQuery(
        'view' in patch ? { ...fields, view: view === 'blockers' ? view : null } : fields
      )
    },
    [setQuery]
  )

  return useMemo(() => ({ filters, setFilters }), [filters, setFilters])
}
