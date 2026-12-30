import { ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { FilterInput } from './components/FilterInput'
import { FilterPill } from './components/FilterPill'
import { IndexAdvisorFilter } from './components/IndexAdvisorFilter'
import { RolesFilterDropdown } from './components/RolesFilterDropdown'
import { SortIndicator } from './components/SortIndicator'
import { SourceFilterDropdown } from './components/SourceFilterDropdown'
import { useIndexAdvisorStatus } from './hooks/useIsIndexAdvisorStatus'
import { useQueryPerformanceSort } from './hooks/useQueryPerformanceSort'
import { ReportsNumericFilter } from '@/components/interfaces/Reports/v2/ReportsNumericFilter'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useDebouncedValue } from '@/hooks/misc/useDebouncedValue'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const { useQueryStates } = createQueryHooks('/project/$ref/observability/query-performance')

export const QueryPerformanceFilterBar = ({
  actions,
  showRolesFilter = false,
  showSourceFilter = false,
}: {
  actions?: ReactNode
  showRolesFilter?: boolean
  showSourceFilter?: boolean
}) => {
  const { sort, clearSort } = useQueryPerformanceSort()
  const { isIndexAdvisorEnabled } = useIndexAdvisorStatus()

  const [
    {
      search: searchQuery,
      roles: defaultFilterRoles,
      sources: defaultFilterSources,
      callsFilter,
      totalTimeFilter,
      indexAdvisor,
    },
    setQueryFilters,
  ] = useQueryStates([
    'search',
    'roles',
    'sources',
    'callsFilter',
    'totalTimeFilter',
    'indexAdvisor',
    'sort',
    'order',
  ])

  const [filters, setFilters] = useState<{ roles: string[]; sources: string[] }>({
    roles: defaultFilterRoles,
    sources: defaultFilterSources,
  })
  const [inputValue, setInputValue] = useState(searchQuery)

  const onFilterRolesChange = (roles: string[]) => {
    setFilters({ ...filters, roles })
    void setQueryFilters({ roles })
  }

  const onFilterSourcesChange = (sources: string[]) => {
    setFilters({ ...filters, sources })
    void setQueryFilters({ sources })
  }

  const debouncedInputValue = useDebouncedValue(inputValue, 300)
  const prevDebouncedInputValueRef = useRef(debouncedInputValue)

  const onIndexAdvisorToggle = () => {
    void setQueryFilters({ indexAdvisor: !indexAdvisor })
  }

  useEffect(() => {
    if (debouncedInputValue === prevDebouncedInputValueRef.current) return
    prevDebouncedInputValueRef.current = debouncedInputValue
    void setQueryFilters({ search: debouncedInputValue })
  }, [debouncedInputValue, setQueryFilters])

  const hasActiveFilters = Boolean(
    inputValue ||
    filters.roles.length > 0 ||
    filters.sources.length > 0 ||
    callsFilter ||
    totalTimeFilter ||
    indexAdvisor ||
    sort
  )

  const handleResetFilters = useCallback(() => {
    setInputValue('')
    setFilters({ roles: [], sources: [] })
    void setQueryFilters(null)
  }, [setQueryFilters])

  useShortcut(
    SHORTCUT_IDS.LIST_PAGE_FOCUS_SEARCH,
    () => {
      const el = document.getElementById('keyword')
      if (el instanceof HTMLInputElement) {
        el.focus()
        el.select()
      }
    },
    { label: 'Search queries' }
  )
  useShortcut(SHORTCUT_IDS.LIST_PAGE_RESET_FILTERS, handleResetFilters, {
    enabled: hasActiveFilters,
  })

  const getCallsFilterDisplay = () => {
    if (!callsFilter) return null
    return `${callsFilter.operator} ${callsFilter.value}`
  }

  const getTotalTimeFilterDisplay = () => {
    if (!totalTimeFilter) return null
    return `${totalTimeFilter.operator} ${totalTimeFilter.value}`
  }

  return (
    <div className="px-4 py-1.5 bg-surface-200 border-t -mt-px flex justify-between items-center overflow-x-auto overflow-y-hidden w-full shrink-0">
      <div className="flex items-center gap-x-4">
        <div className="flex items-center gap-x-2">
          <FilterInput value={inputValue} onChange={setInputValue} />

          {callsFilter ? (
            <FilterPill
              label="Calls"
              value={getCallsFilterDisplay() || ''}
              onClear={(e) => {
                e.stopPropagation()
                void setQueryFilters({ callsFilter: undefined })
              }}
            />
          ) : (
            <ReportsNumericFilter
              label="Calls"
              value={callsFilter ?? null}
              onChange={(value) => void setQueryFilters({ callsFilter: value ?? undefined })}
              operators={['=', '>=', '<=', '>', '<', '!=']}
              defaultOperator=">="
              placeholder="e.g. 100"
              min={0}
              className="w-auto"
            />
          )}

          {totalTimeFilter ? (
            <FilterPill
              label="Total Time"
              value={getTotalTimeFilterDisplay() || ''}
              onClear={(e) => {
                e.stopPropagation()
                void setQueryFilters({ totalTimeFilter: undefined })
              }}
            />
          ) : (
            <ReportsNumericFilter
              label="Total Time"
              value={totalTimeFilter ?? null}
              onChange={(value) => void setQueryFilters({ totalTimeFilter: value ?? undefined })}
              operators={['=', '>=', '<=', '>', '<', '!=']}
              defaultOperator=">"
              placeholder="e.g. 1000"
              min={0}
              step="any"
              className="w-auto"
            />
          )}

          {showRolesFilter &&
            (filters.roles && filters.roles.length > 0 ? (
              <FilterPill
                label="Roles"
                value={filters.roles.join(', ')}
                onClear={(e) => {
                  e.stopPropagation()
                  setFilters({ ...filters, roles: [] })
                  void setQueryFilters({ roles: [] })
                }}
              />
            ) : (
              <RolesFilterDropdown
                activeOptions={filters.roles}
                onSaveFilters={onFilterRolesChange}
              />
            ))}

          {showSourceFilter && (
            <SourceFilterDropdown
              activeOptions={filters.sources}
              onSaveFilters={onFilterSourcesChange}
            />
          )}

          {isIndexAdvisorEnabled && (
            <IndexAdvisorFilter isActive={indexAdvisor} onToggle={onIndexAdvisorToggle} />
          )}

          {sort && <SortIndicator sort={sort} onClearSort={clearSort} />}
        </div>
      </div>
      <div className="flex gap-2 items-center pl-2">{actions}</div>
    </div>
  )
}
