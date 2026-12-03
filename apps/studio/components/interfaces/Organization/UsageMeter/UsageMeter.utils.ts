import dayjs from 'dayjs'

import {
  getBreakdownLabel,
  getSkuLabel,
  hasVariants,
  isSummedMeter,
} from '@/data/usage-insights/meter-catalog.utils'
import type {
  MeterBreakdownDefinition,
  MeterCatalog,
  MeterCatalogEntry,
  UsageGroupBy,
  UsageInterval,
  UsageSeriesRequest,
} from '@/data/usage-insights/usage-insights.types'

export const HOUR_MS = 60 * 60 * 1000
export const DAY_MS = 24 * HOUR_MS

export const USAGE_GROUP_BYS = [
  'project',
  'sku',
  'breakdown',
  'resource',
] as const satisfies UsageGroupBy[]
/** The page shows one meter, so it never groups by meter. */
export type MeterPageGroupBy = (typeof USAGE_GROUP_BYS)[number]
export const USAGE_INTERVALS = ['hour', 'day'] as const

/** The API defaults to this range (ending at the watermark) when `from`/`to` are missing. */
export const DEFAULT_RANGE_DAYS = 30
export const PROJECT_TABLE_LIMIT = 20
export const CHART_SERIES_LIMIT = 8
/** Interval options that would draw more bars than this are disabled. */
export const MAX_CHART_BARS = 400
export const HOURLY_MAX_DAYS = 14

/** Query params of the meter page. Every filter lives in the URL. */
export interface UsageMeterParams {
  /** Plain SKU ids of the page's meter. */
  sku: string[]
  /** Breakdown keys. */
  bk: string[]
  /** Project refs. */
  project: string[]
  /** ISO timestamps (UTC). */
  from: string | null
  to: string | null
  interval: UsageInterval | null
  group: MeterPageGroupBy | null
  cum: boolean
}

export interface GroupByOption {
  value: MeterPageGroupBy
  label: string
}

export interface IntervalOption {
  value: UsageInterval
  label: string
  isAvailable: boolean
  unavailableReason?: string
}

export interface UsageMeterView {
  /** The page always shows one meter; its variants (SKUs) can be filtered. */
  meter: MeterCatalogEntry
  /** "Egress", or "Uncached egress" when narrowed to one variant. */
  title: string
  /** The one variant the meter is narrowed to, e.g. `uncached` from a line item's link. */
  narrowedSku: string | null
  /** Selected SKUs as `{meter}:{sku}`. Empty means every SKU. */
  skus: string[]
  /** The meter's breakdown, if it has one. */
  breakdown: { label: string; definition: MeterBreakdownDefinition } | null
  breakdownKeys: string[]
  projectRefs: string[]
  /** The range from the URL. `null` means the API default (the 30 days up to the watermark). */
  range: { from: string; to: string } | null
  groupBy: MeterPageGroupBy
  groupByOptions: GroupByOption[]
  interval: UsageInterval
  intervalOptions: IntervalOption[]
  canShowCumulative: boolean
  isCumulative: boolean
}

// ---------------------------------------------------------------------------
// Meters, SKUs and breakdowns
// ---------------------------------------------------------------------------

/** "Uncached egress": a meter narrowed to one of its variants. */
export function getVariantName(meter: MeterCatalogEntry, sku: string) {
  if (meter.skus.length < 2) return meter.display_name
  const skuLabel = getSkuLabel(meter, sku)
  // Some catalog SKU names already name the meter ("Uncached egress"), others don't ("gp3")
  if (skuLabel.toLowerCase().includes(meter.display_name.toLowerCase())) return skuLabel
  return `${meter.display_name} (${getMeterNameInSentence({ display_name: skuLabel })})`
}

/** `uncached` → `{meter}:{sku}`. Values that already name a meter are kept as they are. */
export function parseSkuParam(value: string, meterId: string) {
  return value.includes(':') ? value : `${meterId}:${value}`
}

/** Keeps deep links short: SKUs are written without their meter. */
export const toSkuParam = (key: string) => key.split(':')[1] ?? key

export const toSkuKey = (meter: string, sku: string) => `${meter}:${sku}`

export function getMeterBreakdown(meter: MeterCatalogEntry): UsageMeterView['breakdown'] {
  if (!meter.breakdown) return null
  return { label: getBreakdownLabel(meter) ?? meter.breakdown.name, definition: meter.breakdown }
}

