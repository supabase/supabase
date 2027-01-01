import { useEffect, useMemo } from 'react'
import { useDebounce } from 'use-debounce'

import {
  isProjectListSort,
  normalizeProjectListStatuses,
  PROJECT_LIST_SEARCH_DEFAULTS,
} from './ProjectListSort.utils'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

export const SEARCH_DEBOUNCE_MS = 500

// The project picker also mounts outside the organization routes.
const { useQueryStates } = createQueryHooks()

export function useProjectListFilters() {
  const [query, setProjectFilters] = useQueryStates(['search', 'status', 'sort'])
  const search = typeof query.search === 'string' ? query.search : ''
  const [debouncedSearch, { flush }] = useDebounce(search, SEARCH_DEBOUNCE_MS)
  const filterStatus = useMemo(() => normalizeProjectListStatuses(query.status), [query.status])
  const sort = isProjectListSort(query.sort) ? query.sort : PROJECT_LIST_SEARCH_DEFAULTS.sort

  useEffect(() => {
    if (search === '') flush()
  }, [search, flush])

  return useMemo(
    () => ({ search, debouncedSearch, filterStatus, sort, setProjectFilters }),
    [search, debouncedSearch, filterStatus, sort, setProjectFilters]
  )
}
