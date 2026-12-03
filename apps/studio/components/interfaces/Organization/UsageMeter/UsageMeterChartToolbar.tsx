import { useId } from 'react'
import {
  Checkbox,
  Label,
  ToggleGroup,
  ToggleGroupItem,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from 'ui'

import {
  USAGE_GROUP_BYS,
  USAGE_INTERVALS,
  type MeterPageGroupBy,
  type UsageMeterView,
} from './UsageMeter.utils'
import type { UsageInterval } from '@/data/usage-insights/usage-insights.types'

interface UsageMeterChartToolbarProps {
  view: UsageMeterView
  onChangeGroupBy: (groupBy: MeterPageGroupBy) => void
  onChangeInterval: (interval: UsageInterval) => void
  onChangeCumulative: (isCumulative: boolean) => void
}

const isGroupBy = (value: string): value is MeterPageGroupBy =>
  USAGE_GROUP_BYS.some((groupBy) => groupBy === value)
const isInterval = (value: string): value is UsageInterval =>
  USAGE_INTERVALS.some((interval) => interval === value)

/** Only the options that apply to the meter and range are offered. */
export const UsageMeterChartToolbar = ({
  view,
  onChangeGroupBy,
  onChangeInterval,
  onChangeCumulative,
}: UsageMeterChartToolbarProps) => {
  const cumulativeId = useId()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ToggleGroup
        type="single"
        size="sm"
        value={view.groupBy}
        aria-label="Group by"
        onValueChange={(value) => isGroupBy(value) && onChangeGroupBy(value)}
      >
        {view.groupByOptions.map((option) => (
          <ToggleGroupItem key={option.value} value={option.value} className="px-2 text-xs">
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <ToggleGroup
        type="single"
        size="sm"
        value={view.interval}
        aria-label="Interval"
        onValueChange={(value) => isInterval(value) && onChangeInterval(value)}
      >
        {view.intervalOptions.map((option) =>
          option.isAvailable ? (
            <ToggleGroupItem key={option.value} value={option.value} className="px-2 text-xs">
              {option.label}
            </ToggleGroupItem>
          ) : (
            <Tooltip key={option.value}>
              <TooltipTrigger asChild>
                {/* Disabled items don't receive pointer events, so the wrapper holds the tooltip */}
                <span tabIndex={0}>
                  <ToggleGroupItem value={option.value} className="px-2 text-xs" disabled>
                    {option.label}
                  </ToggleGroupItem>
                </span>
              </TooltipTrigger>
              <TooltipContent side="bottom">{option.unavailableReason}</TooltipContent>
            </Tooltip>
          )
        )}
      </ToggleGroup>

      {view.canShowCumulative && (
        <Label
          htmlFor={cumulativeId}
          className="flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs text-foreground-light hover:text-foreground"
        >
          <Checkbox
            id={cumulativeId}
            checked={view.isCumulative}
            onCheckedChange={(checked) => onChangeCumulative(checked === true)}
          />
          Cumulative
        </Label>
      )}
    </div>
  )
}