// ---------------------------------------------------------------------------
// Grouping, interval and range
// ---------------------------------------------------------------------------

/** Only the groupings that apply to the meter, in display order. */
export function getGroupByOptions(meter: MeterCatalogEntry): GroupByOption[] {
  const options: GroupByOption[] = [{ value: 'project', label: 'Project' }]
  const breakdown = getMeterBreakdown(meter)
  if (breakdown) options.push({ value: 'breakdown', label: breakdown.label })
  if (hasVariants(meter)) options.push({ value: 'sku', label: 'Variant' })
  if (meter.resource_type === 'database') options.push({ value: 'resource', label: 'Database' })
  return options
}

/** By breakdown if the meter has one, else by SKU if it has several, else by project. */
export function getDefaultGroupBy(meter: MeterCatalogEntry): MeterPageGroupBy {
  if (meter.breakdown) return 'breakdown'
  if (meter.skus.length > 1) return 'sku'
  return 'project'
}

/** Hours covered by a range, or by the API's default range when there's none. */
export function getRangeHours(range: { from: string; to: string } | null) {
  if (!range) return DEFAULT_RANGE_DAYS * 24
  return Math.max(0, (Date.parse(range.to) - Date.parse(range.from)) / HOUR_MS)
}

export function getIntervalOptions(rangeHours: number): IntervalOption[] {
  const hourlyBars = Math.ceil(rangeHours)
  const dailyBars = Math.ceil(rangeHours / 24)
  const isHourlyAvailable = rangeHours <= HOURLY_MAX_DAYS * 24 && hourlyBars <= MAX_CHART_BARS

  return [
    {
      value: 'hour',
      label: 'Hourly',
      isAvailable: isHourlyAvailable,
      unavailableReason: isHourlyAvailable
        ? undefined
        : `Hourly is available for ranges of ${HOURLY_MAX_DAYS} days or less`,
    },
    {
      value: 'day',
      label: 'Daily',
      isAvailable: dailyBars <= MAX_CHART_BARS,
      unavailableReason:
        dailyBars <= MAX_CHART_BARS
          ? undefined
          : `Daily is available for ranges of ${MAX_CHART_BARS} days or less`,
    },
  ]
}

function resolveGroupBy(
  options: GroupByOption[],
  requested: MeterPageGroupBy | null,
  meter: MeterCatalogEntry
): MeterPageGroupBy {
  const isAvailable = (value: MeterPageGroupBy) => options.some((option) => option.value === value)
  if (requested && isAvailable(requested)) return requested
  const fallback = getDefaultGroupBy(meter)
  return isAvailable(fallback) ? fallback : 'project'
}

function getRange(params: Pick<UsageMeterParams, 'from' | 'to'>) {
  if (!params.from || !params.to) return null
  const from = Date.parse(params.from)
  const to = Date.parse(params.to)
  if (Number.isNaN(from) || Number.isNaN(to) || from >= to) return null
  return { from: new Date(from).toISOString(), to: new Date(to).toISOString() }
}

// ---------------------------------------------------------------------------
// View
// ---------------------------------------------------------------------------

/**
 * Resolves the URL params against the catalog. Unknown or incompatible values are dropped and
 * missing ones fall back to their defaults, so any deep link renders. `null` for unknown meters.
 */
export function resolveUsageMeterView(
  catalog: MeterCatalog,
  meterId: string,
  params: UsageMeterParams
): UsageMeterView | null {
  const meter = catalog[meterId]
  if (!meter) return null

  const skus = [...new Set(params.sku.map((value) => parseSkuParam(value, meter.meter)))].filter(
    (key) => {
      const [skuMeter, sku] = key.split(':')
      return skuMeter === meter.meter && meter.skus.some((candidate) => candidate.sku === sku)
    }
  )

  const breakdown = getMeterBreakdown(meter)
  const breakdownKeys = breakdown
    ? [...new Set(params.bk)].filter((key) => breakdown.definition.keys.includes(key))
    : []

  const groupByOptions = getGroupByOptions(meter)
  const groupBy = resolveGroupBy(groupByOptions, params.group, meter)

  const range = getRange(params)
  const intervalOptions = getIntervalOptions(getRangeHours(range))
  const isIntervalAvailable = intervalOptions.some(
    (option) => option.value === params.interval && option.isAvailable
  )
  const interval = isIntervalAvailable && params.interval ? params.interval : 'day'

  const canShowCumulative = isSummedMeter(meter)
  const [narrowedKey] = skus
  const narrowedSku = skus.length === 1 && hasVariants(meter) ? narrowedKey.split(':')[1] : null

  return {
    meter,
    title: narrowedSku ? getVariantName(meter, narrowedSku) : meter.display_name,
    narrowedSku,
    skus,
    breakdown,
    breakdownKeys,
    projectRefs: [...new Set(params.project)],
    range,
    groupBy,
    groupByOptions,
    interval,
    intervalOptions,
    canShowCumulative,
    isCumulative: canShowCumulative && params.cum,
  }
}

