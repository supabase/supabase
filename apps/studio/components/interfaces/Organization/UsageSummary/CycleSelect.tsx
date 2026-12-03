import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

import { FilterTriggerLabel } from '../UsageMeter/FilterTriggerLabel'
import { formatCycle, getCycleProgress } from './UsageSummary.utils'
import type { UsageCycle } from '@/data/usage-insights/usage-insights.types'

interface CycleSelectProps {
  cycles: UsageCycle[]
  selected: UsageCycle
  dataThrough: string
  /** Free plans show where the current cycle is: "· day 10 of 30". */
  showProgress: boolean
  /** `null` selects the current cycle. */
  onChange: (cycleStart: string | null) => void
}

function getCycleLabel(cycle: UsageCycle, dataThrough: string, showProgress: boolean) {
  if (!cycle.is_current) return formatCycle(cycle)
  if (!showProgress) {
    return <FilterTriggerLabel label="Current billing cycle" detail={formatCycle(cycle)} />
  }
  const { day, days } = getCycleProgress(cycle, dataThrough)
  return (
    <FilterTriggerLabel
      label="Current cycle"
      detail={`${formatCycle(cycle)} · day ${day} of ${days}`}
    />
  )
}

/** This page is cycle-based. Arbitrary ranges live on the single-meter page. */
export const CycleSelect = ({
  cycles,
  selected,
  dataThrough,
  showProgress,
  onChange,
}: CycleSelectProps) => (
  <Select
    value={selected.start}
    onValueChange={(start) => {
      const cycle = cycles.find((candidate) => candidate.start === start)
      onChange(!cycle || cycle.is_current ? null : cycle.start)
    }}
  >
    <SelectTrigger size="tiny" className="w-auto min-w-56" aria-label="Billing cycle">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {cycles.map((cycle) => (
        <SelectItem key={cycle.start} value={cycle.start}>
          {getCycleLabel(cycle, dataThrough, showProgress)}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)
