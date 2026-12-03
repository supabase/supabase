import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useId } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Button, ToggleGroup, ToggleGroupItem } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { getDayAxisTicks } from '../UsageMeter/UsageMeter.utils'
import { getYAxisTicks } from '../UsageMeter/UsageMeterChart.utils'
import {
  getCostChartAriaLabel,
  getCostChartRows,
  getCostChartSeries,
  getQuotaMarkers,
  type CostChartRow,
  type CostChartSeries,
  type QuotaMarker,
} from './DailyCostChart.utils'
import {
  COST_GROUP_BY_LABELS,
  COST_GROUP_BYS,
  formatCost,
  formatDay,
  getServiceGroups,
} from './UsageSummary.utils'
import { AlertError } from '@/components/ui/AlertError'
import { usageCostsQueryOptions } from '@/data/usage-insights/usage-costs-query'
import type {
  MeterCatalog,
  UsageCostGroupBy,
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
  catalog: MeterCatalog
  groupBy: UsageCostGroupBy
  onChangeGroupBy: (groupBy: UsageCostGroupBy) => void
}

const PARTIAL_DAY_OPACITY = 0.4
const X_AXIS_LABEL_COUNT = 8
const SERIES_LIMIT = 8

const isGroupBy = (value: string): value is UsageCostGroupBy =>
  COST_GROUP_BYS.some((groupBy) => groupBy === value)

const formatAxisCost = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: value >= 1_000 ? 'compact' : 'standard',
    maximumFractionDigits: value < 10 && value > 0 ? 2 : 0,
  }).format(value)

interface CostTooltipProps {
  series: CostChartSeries[]
  active?: boolean
  payload?: Array<{ payload?: CostChartRow }>
}

const CostTooltip = ({ series, active, payload }: CostTooltipProps) => {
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
        <span className="text-foreground-light">Total</span>
        <span className="font-mono text-foreground">{formatCost(row.total)}</span>
      </div>
    </div>
  )
}

/** A small diamond under the bar of each day a quota was used up. */
const QuotaDiamond = ({ cx, cy }: { cx?: number; cy?: number }) => {
  if (cx === undefined || cy === undefined) return <g />
  const y = cy + 10
  return (
    <path
      d={`M ${cx} ${y - 4} L ${cx + 4} ${y} L ${cx} ${y + 4} L ${cx - 4} ${y} Z`}
      className="fill-destructive"
    />
  )
}

export const DailyCostChart = ({
  slug,
  request,
  hint,
  summary,
  catalog,
  groupBy,
  onChangeGroupBy,
}: DailyCostChartProps) => {
  const headingId = useId()
  const costsQuery = useQuery({
    ...usageCostsQueryOptions({
      slug,
      request: { ...request, group_by: groupBy, series_limit: SERIES_LIMIT },
      hint,
    }),
    placeholderData: keepPreviousData,
  })

  const serviceColors = new Map(
    getServiceGroups(summary.lines, [], catalog).map((group) => [group.key, group.color])
  )
  const markers = getQuotaMarkers(summary.lines, catalog)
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
            Daily estimated cost
          </h2>
          <p className="text-sm text-foreground-light">{subtitle}</p>
        </div>
        <ToggleGroup
          type="single"
          size="sm"
          value={groupBy}
          aria-label="Group by"
          onValueChange={(value) => isGroupBy(value) && onChangeGroupBy(value)}
        >
          {COST_GROUP_BYS.map((option) => (
            <ToggleGroupItem key={option} value={option} className="px-2 text-xs">
              {COST_GROUP_BY_LABELS[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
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
          serviceColors={serviceColors}
          markers={markers}
          credits={summary.totals?.credits ?? 0}
        />
      )}
    </section>
  )
}

interface CostChartBodyProps {
  costs: UsageCostSeries
  serviceColors: Map<string, string>
  markers: QuotaMarker[]
  credits: number
}

const CostChartBody = ({ costs, serviceColors, markers, credits }: CostChartBodyProps) => {
  const series = getCostChartSeries(costs, serviceColors)
  const rows = getCostChartRows(costs)
  const maxValue = Math.max(0, ...rows.map((row) => row.total))
  const ticks = getYAxisTicks(maxValue, { display_divisor: 1 })
  const dayTicks = getDayAxisTicks(
    rows.map((row) => row.t),
    X_AXIS_LABEL_COUNT
  )
  const visibleMarkers = markers.filter((marker) => rows.some((row) => row.t === marker.t))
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
          aria-label={getCostChartAriaLabel(rows, series, visibleMarkers)}
          className="h-64 w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 0, bottom: 12, left: 0 }} barGap={0}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="t"
                ticks={dayTicks.ticks}
                tickFormatter={(value: string) => dayTicks.labels.get(value) ?? formatDay(value)}
                interval={0}
                tickLine={false}
                tickMargin={14}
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
                content={<CostTooltip series={series} />}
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
              {visibleMarkers.map((marker) => (
                <ReferenceDot
                  key={marker.t}
                  x={marker.t}
                  y={0}
                  ifOverflow="visible"
                  shape={<QuotaDiamond />}
                />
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

      {visibleMarkers.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t pt-4 text-xs text-foreground-light">
          <p className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="shrink-0">
              <path d="M 5 1 L 9 5 L 5 9 L 1 5 Z" className="fill-destructive" />
            </svg>
            Included quota used up:
          </p>
          <ul className="contents">
            {visibleMarkers.map((marker) => (
              <li key={marker.t}>
                <span className="text-foreground">{formatDay(marker.t)}</span>{' '}
                <span>{marker.labels.join(', ')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