export function getUsageSeriesRequest(view: UsageMeterView): UsageSeriesRequest {
  return {
    meters: [view.meter.meter],
    skus: view.skus,
    breakdown_keys: view.breakdownKeys,
    project_ids: view.projectRefs,
    from: view.range?.from,
    to: view.range?.to,
    interval: view.interval,
    group_by: view.groupBy,
    // Projects can number in the millions: the table lists the top 20, every other grouping lists all
    limit: view.groupBy === 'project' ? PROJECT_TABLE_LIMIT : undefined,
    series_limit: CHART_SERIES_LIMIT,
  }
}

export const getGroupByLabel = (view: Pick<UsageMeterView, 'groupBy' | 'groupByOptions'>) =>
  view.groupByOptions.find((option) => option.value === view.groupBy)?.label ?? 'Project'

/** "Daily usage by source", "Cumulative usage by project". */
export function getChartTitle(
  view: Pick<UsageMeterView, 'groupBy' | 'groupByOptions' | 'interval' | 'isCumulative'>
) {
  const group = getGroupByLabel(view).toLowerCase()
  if (view.isCumulative) return `Cumulative usage by ${group}`
  return `${view.interval === 'day' ? 'Daily' : 'Hourly'} usage by ${group}`
}

/** Which filter a table row adds when clicked, if any. */
export function getRowFilterParam(groupBy: UsageGroupBy): 'project' | 'sku' | 'bk' | null {
  if (groupBy === 'project') return 'project'
  if (groupBy === 'sku') return 'sku'
  if (groupBy === 'breakdown') return 'bk'
  return null
}

// ---------------------------------------------------------------------------
// Time range presets
// ---------------------------------------------------------------------------

export const TIME_RANGE_PRESETS = [
  { value: '24h', label: 'Last 24 hours', hours: 24 },
  { value: '7d', label: 'Last 7 days', hours: 7 * 24 },
  { value: '30d', label: 'Last 30 days', hours: 30 * 24 },
  { value: '90d', label: 'Last 90 days', hours: 90 * 24 },
] as const

export type TimeRangePreset = (typeof TIME_RANGE_PRESETS)[number]['value']

/** A preset range, ending at the watermark. */
export function getPresetRange(preset: TimeRangePreset, dataThrough: string) {
  const hours = TIME_RANGE_PRESETS.find((entry) => entry.value === preset)?.hours ?? 30 * 24
  const to = Date.parse(dataThrough)
  return { from: new Date(to - hours * HOUR_MS).toISOString(), to: new Date(to).toISOString() }
}

/** The preset matching a range, if any. */
export function getMatchingPreset(range: { from: string; to: string }, dataThrough: string) {
  return TIME_RANGE_PRESETS.find((entry) => {
    const preset = getPresetRange(entry.value, dataThrough)
    return preset.from === range.from && preset.to === range.to
  })?.value
}

/** Whole UTC days from the start of `fromDay` to the end of `toDay`, clamped to the watermark. */
export function getCustomRange(fromDay: Date, toDay: Date, dataThrough: string) {
  const from = Date.UTC(fromDay.getFullYear(), fromDay.getMonth(), fromDay.getDate())
  const toDayEnd = Date.UTC(toDay.getFullYear(), toDay.getMonth(), toDay.getDate()) + DAY_MS
  const to = Math.min(toDayEnd, Date.parse(dataThrough))
  return {
    from: new Date(from).toISOString(),
    to: new Date(Math.max(to, from + HOUR_MS)).toISOString(),
  }
}

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

