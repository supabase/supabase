import { CATEGORICAL_COLORS, OTHER_COLOR } from '../UsageMeter/UsageMeterChart.utils'
import { formatCost, formatDay, getLineLabel } from './UsageSummary.utils'
import type {
  MeterCatalog,
  UsageCostSeries,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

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

/**
 * Largest first, "Other" last. Grouped by service, each service keeps the color the line items
 * table gives it.
 */
export function getCostChartSeries(
  costs: UsageCostSeries,
  serviceColors: Map<string, string>
): CostChartSeries[] {
  const series = costs.series.map((group, idx) => ({
    key: group.key,
    label: group.label,
    subLabel: group.sub_label,
    total: group.total,
    color:
      (costs.group_by === 'service' ? serviceColors.get(group.key) : undefined) ??
      CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length],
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

/** One row per day. The day the watermark falls in is partial. */
export function getCostChartRows(costs: UsageCostSeries): CostChartRow[] {
  const groups = costs.other ? [...costs.series, costs.other] : costs.series
  const days = groups[0]?.points.map((point) => point.t) ?? []
  const dataThrough = Date.parse(costs.data_through)
  return days.map((t, idx) => {
    const values = Object.fromEntries(
      groups.map((group) => [group.key, group.points[idx]?.cost ?? 0])
    )
    return {
      t,
      values,
      total: Object.values(values).reduce((total, value) => total + value, 0),
      isPartial: Date.parse(t) + DAY_MS > dataThrough,
    }
  })
}

export interface QuotaMarker {
  /** Day start, matching a chart row. */
  t: string
  labels: string[]
}

/** Days on which an included quota was used up, with the line items that used theirs up. */
export function getQuotaMarkers(lines: UsageSummaryLine[], catalog: MeterCatalog): QuotaMarker[] {
  const markers = new Map<string, string[]>()
  for (const line of lines) {
    const usedUpAt = line.quota?.used_up_at
    const meter = catalog[line.meter]
    if (!usedUpAt || !meter) continue
    const day = new Date(Math.floor(Date.parse(usedUpAt) / DAY_MS) * DAY_MS).toISOString()
    markers.set(day, [...(markers.get(day) ?? []), getLineLabel(line, meter)])
  }
  return [...markers.entries()]
    .map(([t, labels]) => ({ t, labels }))
    .sort((a, b) => a.t.localeCompare(b.t))
}

export const formatQuotaMarkers = (markers: QuotaMarker[]) =>
  markers.map((marker) => `${formatDay(marker.t)} ${marker.labels.join(', ')}`).join('; ')

/** A text summary of the chart for screen readers. */
export function getCostChartAriaLabel(
  rows: CostChartRow[],
  series: CostChartSeries[],
  markers: QuotaMarker[]
) {
  if (rows.length === 0) return 'Daily estimated cost: no days to show yet.'
  const total = rows.reduce((sum, row) => sum + row.total, 0)
  const peak = rows.reduce((max, row) => (row.total > max.total ? row : max), rows[0])
  const top = series[0]
  const parts = [
    `Daily estimated cost over ${rows.length} days: ${formatCost(total)} before credits.`,
    peak.total > 0 ? `Highest on ${formatDay(peak.t)} at ${formatCost(peak.total)}.` : '',
    top ? `Largest: ${top.label}, ${formatCost(top.total)}.` : '',
    markers.length > 0 ? `Included quota used up: ${formatQuotaMarkers(markers)}.` : '',
  ]
  return parts.filter(Boolean).join(' ')
}
