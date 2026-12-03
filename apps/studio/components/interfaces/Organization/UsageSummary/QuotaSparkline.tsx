import { cn } from 'ui'

import { getQuotaSparkline, type QuotaStatus } from './UsageSummary.utils'
import type { UsageCycle, UsageSummaryLine } from '@/data/usage-insights/usage-insights.types'

export const QUOTA_STATUS_FILL: Record<QuotaStatus, string> = {
  within: 'bg-brand',
  near: 'bg-warning',
  over: 'bg-destructive',
}

interface QuotaSparklineProps {
  line: Pick<UsageSummaryLine, 'daily' | 'quota'>
  cycle: Pick<UsageCycle, 'start' | 'end' | 'is_current'>
  ariaLabel: string
}

/**
 * One slot per day of the whole cycle: elapsed days are bars, future days neutral stubs, so how far
 * into the cycle you are shows. With a quota, bars take the color of their share of it and a
 * dashed line marks it; without one, the bars are neutral. A thin marker shows today.
 */
export const QuotaSparkline = ({ line, cycle, ariaLabel }: QuotaSparklineProps) => {
  const { bars, max, quota } = getQuotaSparkline(line, cycle)
  const todayIdx = cycle.is_current ? line.daily.length - 1 : -1
  const todayPosition = todayIdx >= 0 ? ((todayIdx + 0.5) / bars.length) * 100 : null

  return (
    <div role="img" aria-label={ariaLabel} className="relative flex h-8 items-end gap-px">
      {bars.map((bar) => {
        if (bar.value === null) {
          return <div key={bar.idx} className="h-0.5 flex-1 rounded-sm bg-surface-300" />
        }
        return (
          <div
            key={bar.idx}
            className={cn(
              'flex-1 rounded-sm',
              bar.status ? QUOTA_STATUS_FILL[bar.status] : 'bg-foreground-muted',
              // Today's bar is partial
              bar.idx === todayIdx && 'opacity-50'
            )}
            style={{ height: `${Math.max(2, (bar.value / max) * 100)}%` }}
          />
        )
      })}
      {quota > 0 && (
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-foreground-light"
          style={{ bottom: `${(quota / max) * 100}%` }}
        />
      )}
      {todayPosition !== null && (
        <div
          className="pointer-events-none absolute inset-y-0 w-px bg-foreground-light"
          style={{ left: `${todayPosition}%` }}
        />
      )}
    </div>
  )
}
