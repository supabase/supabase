import dayjs from 'dayjs'

import {
  formatBucketDate,
  formatRange,
  formatShare,
  formatTimestamp,
  formatUsageValue,
  getGroupByLabel,
  DAY_MS,
  HOUR_MS,
  type UsageMeterView,
} from './UsageMeter.utils'
import {
  countsRunningDatabases,
  getBucketAggregation,
  humanize,
  isLevelMeter,
} from '@/data/usage-insights/meter-catalog.utils'
import type {
  MeterCatalogEntry,
  UsageInterval,
  UsageSeries,
  UsageSeriesGroup,
  UsageShareBasis,
} from '@/data/usage-insights/usage-insights.types'

export const OTHER_COLOR = 'var(--chart-muted)'
export const CATEGORICAL_COLORS = Array.from({ length: 8 }, (_, idx) => `var(--chart-${idx + 1})`)
/** Sizes read as an ordered scale: one hue, from light (smallest) to full (largest). */
const ORDINAL_BASE_COLOR = 'var(--chart-1)'
const ORDINAL_MIN_STRENGTH = 30

export interface ChartSeries {
  /** Stable, recharts-safe key. */
  dataKey: string
  /** The group's key in the API response. */
  key: string
  label: string
  subLabel: string
  color: string
}

export interface ChartRow {
  t: string
  isPartial: boolean
  total: number
  values: Record<string, number>
}

// ---------------------------------------------------------------------------
// Series
// ---------------------------------------------------------------------------

function getSkuPosition(group: UsageSeriesGroup, meter: MeterCatalogEntry) {
  const [, sku] = group.key.split(':')
  const skuIdx = meter.skus.findIndex((entry) => entry.sku === sku)
  return { skuIdx, skuCount: meter.skus.length }
}

const getOrdinalColor = (skuIdx: number, skuCount: number) => {
  const position = skuCount > 1 ? Math.max(0, skuIdx) / (skuCount - 1) : 1
  const strength = Math.round(ORDINAL_MIN_STRENGTH + (100 - ORDINAL_MIN_STRENGTH) * position)
  return `color-mix(in srgb, ${ORDINAL_BASE_COLOR} ${strength}%, transparent)`
}

/** Variants of meters whose SKUs form an ordered scale (e.g. instance sizes). */
export const isOrdinalGrouping = (view: Pick<UsageMeterView, 'groupBy' | 'meter'>) =>
  view.groupBy === 'sku' && view.meter.skus_ordinal === true

/**
 * The chart's series, bottom of the stack first: largest first (as the API orders them), or by
 * size for ordinal SKUs, then "Other". The order is the same in every bucket.
 */
export function getChartSeries(
  series: Pick<UsageSeries, 'series' | 'other'>,
  view: Pick<UsageMeterView, 'groupBy' | 'meter'>
): ChartSeries[] {
  const isOrdinal = isOrdinalGrouping(view)
  const groups = isOrdinal
    ? series.series
        .slice()
        .sort((a, b) => getSkuPosition(a, view.meter).skuIdx - getSkuPosition(b, view.meter).skuIdx)
    : series.series

  const chartSeries = groups.map((group, idx): ChartSeries => {
    const { skuIdx, skuCount } = getSkuPosition(group, view.meter)
    return {
      dataKey: `s${idx}`,
      key: group.key,
      label: group.label,
      subLabel: group.sub_label,
      color: isOrdinal
        ? getOrdinalColor(skuIdx, skuCount)
        : CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length],
    }
  })

  if (series.other) {
    chartSeries.push({
      dataKey: 'other',
      key: series.other.key,
      label:
        series.other.count === null
          ? 'Other'
          : `Other (${series.other.count.toLocaleString('en-US')})`,
      subLabel: '',
      color: OTHER_COLOR,
    })
  }
  return chartSeries
}

/** A table row's swatch: its chart color, or "Other" when the chart rolled it up. */
export const getSwatchColor = (chartSeries: ChartSeries[], key: string) =>
  chartSeries.find((entry) => entry.key === key)?.color ?? OTHER_COLOR

const getIntervalMs = (interval: UsageInterval) => (interval === 'day' ? DAY_MS : HOUR_MS)

/** A bucket that ends after the watermark only has part of its data. */
export const isPartialBucket = (t: string, interval: UsageInterval, dataThrough: string) =>
  Date.parse(t) + getIntervalMs(interval) > Date.parse(dataThrough)

