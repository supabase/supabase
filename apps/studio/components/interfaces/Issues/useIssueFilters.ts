import { getRouteApi } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'

import type { IssueCategory, IssueSeverity } from '@/data/issues/issue.types'
import { useUpdateSearch } from '@/hooks/misc/useUpdateSearch'

const issuesRouteApi = getRouteApi('/project/$ref/issues')

export interface IssueFiltersUpdate {
  severity?: IssueSeverity[] | null
  category?: IssueCategory[] | null
  q?: string | null
}

export function useIssueFilters() {
  const updateSearch = useUpdateSearch('/project/$ref/issues')
  const filters = issuesRouteApi.useSearch({
    select: ({ severity, category, q }) => ({ severity, category, q }),
    structuralSharing: true,
  })

  const setFilters = useCallback(
    (patch: IssueFiltersUpdate) => {
      void updateSearch({
        ...('severity' in patch && { severity: patch.severity ?? [] }),
        ...('category' in patch && { category: patch.category ?? [] }),
        ...('q' in patch && { q: patch.q ?? '' }),
      })
    },
    [updateSearch]
  )

  const activeFilterCount = filters.severity.length + filters.category.length

  const clearFilters = useCallback(() => {
    setFilters({ severity: null, category: null, q: null })
  }, [setFilters])

  return useMemo(
    () => ({ filters, setFilters, activeFilterCount, clearFilters }),
    [filters, setFilters, activeFilterCount, clearFilters]
  )
}
