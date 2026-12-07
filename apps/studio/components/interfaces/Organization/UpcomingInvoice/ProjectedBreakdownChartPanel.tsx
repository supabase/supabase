import { useState } from 'react'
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

import {
  formatAmount,
  formatBillingPeriodShort,
  formatChartDate,
  formatMeterQuantityText,
} from '../InvoiceDetails/InvoiceDetails.utils'
import { HatchPattern, useSvgId } from './HatchPattern'
import {
  getBreakdownBars,
  getBreakdownCaption,
  getTodayKey,
  type BreakdownBar,
  type BreakdownMetric,
} from './UpcomingInvoice.utils'
import type {
  MeterCatalogEntry,
  UpcomingInvoice,
  UpcomingLineBreakdown,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'

const MUTED = 'var(--chart-muted)'
const DESTRUCTIVE = 'var(--chart-status-destructive)'
const X_AXIS_LABEL_EVERY_DAYS = 5

const isMetric = (value: string): value is BreakdownMetric => value === 'usage' || value === 'cost'

const getBarTotal = (bar: BreakdownBar) =>
  bar.within + bar.over + bar.projectedWithin + bar.projectedOver

interface BreakdownTooltipProps {
  formatValue: (value: number) => string
  // Injected by Recharts
  active?: boolean
  payload?: Array<{ payload?: BreakdownBar }>
}

const BreakdownTooltip = ({ formatValue, active, payload }: BreakdownTooltipProps) => {
  const bar = payload?.[0]?.payload
  if (!active || !bar) return null
  const total = getBarTotal(bar)
  return (
    <div className="rounded-md border bg-surface-100 px-2 py-1.5 text-xs">
      <p className="text-foreground-light">{formatChartDate(bar.t)}</p>
      {bar.range ? (
        <p className="font-mono text-foreground">
          {`≈ ${formatValue(total)} (${formatValue(total - bar.range[0])}–${formatValue(total + bar.range[1])})`}
        </p>
      ) : (
        <p className="font-mono text-foreground">{formatValue(total)}</p>
      )}
    </div>
  )
}

interface ProjectedBreakdownChartPanelProps {
  breakdown: UpcomingLineBreakdown
  line: UpcomingUsageLineItem
  meter: MeterCatalogEntry
  invoice: UpcomingInvoice
  /** The line's series color, for cost bars. */
  color: string
}

export const ProjectedBreakdownChartPanel = ({
  breakdown,
  line,
  meter,
  invoice,
  color,
}: ProjectedBreakdownChartPanelProps) => {
  const [metric, setMetric] = useState<BreakdownMetric>('usage')
  const patternId = useSvgId('breakdown-hatch')

  const included = line.included_quantity
  const bars = getBreakdownBars(breakdown.days, { metric, included })
  const showQuotaLine = metric === 'usage' && included !== undefined
  // The usage API reads actual usage, so the path after today is only drawn when it's served
  const isProjected = breakdown.days.some((day) => day.projected !== null)
  const formatValue = (value: number) =>
    metric === 'cost'
      ? formatAmount(value)
      : formatMeterQuantityText(value, meter, line.quantity_basis)

  const maxBar = Math.max(0, ...bars.map((bar) => getBarTotal(bar) + (bar.range?.[1] ?? 0)))
  const yMax = showQuotaLine && included !== undefined ? Math.max(maxBar, included) : maxBar
  const todayKey = getTodayKey(bars, invoice.data_through)
  const period = formatBillingPeriodShort({ start: invoice.period_start, end: invoice.period_end })
  const isLevel = meter.kind === 'counter' && meter.display_aggregation === 'last'
  const subject = metric === 'usage' ? 'Usage' : 'Cost'
  const shape = isLevel && metric === 'usage' ? 'each day' : 'running total'
  const title = `${subject}, ${shape}, ${period}${isProjected ? ' (projected after today)' : ''}`
  const caption = getBreakdownCaption(line, meter, invoice.period_end)
  const solidFill = metric === 'cost' ? color : MUTED

  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col gap-3 rounded-md border bg-surface-100 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm text-foreground-light">{title}</h3>
        <ToggleGroup
          type="single"
          size="sm"
          value={metric}
          aria-label="Chart metric"
          onValueChange={(value) => isMetric(value) && setMetric(value)}
        >
          <ToggleGroupItem value="usage" className="px-2 text-xs">
            Usage
          </ToggleGroupItem>
          <ToggleGroupItem value="cost" className="px-2 text-xs">
            Cost
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div role="img" aria-label={`${title}. ${caption}`} className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={bars} margin={{ top: 16, right: 0, bottom: 0, left: 0 }} barGap={0}>
            <defs>
              <HatchPattern id={`${patternId}-solid`} color={solidFill} />
              <HatchPattern id={`${patternId}-over`} color={DESTRUCTIVE} />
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
              domain={[0, yMax]}
              ticks={[0, yMax]}
              tickFormatter={(value: number) => (value === 0 ? '0' : formatValue(value))}
              axisLine={false}
              tickLine={false}
              width={72}
              className="font-mono text-xs"
            />
            <Tooltip
              cursor={{ className: 'fill-surface-300' }}
              content={<BreakdownTooltip formatValue={formatValue} />}
            />
            <Bar dataKey="within" stackId="value" fill={solidFill} isAnimationActive={false} />
            <Bar dataKey="over" stackId="value" fill={DESTRUCTIVE} isAnimationActive={false} />
            <Bar
              dataKey="projectedWithin"
              stackId="value"
              fill={`url(#${patternId}-solid)`}
              stroke={solidFill}
              strokeDasharray="2 2"
              isAnimationActive={false}
            />
            <Bar
              dataKey="projectedOver"
              stackId="value"
              fill={`url(#${patternId}-over)`}
              stroke={DESTRUCTIVE}
              strokeDasharray="2 2"
              isAnimationActive={false}
            />
            {isProjected && (
              // Zero-height bar on top of the stack that carries the likely range bracket
              <Bar dataKey={() => 0} stackId="value" isAnimationActive={false}>
                <ErrorBar
                  dataKey="range"
                  width={3}
                  strokeWidth={1.5}
                  stroke="var(--color-foreground-light)"
                />
              </Bar>
            )}
            {showQuotaLine && (
              <ReferenceLine
                y={included}
                strokeDasharray="4 4"
                className="stroke-foreground-light"
                label={{
                  value: `${formatMeterQuantityText(included, meter, line.quantity_basis)} included`,
                  position: 'insideTopLeft',
                  className: 'fill-foreground font-mono text-xs',
                }}
              />
            )}
            {todayKey && isProjected && (
              <ReferenceLine x={todayKey} className="stroke-foreground" />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm text-foreground-light">{caption}</p>
    </section>
  )
}
