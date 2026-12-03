import { keepPreviousData, useQuery } from '@tanstack/react-query'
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
import { Button, Checkbox, Label } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { getDayAxisTicks } from '../UsageMeter/UsageMeter.utils'
import { getYAxisTicks } from '../UsageMeter/UsageMeterChart.utils'
import {
  getCostChartAriaLabel,
  getCostChartRows,
  getCostChartSeries,
  type CostChartRow,
  type CostChartSeries,
} from './DailyCostChart.utils'
import { formatCost, formatDay } from './UsageSummary.utils'
import { AlertError } from '@/components/ui/AlertError'
import { usageCostsQueryOptions } from '@/data/usage-insights/usage-costs-query'
import type {
  UsageCostSeries,
  UsageSummary,
  UsageSummaryRequest,
} from '@/data/usage-insights/usage-insights.types'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'

interface DailyCostChartProps {
  slug: string
  request: UsageSummaryRequest
  hint: MockOrganizationHint
  summary: UsageSummary
  isCumulative: boolean
  onChangeCumulative: (isCumulative: boolean) => void
}

const PARTIAL_DAY_OPACITY = 0.4
const X_AXIS_LABEL_COUNT = 8
const SERIES_LIMIT = 8

const formatAxisCost = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: value >= 1_000 ? 'compact' : 'standard',
    maximumFractionDigits: value < 10 && value > 0 ? 2 : 0,
  }).format(value)

interface CostTooltipProps {
  series: CostChartSeries[]
  isCumulative: boolean
  active?: boolean
  payload?: Array<{ payload?: CostChartRow }>
}

const CostTooltip = ({ series, isCumulative, active, payload }: CostTooltipProps) => {
  const row = payload?.[0]?.payload
  if (!active || !row) return null
  const visible = series.filter((entry) => (row.values[entry.key] ?? 0) > 0)
  return (
    <div className="flex min-w-48 flex-col gap-1 rounded-md border bg-surface-100 px-3 py-2 text-xs">
      <p className="text-foreground-light">{`${formatDay(row.t)}${row.isPartial ? ' (partial)' : ''}`}</p>
      {visible.map((entry) => (
        <div key={entry.key} className="flex items-center justify-between gap-4">
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              className="h-2 w-2 shrink-0 rounded-sm"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            <span className="truncate text-foreground-light">{entry.label}</span>
          </span>
          <span className="font-mono text-foreground">
            {formatCost(row.values[entry.key] ?? 0)}
          </span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 border-t pt-1">
        <span className="text-foreground-light">{isCumulative ? 'Total so far' : 'Total'}</span>
        <span className="font-mono text-foreground">{formatCost(row.total)}</span>
      </div>
    </div>
  )
}

export const DailyCostChart = ({
  slug,
  request,
  hint,
  summary,
  isCumulative,
  onChangeCumulative,
}: DailyCostChartProps) => {
  const headingId = useId()
  const cumulativeId = useId()
  const costsQuery = useQuery({
    ...usageCostsQueryOptions({
      slug,
      request: { ...request, group_by: 'meter', series_limit: SERIES_LIMIT },
      hint,
    }),
    placeholderData: keepPreviousData,
  })

  const subtitle = summary.cycle.is_current
    ? 'Quota-based meters only add cost once the included amount is used up. Today is partial.'
    : 'Quota-based meters only add cost once the included amount is used up.'

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-md border bg-surface-100 p-4 md:p-6"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base text-foreground">
            {isCumulative ? 'Cumulative estimated cost by meter' : 'Daily estimated cost by meter'}
          </h2>
          <p className="text-sm text-foreground-light">{subtitle}</p>
        </div>
        <Label
          htmlFor={cumulativeId}
          className="flex w-fit shrink-0 cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs text-foreground-light hover:text-foreground"
        >
          <Checkbox
            id={cumulativeId}
            checked={isCumulative}
            onCheckedChange={(checked) => onChangeCumulative(checked === true)}
          />
          Cumulative
        </Label>
      </div>

      {costsQuery.isPending && <ShimmeringLoader className="h-64" />}
      {costsQuery.isError && (
        <AlertError
          error={costsQuery.error}
          orgSlug={slug}
          subject="Failed to load daily costs"
          additionalActions={
            <Button
              variant="default"
              loading={costsQuery.isFetching}
              onClick={() => costsQuery.refetch()}
            >
              Retry
            </Button>
          }
        />
      )}
      {costsQuery.isSuccess && (
        <CostChartBody
          costs={costsQuery.data}
          isCumulative={isCumulative}
          credits={summary.totals?.credits ?? 0}
        />
      )}
    </section>
  )
}

interface CostChartBodyProps {
  costs: UsageCostSeries
  isCumulative: boolean
  credits: number
}

const CostChartBody = ({ costs, isCumulative, credits }: CostChartBodyProps) => {
  const series = getCostChartSeries(costs)
  const rows = getCostChartRows(costs, { isCumulative })
  const maxValue = Math.max(0, ...rows.map((row) => row.total))
  const ticks = getYAxisTicks(maxValue, { display_divisor: 1 })
  const dayTicks = getDayAxisTicks(
    rows.map((row) => row.t),
    X_AXIS_LABEL_COUNT
  )
  const isEmpty = series.length === 0

  return (
    <>
      <div className="relative">
        {isEmpty && (
          <p className="absolute inset-x-0 top-1/3 z-10 text-center text-sm text-foreground-light">
            No estimated costs in this cycle yet
          </p>
        )}
        <div
          role="img"
          aria-label={getCostChartAriaLabel(rows, series, { isCumulative })}
          className="h-64 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} barGap={0}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="t"
                ticks={dayTicks.ticks}
                tickFormatter={(value: string) => dayTicks.labels.get(value) ?? formatDay(value)}
                interval={0}
                tickLine={false}
                tickMargin={8}
                className="font-mono text-xs"
              />
              <YAxis
                domain={[0, ticks[ticks.length - 1]]}
                ticks={ticks}
                tickFormatter={formatAxisCost}
                axisLine={false}
                tickLine={false}
                width={64}
                className="font-mono text-xs"
              />
              <Tooltip
                cursor={{ className: 'fill-surface-300' }}
                content={<CostTooltip series={series} isCumulative={isCumulative} />}
              />
              {series.map((entry) => (
                <Bar
                  key={entry.key}
                  dataKey={(row: CostChartRow) => row.values[entry.key] ?? 0}
                  name={entry.label}
                  stackId="cost"
                  isAnimationActive={false}
                >
                  {rows.map((row) => (
                    <Cell
                      key={row.t}
                      fill={entry.color}
                      fillOpacity={row.isPartial ? PARTIAL_DAY_OPACITY : 1}
                    />
                  ))}
                </Bar>
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {series.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Legend">
          {series.map((entry) => (
            <li key={entry.key} className="flex items-center gap-1.5 text-xs text-foreground-light">
              <span
                className="h-2 w-2 shrink-0 rounded-sm"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              <span>{entry.subLabel ? `${entry.label} · ${entry.subLabel}` : entry.label}</span>
              <span className="text-foreground">{formatCost(entry.total)}</span>
            </li>
          ))}
        </ul>
      )}

      {credits !== 0 && (
        <p className="text-xs text-foreground-lighter">
          {`Costs are before credits. ${formatCost(Math.abs(credits))} in credits apply to the whole cycle, not to a day.`}
        </p>
      )}
    </>
  )
}
