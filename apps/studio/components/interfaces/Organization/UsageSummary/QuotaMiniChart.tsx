import { cn } from 'ui'

import { QUOTA_STATUS_FILL } from './QuotaBar'
import { formatDay, getQuotaCardBars } from './UsageSummary.utils'
import type { UsageCycle, UsageSummaryLine } from '@/data/usage-insights/usage-insights.types'

interface QuotaMiniChartProps {
  line: UsageSummaryLine
  cycle: UsageCycle
  ariaLabel: string
}

/** Headroom above the larger of the quota and the highest bar. */
const HEADROOM = 1.15

/**
 * One slot per day of the whole cycle: past days are bars, future days empty stubs, so the
 * cycle's progress shows. A dashed line marks the quota.
 */
export const QuotaMiniChart = ({ line, cycle, ariaLabel }: QuotaMiniChartProps) => {
  const bars = getQuotaCardBars(line, cycle)
  const quota = line.quota?.amount ?? 0
  const highest = Math.max(quota, ...line.daily.map((point) => point.value))
  const scale = highest * HEADROOM || 1
  const todayIdx = cycle.is_current ? line.daily.length - 1 : -1
  const todayPosition = todayIdx >= 0 ? ((todayIdx + 0.5) / bars.length) * 100 : null

  return (
    <div role="img" aria-label={ariaLabel} className="flex flex-col gap-1">
      <div className="relative flex h-16 items-end gap-px">
        {bars.map((bar) => {
          if (bar.value === null || bar.status === null) {
            return <div key={bar.idx} className="h-0.5 flex-1 rounded-sm bg-surface-300" />
          }
          return (
            <div
              key={bar.idx}
              className={cn(
                'flex-1 rounded-sm',
                QUOTA_STATUS_FILL[bar.status],
                bar.idx === todayIdx && 'opacity-50'
              )}
              style={{ height: `${Math.max(2, (bar.value / scale) * 100)}%` }}
            />
          )
        })}
        {quota > 0 && (
          <div
            className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground-light"
            style={{ bottom: `${(quota / scale) * 100}%` }}
          />
        )}
      </div>
      <div
        className="relative flex justify-between text-xs text-foreground-lighter"
        aria-hidden="true"
      >
        <span>{formatDay(cycle.start)}</span>
        {todayPosition !== null && (
          <span className="absolute -translate-x-1/2" style={{ left: `${todayPosition}%` }}>
            today
          </span>
        )}
        <span>{formatDay(cycle.end)}</span>
      </div>
    </div>
  )
}
