import { useCallback, useMemo } from 'react'

import { createQueryHooks } from '@/hooks/misc/createQueryHooks'

const { useQueryStates } = createQueryHooks('/project/$ref/issues')

export function useIssueFilters() {
  const [filters, setQuery] = useQueryStates(['severity', 'category', 'q'])
  // The URL accepts arbitrary strings, but callers should only write validated filter values.
  type FilterPatch = { [K in keyof typeof filters]?: (typeof filters)[K] | null }
  const setFilters: (patch: FilterPatch | null) => Promise<void> = setQuery
  const activeFilterCount = filters.severity.length + filters.category.length

  const clearFilters = useCallback(() => {
    void setFilters(null)
  }, [setFilters])

  return useMemo(
    () => ({ filters, setFilters, activeFilterCount, clearFilters }),
    [filters, setFilters, activeFilterCount, clearFilters]
  )
}
