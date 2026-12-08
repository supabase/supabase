import { useParams } from '@tanstack/react-router'
import { RefreshCwIcon } from 'lucide-react'
import { Button } from 'ui'

import { LINT_TABS, LINTER_LEVELS } from '@/components/interfaces/Linter/Linter.constants'
import { DownloadResultsButton } from '@/components/ui/DownloadResultsButton'
import { FilterPopover } from '@/components/ui/FilterPopover'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { Lint } from '@/data/lint/lint-query'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

interface LinterFiltersProps {
  filterOptions: {
    name: string
    value: string
  }[]
  activeLints: Lint[]
  filteredLints: Lint[]
  currentTab: LINTER_LEVELS
  filters: { level: LINTER_LEVELS; filters: string[] }[]
  isLoading: boolean
  setFilters: (value: { level: LINTER_LEVELS; filters: string[] }[]) => void
  onClickRefresh: () => void
}

const LinterFilters = ({
  filterOptions,
  activeLints,
  filteredLints,
  currentTab,
  filters,
  isLoading,
  setFilters,
  onClickRefresh,
}: LinterFiltersProps) => {
  const ref = useParams({ from: '/project/$ref', select: (p) => p.ref })

  const updateFilters = (level: LINTER_LEVELS, newFilters: string[]) => {
    const updatedFilters = [...filters]

    const index = updatedFilters.findIndex((filter) => filter.level === level)
    if (index !== -1) {
      updatedFilters[index] = { ...updatedFilters[index], filters: newFilters }
      setFilters(updatedFilters)
    }
  }

  return (
    <div className="px-6 py-2 -mt-px flex bg-surface-200 items-center justify-between border-t">
      {LINT_TABS.map((tab) => (
        <div key={tab.id} className={tab.id === currentTab ? '' : 'hidden'}>
          <FilterPopover
            name="Filter"
            className="w-52"
            options={filterOptions}
            disabled={activeLints.filter((x) => x.level === tab.id).length === 0}
            labelKey="name"
            valueKey="value"
            activeOptions={filters.find((filter) => filter.level === tab.id)?.filters || []}
            onSaveFilters={(values) => updateFilters(tab.id, values)}
          />
        </div>
      ))}
      <div className="flex items-center gap-x-2">
        <ShortcutTooltip shortcutId={SHORTCUT_IDS.ADVISORS_REFRESH} side="bottom">
          <Button
            size="tiny"
            disabled={isLoading}
            onClick={onClickRefresh}
            icon={
              <RefreshCwIcon
                className={`text-foreground-light ${isLoading ? 'animate-spin' : ''}`}
              />
            }
          >
            Refresh
          </Button>
        </ShortcutTooltip>
        <DownloadResultsButton
          align="end"
          results={filteredLints}
          fileName={`Supabase Performance Security Lints (${ref})`}
        />
      </div>
    </div>
  )
}

export { LinterFilters }