/**
 * The note under the chart, e.g. "Today (1 Dec) is partial. Egress source is this meter's only
 * breakdown."
 */
export function getChartFootnote(
  view: Pick<UsageMeterView, 'meter' | 'breakdown' | 'skus' | 'narrowedSku'>,
  series: Pick<UsageSeries, 'interval'>,
  rows: Pick<ChartRow, 't' | 'isPartial'>[],
  now: Date = new Date()
) {
  const sentences: string[] = []
  const last = rows.at(-1)
  if (last?.isPartial && series.interval === 'hour') {
    sentences.push(`The last hour (${formatBucketDate(last.t, 'hour')}) is partial.`)
  }
  if (last?.isPartial && series.interval === 'day') {
    const isToday = dayjs.utc(last.t).isSame(dayjs.utc(now), 'day')
    sentences.push(
      `${isToday ? 'Today' : 'The last day'} (${formatBucketDate(last.t, 'day')}) is partial.`
    )
  }
  if (view.meter.kind === 'gauge_max' && series.interval === 'day' && rows.length > 0) {
    sentences.push(
      "Each group shows its own daily peak, so stacked bars can add up to more than the organization's peak."
    )
  }

  if (view.breakdown) {
    const name = humanize(view.breakdown.definition.name)
    sentences.push(
      `${name.charAt(0).toUpperCase()}${name.slice(1)} is this meter's only breakdown.`
    )
  }

  // A narrowed view already says which variant it shows in its title
  const skuCount = view.meter.skus.length
  if (!view.narrowedSku && view.skus.length > 0 && view.skus.length < skuCount) {
    sentences.push(
      `Showing ${view.skus.length} of ${skuCount} variants. Change this in the Variant filter.`
    )
  }
  return sentences.join(' ')
}

/** One row per bucket. Cumulative rows hold running totals (summed meters only). */
export function getChartRows(
  series: UsageSeries,
  chartSeries: ChartSeries[],
  { isCumulative }: { isCumulative: boolean }
): ChartRow[] {
  const pointsByKey = new Map(
    [...series.series, ...(series.other ? [series.other] : [])].map((group) => [
      group.key,
      group.points,
    ])
  )
  const running: Record<string, number> = {}
  let runningTotal = 0

  return series.total.map((point, idx) => {
    const values: Record<string, number> = {}
    for (const entry of chartSeries) {
      const value = pointsByKey.get(entry.key)?.[idx]?.value ?? 0
      running[entry.dataKey] = (running[entry.dataKey] ?? 0) + value
      values[entry.dataKey] = isCumulative ? running[entry.dataKey] : value
    }
    runningTotal += point.value
    return {
      t: point.t,
      isPartial: isPartialBucket(point.t, series.interval, series.data_through),
      total: isCumulative ? runningTotal : point.value,
      values,
    }
  })
}

/** Whether the range has no usage at all (as opposed to data that hasn't arrived yet). */
export const isRealZero = (series: Pick<UsageSeries, 'total'>) =>
  series.total.length > 0 && series.total.every((point) => point.value === 0)

// ---------------------------------------------------------------------------
// Axis
// ---------------------------------------------------------------------------

const NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]

