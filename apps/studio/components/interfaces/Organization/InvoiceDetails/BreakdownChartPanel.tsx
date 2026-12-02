import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ToggleGroup, ToggleGroupItem } from 'ui'

import {
  formatAmount,
  formatChartDate,
  formatMeterQuantityText,
  getChartBars,
  getChartCaption,
  getChartTitle,
  isCurrentLevelMeter,
  shouldShowQuotaLine,
  type BillingPeriod,
  type ChartAccumulation,
  type ChartBar,
  type ChartMetric,
} from './InvoiceDetails.utils'
import type { MeterBreakdown, MeterCatalogEntry } from '@/data/usage-insights/usage-insights.types'

interface BreakdownTooltipProps {
  formatValue: (value: number) => string
  // Injected by Recharts
  active?: boolean
  payload?: Array<{ payload?: ChartBar }>
}

const BreakdownTooltip = ({ formatValue, active, payload }: BreakdownTooltipProps) => {
  const bar = payload?.[0]?.payload
  if (!active || !bar) return null
  return (
    <div className="rounded-md border bg-surface-100 px-2 py-1.5 text-xs">
      <p className="text-foreground-light">{formatChartDate(bar.date)}</p>
      <p className="font-mono text-foreground">{formatValue(bar.total)}</p>
    </div>
  )
}

interface BreakdownChartPanelProps {
  breakdown: MeterBreakdown
  meter: MeterCatalogEntry
  period: BillingPeriod
}

const isChartMetric = (value: string): value is ChartMetric => value === 'usage' || value === 'cost'
const isChartAccumulation = (value: string): value is ChartAccumulation =>
  value === 'running_total' || value === 'per_day'

/** Roughly one x-axis label every 6 days. */
const X_AXIS_LABEL_EVERY_DAYS = 6

export const BreakdownChartPanel = ({ breakdown, meter, period }: BreakdownChartPanelProps) => {
  const [metric, setMetric] = useState<ChartMetric>('usage')
  const [accumulation, setAccumulation] = useState<ChartAccumulation>('running_total')

  const isCurrentLevel = isCurrentLevelMeter(meter)
  const settings = { metric, accumulation }
  const bars = getChartBars(breakdown, meter, settings)
  const included = breakdown.included_quantity
  const showQuotaLine = shouldShowQuotaLine(meter, included, settings)

  const formatValue = (value: number) =>
    metric === 'cost' ? formatAmount(value) : formatMeterQuantityText(value, meter)

  const maxBar = Math.max(0, ...bars.map((bar) => bar.total))
  const yMax = showQuotaLine && included !== undefined ? Math.max(maxBar, included) : maxBar
  const title = getChartTitle(settings, meter, period)
  const caption = getChartCaption(breakdown, meter)
  const includedText = included !== undefined ? formatMeterQuantityText(included, meter) : ''

  return (
    <section
      aria-label={title}
      className="flex min-w-0 flex-col gap-3 rounded-md border bg-surface-100 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm text-foreground-light">{title}</h3>
        <div className="flex flex-wrap gap-2">
          <ToggleGroup
            type="single"
            size="sm"
            value={metric}
            aria-label="Chart metric"
            onValueChange={(value) => isChartMetric(value) && setMetric(value)}
          >
            <ToggleGroupItem value="usage" className="px-2 text-xs">
              Usage
            </ToggleGroupItem>
            <ToggleGroupItem value="cost" className="px-2 text-xs">
              Cost
            </ToggleGroupItem>
          </ToggleGroup>
          {!isCurrentLevel && (
            <ToggleGroup
              type="single"
              size="sm"
              value={accumulation}
              aria-label="Chart accumulation"
              onValueChange={(value) => isChartAccumulation(value) && setAccumulation(value)}
            >
              <ToggleGroupItem value="running_total" className="px-2 text-xs">
                Running total
              </ToggleGroupItem>
              <ToggleGroupItem value="per_day" className="px-2 text-xs">
                Per day
              </ToggleGroupItem>
            </ToggleGroup>
          )}
        </div>
      </div>

      <div role="img" aria-label={`${title}. ${caption}`} className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={bars} margin={{ top: 16, right: 0, bottom: 0, left: 0 }} barGap={0}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="date"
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
            <Bar dataKey="within" stackId="value" isAnimationActive={false}>
              {bars.map((bar) => (
                <Cell key={bar.date} fill="var(--chart-muted)" />
              ))}
            </Bar>
            <Bar dataKey="over" stackId="value" isAnimationActive={false}>
              {bars.map((bar) => (
                <Cell key={bar.date} fill="var(--chart-status-destructive)" />
              ))}
            </Bar>
            {showQuotaLine && (
              <ReferenceLine
                y={included}
                strokeDasharray="4 4"
                className="stroke-foreground-light"
                label={{
                  value: `${includedText} included`,
                  position: 'insideTopLeft',
                  className: 'fill-foreground font-mono text-xs',
                }}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm text-foreground-light">{caption}</p>
    </section>
  )
}