/** `16 Nov, 00:00 – 1 Dec, 13:00 UTC`. */
export const formatRange = ({ from, to }: { from: string; to: string }) =>
  `${dayjs.utc(from).format('D MMM, HH:mm')} – ${dayjs.utc(to).format('D MMM, HH:mm')} UTC`

/** `16 Nov – 1 Dec`: the days a range covers. `to` is exclusive. */
export const formatDayRange = ({ from, to }: { from: string; to: string }) =>
  `${dayjs.utc(from).format('D MMM')} – ${dayjs.utc(Date.parse(to) - 1).format('D MMM')}`

/** `1 Dec, 13:00 UTC`. */
export const formatTimestamp = (time: string) => `${dayjs.utc(time).format('D MMM, HH:mm')} UTC`

export const formatBucketDate = (time: string, interval: UsageInterval) =>
  interval === 'day' ? dayjs.utc(time).format('D MMM') : dayjs.utc(time).format('D MMM, HH:mm')

/**
 * Sparse x-axis ticks for daily bars: about `maxLabels` evenly spaced days, plus the last day.
 * Days read "18", with the month on the first tick and where the month changes ("1 Dec").
 */
export function getDayAxisTicks(times: string[], maxLabels: number) {
  const step = Math.max(1, Math.ceil(times.length / maxLabels))
  const indexes = times.map((_, idx) => idx).filter((idx) => idx % step === 0)
  const lastIdx = times.length - 1
  const lastTickIdx = indexes.at(-1)
  if (lastTickIdx !== undefined && lastIdx - lastTickIdx >= Math.ceil(step / 2)) {
    indexes.push(lastIdx)
  }

  const labels = new Map<string, string>()
  indexes.forEach((idx, position) => {
    const day = dayjs.utc(times[idx])
    const previous = position > 0 ? dayjs.utc(times[indexes[position - 1]]) : null
    const isNewMonth = previous === null || previous.month() !== day.month()
    labels.set(times[idx], day.format(isNewMonth ? 'D MMM' : 'D'))
  })
  return { ticks: indexes.map((idx) => times[idx]), labels }
}

/**
 * Formats a quantity in the meter's base unit using the catalog's `display_unit` and
 * `display_divisor`, e.g. `412.6 GB`, `148,200 users`. `compact` abbreviates large numbers
 * (`1.2M invocations`) for axis labels.
 */
export function formatUsageValue(
  value: number,
  meter: Pick<MeterCatalogEntry, 'display_unit' | 'display_divisor'>,
  { compact = false }: { compact?: boolean } = {}
) {
  const display = value / meter.display_divisor
  const abs = Math.abs(display)
  // Fractions of a display unit (0.0057 GB of database growth a day) keep two significant digits
  if (abs > 0 && abs < 1) {
    const number = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 2 }).format(display)
    return `${number} ${meter.display_unit}`
  }
  const isLarge = abs >= 1_000
  const number = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: (compact && isLarge) || (!isLarge && abs !== 0) ? 1 : 0,
    notation: compact && isLarge ? 'compact' : 'standard',
  }).format(display)
  return `${number} ${meter.display_unit}`
}

/** `0.25` → `25.0%`. */
export const formatShare = (share: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(share)

/**
 * The meter's name inside a sentence ("Loading egress usage..."). Names with a capitalized word
 * past the first ("Edge Function invocations") keep their casing.
 */
export function getMeterNameInSentence(meter: Pick<MeterCatalogEntry, 'display_name'>) {
  const [first, ...rest] = meter.display_name.split(' ')
  const hasProperNoun = rest.some((word) => /^[A-Z]/.test(word)) || /^[A-Z]{2,}/.test(first)
  if (hasProperNoun) return meter.display_name
  return [first.toLowerCase(), ...rest].join(' ')
}

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------

export interface TableSort {
  column: 'usage' | 'name'
  direction: 'asc' | 'desc'
}

export function sortTableRows<T extends { label: string; value: number }>(
  rows: T[],
  sort: TableSort
) {
  const direction = sort.direction === 'asc' ? 1 : -1
  return rows
    .slice()
    .sort((a, b) =>
      sort.column === 'name'
        ? direction * a.label.localeCompare(b.label)
        : direction * (a.value - b.value)
    )
}
