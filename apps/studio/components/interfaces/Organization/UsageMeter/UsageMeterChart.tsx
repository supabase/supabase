import { useId } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import {
  formatBucketDate,
  formatUsageValue,
  getChartTitle,
  getDayAxisTicks,
  getMeterNameInSentence,
  type MeterPageGroupBy,
  type UsageMeterView,
} from './UsageMeter.utils'
import {
  getChartAriaLabel,
  getChartFootnote,
  getChartRows,
  getYAxisTicks,
  isRealZero,
  type ChartRow,
  type ChartSeries,
} from './UsageMeterChart.utils'
import { UsageMeterChartToolbar } from './UsageMeterChartToolbar'
import type { UsageInterval, UsageSeries } from '@/data/usage-insights/usage-insights.types'

interface UsageMeterChartProps {
  view: UsageMeterView
  series: UsageSeries
  chartSeries: ChartSeries[]
  onChangeGroupBy: (groupBy: MeterPageGroupBy) => void
  onChangeInterval: (interval: UsageInterval) => void
  onChangeCumulative: (isCumulative: boolean) => void
}

/** Roughly this many x-axis labels, whatever the number of bars. */
const X_AXIS_LABEL_COUNT = 8
const PARTIAL_BUCKET_OPACITY = 0.4

interface ChartTooltipProps {
  view: UsageMeterView
  chartSeries: ChartSeries[]
  interval: UsageInterval
  // Injected by Recharts
  active?: boolean
  payload?: Array<{ payload?: ChartRow }>
}

const ChartTooltip = ({ view, chartSeries, interval, active, payload }: ChartTooltipProps) => {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  const visibleSeries = chartSeries.filter((entry) => (row.values[entry.dataKey] ?? 0) > 0)

  return (
    <div className="flex min-w-48 flex-col gap-1 rounded-md border bg-surface-100 px-3 py-2 text-xs">
      <p className="text-foreground-light">
        {`${formatBucketDate(row.t, interval)}${row.isPartial ? ' (partial)' : ''}`}
      </p>
      {visibleSeries.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4">
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-sm"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <span className="truncate text-foreground-light">{entry.label}</span>
          </span>
          <span className="font-mono text-foreground">
            {formatUsageValue(row.values[entry.dataKey] ?? 0, view.meter)}
          </span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 border-t pt-1">
        <span className="text-foreground-light">Total</span>
        <span className="font-mono text-foreground">{formatUsageValue(row.total, view.meter)}</span>
      </div>
    </div>
  )
}

export const UsageMeterChart = ({
  view,
  series,
  chartSeries,
  onChangeGroupBy,
  onChangeInterval,
  onChangeCumulative,
}: UsageMeterChartProps) => {
  const { meter } = view
  const rows = getChartRows(series, chartSeries, { isCumulative: view.isCumulative })
  const maxValue = Math.max(0, ...rows.map((row) => row.total))
  const ticks = getYAxisTicks(maxValue, meter)
  const isEmpty = isRealZero(series)
  const footnote = getChartFootnote(view, series, rows)
  const titleId = useId()
  // Daily bars get sparse day labels; hourly bars keep evenly spaced timestamps
  const dayTicks =
    series.interval === 'day'
      ? getDayAxisTicks(
          rows.map((row) => row.t),
          X_AXIS_LABEL_COUNT
        )
      : null
  const xAxisInterval = Math.max(0, Math.ceil(rows.length / X_AXIS_LABEL_COUNT) - 1)

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-md border bg-surface-100 p-4 md:p-6"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h2 id={titleId} className="text-base text-foreground">
          {getChartTitle(view)}
        </h2>
        <UsageMeterChartToolbar
          view={view}
          onChangeGroupBy={onChangeGroupBy}
          onChangeInterval={onChangeInterval}
          onChangeCumulative={onChangeCumulative}
        />
      </div>

      <div className="relative">
        {isEmpty && (
          <p className="absolute inset-x-0 top-1/3 z-10 text-center text-sm text-foreground-light">
            {`No ${getMeterNameInSentence(meter)} in this range`}
          </p>
        )}
        <div role="img" aria-label={getChartAriaLabel(series, meter)} className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barGap={0}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="t"
                ticks={dayTicks?.ticks}
                tickFormatter={(value: string) =>
                  dayTicks?.labels.get(value) ?? formatBucketDate(value, 'day')
                }
                interval={dayTicks ? 0 : xAxisInterval}
                tickLine={false}
                tickMargin={8}
                className="font-mono text-xs"
              />
              <YAxis
                domain={[0, ticks[ticks.length - 1]]}
                ticks={ticks}
                tickFormatter={(value: number) => formatUsageValue(value, meter, { compact: true })}
                axisLine={false}
                tickLine={false}
                width={96}
                className="font-mono text-xs"
              />
              <Tooltip
                cursor={{ className: 'fill-surface-300' }}
                content={
                  <ChartTooltip view={view} chartSeries={chartSeries} interval={series.interval} />
                }
              />
              {chartSeries.map((entry) => (
                <Bar
                  key={entry.dataKey}
                  dataKey={(row: ChartRow) => row.values[entry.dataKey] ?? 0}
                  name={entry.label}
                  stackId="usage"
                  isAnimationActive={false}
                >
                  {rows.map((row) => (
                    <Cell
                      key={row.t}
                      fill={entry.color}
                      fillOpacity={row.isPartial ? PARTIAL_BUCKET_OPACITY : 1}
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {footnote && <p className="text-xs text-foreground-light">{footnote}</p>}
    </section>
  )
}