/** Five evenly spaced y-axis values from 0, on round numbers of the meter's display unit. */
export function getYAxisTicks(maxValue: number, meter: Pick<MeterCatalogEntry, 'display_divisor'>) {
  const displayMax = maxValue / meter.display_divisor
  const rawStep = displayMax > 0 ? displayMax / 4 : 1
  const magnitude = 10 ** Math.floor(Math.log10(rawStep))
  const step = (NICE_STEPS.find((nice) => rawStep / magnitude <= nice) ?? 10) * magnitude
  return Array.from({ length: 5 }, (_, idx) => idx * step * meter.display_divisor)
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

export interface SummaryStat {
  /** With the date the value is from, e.g. "Peak day · 28 Nov". */
  label: string
  value: string
  /** Shown next to the value in lighter text, e.g. a share: "REST API 47%". */
  valueNote?: string
}

export function getShareBasisDescription(basis: UsageShareBasis) {
  if (basis === 'peak_hour') return "Share of the value at the organization's peak hour"
  if (basis === 'latest') return 'Share of the latest value in the range'
  return 'Share of the total in the range'
}

/** Four stats chosen by the meter's kind (five for compute meters, which count running databases). */
export function getSummaryStats(series: UsageSeries, view: UsageMeterView): SummaryStat[] {
  const { meter } = view
  const { summary } = series
  const format = (value: number) => formatUsageValue(value, meter)
  const groupLabel = getGroupByLabel(view).toLowerCase()
  const largest = series.table[0]
  // The largest variant isn't shown: variants are selected in the filters and listed in the table
  const largestStats = (label: string): SummaryStat[] =>
    view.groupBy === 'sku'
      ? []
      : [
          {
            label,
            value: largest?.label ?? 'None',
            valueNote: largest ? formatShare(largest.share) : undefined,
          },
        ]
  // A daily bucket's start time would read as when the value happened
  const formatPoint = (t: string) =>
    series.interval === 'day' ? formatBucketDate(t, 'day') : formatTimestamp(t)
  const withDate = (label: string, date: string | undefined) =>
    date ? `${label} · ${date}` : label
  const latestValue = summary.latest ? format(summary.latest.value) : format(0)
  const latestTime = summary.latest ? formatPoint(summary.latest.t) : undefined
  const peakValue = summary.peak ? format(summary.peak.value) : format(0)

  if (meter.kind === 'gauge_max') {
    return [
      {
        label: withDate('Peak in range', summary.peak ? formatPoint(summary.peak.t) : undefined),
        value: peakValue,
      },
      { label: 'Average daily peak', value: format(summary.average) },
      { label: withDate('Latest', latestTime), value: latestValue },
      ...largestStats(`Largest ${groupLabel} at the peak`),
    ]
  }

  if (meter.kind === 'gauge_last') {
    return [
      { label: 'Latest value', value: latestValue },
      {
        label: withDate(
          'Highest value in range',
          summary.peak ? formatBucketDate(summary.peak.t, 'day') : undefined
        ),
        value: peakValue,
      },
      ...largestStats(`Largest ${groupLabel} by latest value`),
      { label: 'Last updated', value: formatTimestamp(series.data_through) },
    ]
  }

  if (isLevelMeter(meter)) {
    return [
      { label: withDate('Current level', latestTime), value: latestValue },
      { label: 'Average level', value: format(summary.average) },
      {
        label: withDate('Peak level', summary.peak ? formatPoint(summary.peak.t) : undefined),
        value: peakValue,
      },
      ...largestStats(`Largest ${groupLabel}`),
    ]
  }

  const bucketName = series.interval === 'day' ? 'day' : 'hour'
  const runningDatabases =
    countsRunningDatabases(meter) && summary.hours_in_range > 0
      ? summary.total / summary.hours_in_range
      : undefined

  return [
    { label: 'Total in range', value: format(summary.total) },
    ...(runningDatabases !== undefined
      ? [
          {
            label: 'Average running databases',
            value: runningDatabases.toLocaleString('en-US', { maximumFractionDigits: 1 }),
          },
        ]
      : []),
    {
      label: `${series.interval === 'day' ? 'Daily' : 'Hourly'} average`,
      value: format(summary.average),
    },
    {
      label: withDate(
        `Peak ${bucketName}`,
        summary.peak ? formatBucketDate(summary.peak.t, series.interval) : undefined
      ),
      value: peakValue,
    },
    ...largestStats(`Largest ${groupLabel}`),
  ]
}

function median(values: number[]) {
  if (values.length === 0) return 0
  const sorted = values.slice().sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle]
}

/** Screen reader summary of the chart: range, typical value, peak and its date. */
export function getChartAriaLabel(series: UsageSeries, meter: MeterCatalogEntry) {
  const bucketName = series.interval === 'day' ? 'day' : 'hour'
  const values = series.total.map((point) => point.value)
  const peakIdx = values.indexOf(Math.max(...values))
  const peak = series.total[peakIdx]
  const aggregation = getBucketAggregation(meter)
  const parts = [
    `${meter.display_name} per ${bucketName}, ${formatRange(series)}`,
    `Typical ${bucketName}: ${formatUsageValue(median(values), meter)}`,
  ]
  if (peak) {
    const peakLabel = aggregation === 'sum' ? 'Peak' : 'Highest'
    parts.push(
      `${peakLabel}: ${formatUsageValue(peak.value, meter)} on ${formatBucketDate(peak.t, series.interval)}`
    )
  }
  return `${parts.join('. ')}.`
}
