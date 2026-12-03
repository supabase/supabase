import type { UsageMeterView } from './UsageMeter.utils'
import { getSummaryStats } from './UsageMeterChart.utils'
import type { UsageSeries } from '@/data/usage-insights/usage-insights.types'

interface UsageMeterSummaryProps {
  view: UsageMeterView
  series: UsageSeries
}

/** Stats chosen by the meter's kind, e.g. a total for egress, the latest value for MAU. */
export const UsageMeterSummary = ({ view, series }: UsageMeterSummaryProps) => {
  const stats = getSummaryStats(series, view)

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border bg-border lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr">
      {stats.map((stat) => (
        <div key={stat.label} className="flex min-w-0 flex-col gap-1 bg-surface-100 p-4">
          <dt className="truncate text-xs text-foreground-light">{stat.label}</dt>
          <dd className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-2xl text-foreground">{stat.value}</span>
            {stat.valueNote && (
              <span className="shrink-0 text-xs text-foreground-light">{stat.valueNote}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
