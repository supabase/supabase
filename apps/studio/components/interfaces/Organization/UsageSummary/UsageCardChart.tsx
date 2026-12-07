import {
  Bar,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { getDayAxisTicks } from '../UsageMeter/UsageMeter.utils'
import type { UsageCardRow } from './UsageCard.utils'
import { formatDay, formatMeterValue, type QuotaStatus } from './UsageSummary.utils'
import type { MeterCatalogEntry } from '@/data/usage-insights/usage-insights.types'

const BAR_FILL: Record<QuotaStatus | 'none', string> = {
  within: 'fill-brand',
  near: 'fill-warning',
  over: 'fill-destructive',
  none: 'fill-foreground-muted',
}

const X_AXIS_LABEL_COUNT = 4
const VALUE_HEADROOM = 1.1

interface UsageCardChartProps {
  rows: UsageCardRow[]
  cycleStarts: string[]
  meter: MeterCatalogEntry
  referenceLabel: string | null
  ariaLabel: string
}

interface TooltipProps {
  meter: MeterCatalogEntry
  referenceLabel: string | null
  active?: boolean
  payload?: Array<{ payload?: UsageCardRow }>
}

const CardTooltip = ({ meter, referenceLabel, active, payload }: TooltipProps) => {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  return (
    <div className="flex min-w-36 flex-col gap-0.5 rounded-md border bg-surface-100 px-2.5 py-1.5 text-xs">
      <p className="text-foreground-light">{formatDay(row.t)}</p>
      <p className="font-mono text-foreground">{formatMeterValue(row.value, meter)}</p>
      {referenceLabel && row.reference !== null && (
        <p className="font-mono text-foreground-lighter">
          {`${referenceLabel} ${formatMeterValue(row.reference, meter)}`}
        </p>
      )}
    </div>
  )
}

/**
 * One bar per day, colored by its status against the quota, with the reference line (even pace or
 * quota) and a dashed marker where a billing cycle starts.
 */
export const UsageCardChart = ({
  rows,
  cycleStarts,
  meter,
  referenceLabel,
  ariaLabel,
}: UsageCardChartProps) => {
  const max =
    Math.max(1, ...rows.map((row) => Math.max(row.value, row.reference ?? 0))) * VALUE_HEADROOM
  const dayTicks = getDayAxisTicks(
    rows.map((row) => row.t),
    X_AXIS_LABEL_COUNT
  )
  const hasReference = rows.some((row) => row.reference !== null)

  return (
    <div role="img" aria-label={ariaLabel} className="h-32 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="t"
            ticks={dayTicks.ticks}
            tickFormatter={(value: string) => dayTicks.labels.get(value) ?? formatDay(value)}
            interval={0}
            tickLine={false}
            axisLine={false}
            tickMargin={6}
            className="font-mono text-xs"
          />
          <YAxis hide domain={[0, max]} />
          <Tooltip
            cursor={{ className: 'fill-surface-300' }}
            content={<CardTooltip meter={meter} referenceLabel={referenceLabel} />}
          />
          <Bar dataKey="value" isAnimationActive={false} radius={[2, 2, 0, 0]}>
            {rows.map((row) => (
              <Cell key={row.t} className={BAR_FILL[row.status ?? 'none']} />
            ))}
          </Bar>
          {hasReference && (
            <Line
              dataKey="reference"
              type="stepAfter"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
              strokeDasharray="4 3"
              strokeWidth={1.5}
              className="stroke-foreground-light"
              stroke="currentColor"
            />
          )}
          {cycleStarts.map((start) => (
            <ReferenceLine
              key={start}
              x={start}
              strokeDasharray="2 2"
              className="stroke-foreground-muted"
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
