import { useId, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ErrorBar,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ToggleGroup, ToggleGroupItem } from 'ui'

import { formatAmount, formatChartDate } from '../InvoiceDetails/InvoiceDetails.utils'
import { getYAxisTicks } from '../UsageMeter/UsageMeterChart.utils'
import { HatchPattern, useSvgId } from './HatchPattern'
import {
  formatAmountRange,
  formatApproxAmount,
  getChartLines,
  getCostChartAriaLabel,
  getCostChartRows,
  getTodayKey,
  hasProjections,
  NOT_ENOUGH_DATA,
  type CostChartMode,
  type CostChartRow,
} from './UpcomingInvoice.utils'
import type {
  UpcomingInvoice,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'

/** Roughly one x-axis label every 5 days. */
const X_AXIS_LABEL_EVERY_DAYS = 5

const isMode = (value: string): value is CostChartMode =>
  value === 'daily' || value === 'cumulative'

const formatAxisAmount = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: value >= 1_000 ? 'compact' : 'standard',
    maximumFractionDigits: 0,
  }).format(value)

interface CostTooltipProps {
  lines: UpcomingUsageLineItem[]
  colors: Map<string, string>
  // Injected by Recharts
  active?: boolean
  payload?: Array<{ payload?: CostChartRow }>
}

const CostTooltip = ({ lines, colors, active, payload }: CostTooltipProps) => {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  const visible = lines.filter(
    (line) => (row.actual[line.id] ?? 0) > 0 || (row.projected[line.id] ?? 0) > 0
  )

  return (
    <div className="flex min-w-56 flex-col gap-1 rounded-md border bg-surface-100 px-3 py-2 text-xs">
      <p className="text-foreground-light">{formatChartDate(row.t)}</p>
      {visible.map((line) => {
        const actual = row.actual[line.id] ?? 0
        const projected = row.projected[line.id] ?? 0
        return (
          <div key={line.id} className="flex items-center justify-between gap-4">
            <span className="flex min-w-0 items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: colors.get(line.id) }}
                aria-hidden="true"
              />
              <span className="truncate text-foreground-light">{line.name}</span>
            </span>
            <span className="font-mono text-foreground">
              {projected > 0 ? formatApproxAmount(actual + projected) : formatAmount(actual)}
            </span>
          </div>
        )
      })}
      <div className="flex items-center justify-between gap-4 border-t pt-1">
        <span className="text-foreground-light">{row.isProjected ? 'Projected' : 'Total'}</span>
        <span className="font-mono text-foreground">
          {row.isProjected
            ? `${formatApproxAmount(row.total.point)} (${formatAmountRange(row.total)})`
            : formatAmount(row.total.point)}
        </span>
      </div>
    </div>
  )
}

interface ProjectedCostChartProps {
  invoice: UpcomingInvoice
  /** Usage lines in table order. */
  lines: UpcomingUsageLineItem[]
  colors: Map<string, string>
}

/** Cost per day (or running) for the whole billing period, by line item. */
export const ProjectedCostChart = ({ invoice, lines, colors }: ProjectedCostChartProps) => {
  const [mode, setMode] = useState<CostChartMode>('daily')
  const headingId = useId()
  const patternId = useSvgId('cost-hatch')

  const series = getChartLines(lines)
  const rows = getCostChartRows(series, { mode, dataThrough: invoice.data_through })
  const isProjected = hasProjections(invoice)
  const maxValue = Math.max(0, ...rows.map((row) => row.total.high))
  const ticks = getYAxisTicks(maxValue, { display_divisor: 1 })
  const todayKey = getTodayKey(rows, invoice.data_through)
  const title = mode === 'daily' ? 'Daily cost' : 'Cumulative cost'

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-md border bg-surface-100 p-4 md:p-6"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base text-foreground">
            {isProjected ? `${title}, actual and projected` : title}
          </h2>
          <p className="text-sm text-foreground-light">
            {isProjected
              ? 'Full billing period, by line item. Solid is actual, hatched is projected.'
              : `Full billing period, by line item. ${NOT_ENOUGH_DATA}.`}
          </p>
        </div>
        <ToggleGroup
          type="single"
          size="sm"
          value={mode}
          aria-label="Chart mode"
          onValueChange={(value) => isMode(value) && setMode(value)}
        >
          <ToggleGroupItem value="daily" className="px-2 text-xs">
            Daily
          </ToggleGroupItem>
          <ToggleGroupItem value="cumulative" className="px-2 text-xs">
            Cumulative
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div role="img" aria-label={getCostChartAriaLabel(invoice, mode)} className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 20, right: 0, bottom: 0, left: 0 }} barGap={0}>
            <defs>
              {series.map((line, idx) => (
                <HatchPattern
                  key={line.id}
                  id={`${patternId}-${idx}`}
                  color={colors.get(line.id) ?? 'var(--chart-muted)'}
                />
              ))}
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="t"
              tickFormatter={formatChartDate}
              interval={X_AXIS_LABEL_EVERY_DAYS - 1}
              tickLine={false}
              className="font-mono text-xs"
            />
            <YAxis
              domain={[0, ticks[ticks.length - 1]]}
              ticks={ticks}
              tickFormatter={formatAxisAmount}
              axisLine={false}
              tickLine={false}
              width={56}
              className="font-mono text-xs"
            />
            <Tooltip
              cursor={{ className: 'fill-surface-300' }}
              content={<CostTooltip lines={series} colors={colors} />}
            />
            {series.map((line) => (
              <Bar
                key={`actual-${line.id}`}
                dataKey={(row: CostChartRow) => row.actual[line.id] ?? 0}
                name={line.name}
                stackId="cost"
                fill={colors.get(line.id)}
                isAnimationActive={false}
              />
            ))}
            {isProjected &&
              series.map((line, idx) => (
                <Bar
                  key={`projected-${line.id}`}
                  dataKey={(row: CostChartRow) => row.projected[line.id] ?? 0}
                  name={`${line.name}, projected`}
                  stackId="cost"
                  fill={`url(#${patternId}-${idx})`}
                  stroke={colors.get(line.id)}
                  strokeDasharray="2 2"
                  strokeWidth={1}
                  isAnimationActive={false}
                />
              ))}
            {isProjected && (
              // Zero-height bar on top of the stack that carries the likely range bracket
              <Bar dataKey={() => 0} stackId="cost" isAnimationActive={false} legendType="none">
                <ErrorBar
                  dataKey="range"
                  width={4}
                  strokeWidth={1.5}
                  stroke="var(--color-foreground-light)"
                />
              </Bar>
            )}
            {todayKey && (
              <ReferenceLine
                x={todayKey}
                className="stroke-foreground"
                label={
                  isProjected
                    ? {
                        value: 'today · projected →',
                        position: 'insideTopLeft',
                        offset: 6,
                        className: 'fill-foreground font-mono text-xs',
                      }
                    : undefined
                }
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {series.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Legend">
          {series.map((line) => (
            <li key={line.id} className="flex items-center gap-1.5 text-xs text-foreground-light">
              <span
                className="h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: colors.get(line.id) }}
                aria-hidden="true"
              />
              <span>{line.name}</span>
              <span className="font-mono text-foreground">{formatAmount(line.amount)}</span>
              {line.projection && (
                <span className="font-mono">{`→ ${formatApproxAmount(line.projection.cost.point)}`}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
