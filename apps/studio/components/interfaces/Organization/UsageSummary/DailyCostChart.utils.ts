import { CATEGORICAL_COLORS, OTHER_COLOR } from '../UsageMeter/UsageMeterChart.utils'
import { formatCost, formatDay } from './UsageSummary.utils'
import type { UsageCostSeries } from '@/data/usage-insights/usage-insights.types'

const DAY_MS = 24 * 60 * 60 * 1000

export interface CostChartSeries {
  key: string
  label: string
  subLabel: string
  color: string
  total: number
}

export interface CostChartRow {
  t: string
  values: Record<string, number>
  total: number
  isPartial: boolean
}

/** Largest first, "Other" last. */
export function getCostChartSeries(costs: UsageCostSeries): CostChartSeries[] {
  const series = costs.series.map((group, idx) => ({
    key: group.key,
    label: group.label,
    subLabel: group.sub_label,
    total: group.total,
    color: CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length],
  }))
  if (!costs.other) return series
  return [
    ...series,
    {
      key: costs.other.key,
      label: costs.other.count > 0 ? `Other (${costs.other.count})` : 'Other',
      subLabel: '',
      total: costs.other.total,
      color: OTHER_COLOR,
    },
  ]
}

/**
 * One row per day: the cost added that day, or the running total so far when cumulative. The
 * day the watermark falls in is partial.
 */
export function getCostChartRows(
  costs: UsageCostSeries,
  { isCumulative }: { isCumulative: boolean }
): CostChartRow[] {
  const groups = costs.other ? [...costs.series, costs.other] : costs.series
  const days = groups[0]?.points.map((point) => point.t) ?? []
  const dataThrough = Date.parse(costs.data_through)
  const running: Record<string, number> = {}

  return days.map((t, idx) => {
    const values = Object.fromEntries(
      groups.map((group) => {
        const cost = group.points[idx]?.cost ?? 0
        running[group.key] = (running[group.key] ?? 0) + cost
        return [group.key, isCumulative ? running[group.key] : cost]
      })
    )
    return {
      t,
      values,
      total: Object.values(values).reduce((total, value) => total + value, 0),
      isPartial: Date.parse(t) + DAY_MS > dataThrough,
    }
  })
}

/** A text summary of the chart for screen readers. */
export function getCostChartAriaLabel(
  rows: CostChartRow[],
  series: CostChartSeries[],
  { isCumulative }: { isCumulative: boolean }
) {
  if (rows.length === 0) return 'Estimated cost: no days to show yet.'
  const total = series.reduce((sum, entry) => sum + entry.total, 0)
  const top = series[0]
  const peak = rows.reduce((max, row) => (row.total > max.total ? row : max), rows[0])
  const parts = [
    `${isCumulative ? 'Cumulative' : 'Daily'} estimated cost over ${rows.length} days: ${formatCost(total)} before credits.`,
    !isCumulative && peak.total > 0
      ? `Highest on ${formatDay(peak.t)} at ${formatCost(peak.total)}.`
      : '',
    top ? `Largest: ${top.label}, ${formatCost(top.total)}.` : '',
  ]
  return parts.filter(Boolean).join(' ')
}
