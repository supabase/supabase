import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'

import { FilterTriggerLabel } from '../UsageMeter/FilterTriggerLabel'
import { formatCycle, getCycleProgress } from './UsageSummary.utils'
import type { UsageCycle } from '@/data/usage-insights/usage-insights.types'

interface CycleSelectProps {
  /** Newest first, so a cycle's index is its offset from the current one. */
  cycles: UsageCycle[]
  selectedOffset: number
  dataThrough: string
  /** Free plans show where the current cycle is: "· day 10 of 30". */
  showProgress: boolean
  /** The cycle's offset from the current one. `null` selects the current cycle. */
  onChange: (offset: number | null) => void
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
  selectedOffset,
  dataThrough,
  showProgress,
  onChange,
}: CycleSelectProps) => (
  <Select value={String(selectedOffset)} onValueChange={(value) => onChange(Number(value) || null)}>
    <SelectTrigger size="tiny" className="w-auto min-w-56" aria-label="Billing cycle">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {cycles.map((cycle, offset) => (
        <SelectItem key={cycle.start} value={String(offset)}>
          {getCycleLabel(cycle, dataThrough, showProgress)}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)
