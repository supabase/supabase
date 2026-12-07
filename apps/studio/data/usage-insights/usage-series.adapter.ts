// Builds the meter page's `UsageSeries` from `GET /v2/organizations/{slug}/usage/meters/{meter}`
// and, when grouped by project, `.../meters/{meter}/projects`. Pure, so it's easy to test.

import type { components } from 'api-types'

import {
  getBreakdownKeyLabel,
  getBreakdownLabel,
  getBucketAggregation,
  getShareBasis,
  getSkuLabel,
  isLevelMeter,
} from './meter-catalog.utils'
import type {
  MeterCatalogEntry,
  UsageInterval,
  UsageMeterSeriesRequest,
  UsageSeries,
  UsageSeriesGroup,
  UsageSeriesPoint,
  UsageSeriesSummary,
  UsageShareBasis,
  UsageTableRow,
} from './usage-insights.types'

export type UsageMeterResponse = components['schemas']['V2GetUsageMeterResponse_Output']
export type UsageMeterProjectsResponse =
  components['schemas']['V2ListUsageMeterProjectsResponse_Output']

const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

export const DEFAULT_RANGE_DAYS = 30
export const DEFAULT_SERIES_LIMIT = 8
export const DEFAULT_PROJECT_LIMIT = 20

type BreakdownValues = Record<string, number>

/** A bucket as the API reports it, before the meter's display rules apply. */
interface RawBucket {
  value: number
  breakdown: BreakdownValues
  variants: Map<string, { value: number; breakdown: BreakdownValues }>
}

interface TimeBucket {
  start: number
  /** Hours of the window the bucket covers. Partial buckets at either end cover fewer. */
  hours: number
}

export const getApiInterval = (interval: UsageInterval): 'daily' | 'hourly' =>
  interval === 'day' ? 'daily' : 'hourly'

const getStep = (interval: UsageInterval) => (interval === 'day' ? DAY_MS : HOUR_MS)

/** The window a request asks for. The API clamps its end to the latest loaded hour. */
export function resolveWindow(request: Pick<UsageMeterSeriesRequest, 'from' | 'to'>, now: number) {
  const to = request.to ? Date.parse(request.to) : now
  const end = Math.ceil(to / HOUR_MS) * HOUR_MS
  const start = request.from
    ? Math.floor(Date.parse(request.from) / HOUR_MS) * HOUR_MS
    : end - DEFAULT_RANGE_DAYS * DAY_MS
  return {
    period_start: new Date(Math.min(start, end)).toISOString(),
    period_end: new Date(end).toISOString(),
  }
}

/** UTC-aligned buckets covering `[from, to)`, including those without usage. */
export function getTimeBuckets(from: number, to: number, interval: UsageInterval): TimeBucket[] {
  const step = getStep(interval)
  const buckets: TimeBucket[] = []
  for (let start = Math.floor(from / step) * step; start < to; start += step) {
    const hours = (Math.min(start + step, to) - Math.max(start, from)) / HOUR_MS
    buckets.push({ start, hours })
  }
  return buckets
}

const sumKeys = (breakdown: BreakdownValues, keys: string[]) =>
  keys.reduce((total, key) => total + (breakdown[key] ?? 0), 0)

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

function indexBuckets(response: UsageMeterResponse) {
  const buckets = new Map<number, RawBucket>()
  for (const { attributes } of response.data) {
    buckets.set(Date.parse(attributes.timestamp), {
      value: attributes.value,
      breakdown: attributes.breakdown,
      variants: new Map(
        attributes.variants.map((variant) => [
          variant.variant,
          { value: variant.value, breakdown: variant.breakdown },
        ])
      ),
    })
  }
  return buckets
}

interface ValueReader {
  /** A bucket's value in the meter's display terms. */
  read: (bucket: { value: number; breakdown: BreakdownValues }, hours: number) => number
}

/**
 * Levels (storage size, disk size) are recorded per hour and the API sums the hours of a bucket,
 * so the level is that sum over the hours the bucket covers. Every other meter reads as reported.
 * A selection of breakdown keys narrows the value to those keys.
 */
function getValueReader(meter: MeterCatalogEntry, breakdownKeys: string[]): ValueReader {
  const isLevel = isLevelMeter(meter)
  return {
    read: (bucket, hours) => {
      const value =
        breakdownKeys.length > 0 ? sumKeys(bucket.breakdown, breakdownKeys) : bucket.value
      return isLevel && hours > 0 ? value / hours : value
    },
  }
}

const toPoints = (buckets: TimeBucket[], values: number[]): UsageSeriesPoint[] =>
  buckets.map((bucket, idx) => ({ t: new Date(bucket.start).toISOString(), value: values[idx] }))

function argMax(values: number[]) {
  let maxIdx = -1
  values.forEach((value, idx) => {
    if (maxIdx === -1 || value > values[maxIdx]) maxIdx = idx
  })
  return maxIdx
}

/**
 * A group's value on the table's basis: the total over the range, its latest value or its value
 * at the organization's peak bucket.
 */
function getGroupValue(values: number[], basis: UsageShareBasis, peakIdx: number) {
  if (basis === 'range_total') return sum(values)
  if (basis === 'peak_hour') return peakIdx < 0 ? 0 : (values[peakIdx] ?? 0)
  return values.at(-1) ?? 0
}

interface Group {
  key: string
  label: string
  sub_label: string
  values: number[]
}

function getSummary(
  meter: MeterCatalogEntry,
  interval: UsageInterval,
  buckets: TimeBucket[],
  totals: number[],
  hours: number
): UsageSeriesSummary {
  const points = toPoints(buckets, totals)
  const peakIdx = argMax(totals)
  const mean = (values: number[]) => (values.length === 0 ? 0 : sum(values) / values.length)
  const common = {
    total: sum(totals),
    peak: peakIdx < 0 ? null : points[peakIdx],
    latest: points.at(-1) ?? null,
    hours_in_range: hours,
  }

  if (getBucketAggregation(meter) === 'sum') return { ...common, average: mean(totals) }

  if (meter.kind === 'gauge_max') {
    // The average of the daily peaks, whatever the chart's interval
    const dailyPeaks = new Map<number, number>()
    buckets.forEach((bucket, idx) => {
      const day = Math.floor(bucket.start / DAY_MS) * DAY_MS
      dailyPeaks.set(day, Math.max(dailyPeaks.get(day) ?? 0, totals[idx]))
    })
    return {
      ...common,
      average: interval === 'day' ? mean(totals) : mean([...dailyPeaks.values()]),
    }
  }
  return { ...common, average: mean(totals) }
}

const sumArrays = (arrays: number[][], length: number) =>
  Array.from({ length }, (_, idx) => sum(arrays.map((values) => values[idx] ?? 0)))

interface AdaptInput {
  request: UsageMeterSeriesRequest
  meter: MeterCatalogEntry
  usage: UsageMeterResponse
  /** Only for requests grouped by project. */
  projects?: UsageMeterProjectsResponse
}

export function toUsageSeries({ request, meter, usage, projects }: AdaptInput): UsageSeries {
  const { interval } = request
  const from = Date.parse(usage.meta.period_start)
  const to = Date.parse(usage.meta.period_end)
  const buckets = getTimeBuckets(from, to, interval)
  const hours = Math.max(0, (to - from) / HOUR_MS)
  const dataThrough = usage.meta.data_through ?? usage.meta.period_end
  const breakdownKeys = request.breakdown_keys ?? []
  const basis = getShareBasis(meter)
  const reader = getValueReader(meter, breakdownKeys)
  const raw = indexBuckets(usage)

  const totals = buckets.map((bucket) => {
    const found = raw.get(bucket.start)
    return found ? reader.read(found, bucket.hours) : 0
  })
  const peakIdx = argMax(totals)
  const orgValue = getGroupValue(totals, basis, peakIdx)

  const groups =
    request.group_by === 'project'
      ? getProjectGroups(projects, buckets, reader)
      : request.group_by === 'sku'
        ? getVariantGroups(meter, raw, buckets, reader)
        : getBreakdownGroups(meter, raw, buckets, breakdownKeys)

  const rows = groups
    .map((group) => ({ group, value: getGroupValue(group.values, basis, peakIdx) }))
    .sort((a, b) => b.value - a.value || a.group.key.localeCompare(b.group.key))
  const share = (value: number) => (orgValue > 0 ? value / orgValue : 0)

  const toSeriesGroup = (group: Group): UsageSeriesGroup => ({
    key: group.key,
    label: group.label,
    sub_label: group.sub_label,
    points: toPoints(buckets, group.values),
  })

  const seriesLimit = request.series_limit ?? DEFAULT_SERIES_LIMIT
  const shown = rows.slice(0, seriesLimit)
  const rest = rows.slice(seriesLimit)
  const isProjectPage = request.group_by === 'project'
  // A page of projects is cut off when the API has more: the groups left out are then unknown
  const hasMoreProjects = isProjectPage && projects?.links.next != null

  const shownSums = sumArrays(
    shown.map(({ group }) => group.values),
    buckets.length
  )
  const remainder = totals.map((total, idx) => Math.max(0, total - shownSums[idx]))
  const otherValues = isProjectPage
    ? remainder
    : sumArrays(
        rest.map(({ group }) => group.values),
        buckets.length
      )
  const hasOther = isProjectPage ? remainder.some((value) => value > 0) : rest.length > 0
  const otherCount = hasMoreProjects ? null : rest.length

  const tableLimit = isProjectPage ? (request.limit ?? DEFAULT_PROJECT_LIMIT) : rows.length
  const tableRows = rows.slice(0, tableLimit)
  const tableRest = rows.slice(tableLimit)
  const tableRestValue = isProjectPage
    ? Math.max(0, orgValue - sum(tableRows.map((row) => row.value)))
    : sum(tableRest.map((row) => row.value))
  const hasTableOther = isProjectPage ? tableRestValue > 0 : tableRest.length > 0

  return {
    data_through: dataThrough,
    from: usage.meta.period_start,
    to: usage.meta.period_end,
    interval,
    group_by: request.group_by,
    share_basis: basis,
    series: shown.map(({ group }) => toSeriesGroup(group)),
    other: hasOther
      ? {
          key: 'other',
          label: 'Other',
          sub_label: otherCount === null ? '' : `${otherCount} more`,
          count: otherCount,
          points: toPoints(buckets, otherValues),
        }
      : null,
    total: toPoints(buckets, totals),
    table: tableRows.map(({ group, value }): UsageTableRow => ({
      key: group.key,
      label: group.label,
      sub_label: group.sub_label,
      value,
      share: share(value),
    })),
    table_other: hasTableOther
      ? {
          count: hasMoreProjects ? null : tableRest.length,
          value: tableRestValue,
          share: share(tableRestValue),
        }
      : null,
    summary: getSummary(meter, interval, buckets, totals, hours),
  }
}

function getVariantGroups(
  meter: MeterCatalogEntry,
  raw: Map<number, RawBucket>,
  buckets: TimeBucket[],
  reader: ValueReader
): Group[] {
  const variants = new Set<string>()
  raw.forEach((bucket) => bucket.variants.forEach((_, variant) => variants.add(variant)))
  return [...variants].map((variant) => ({
    key: `${meter.meter}:${variant}`,
    label: getSkuLabel(meter, variant),
    sub_label: '',
    values: buckets.map((bucket) => {
      const found = raw.get(bucket.start)?.variants.get(variant)
      return found ? reader.read(found, bucket.hours) : 0
    }),
  }))
}

function getBreakdownGroups(
  meter: MeterCatalogEntry,
  raw: Map<number, RawBucket>,
  buckets: TimeBucket[],
  selectedKeys: string[]
): Group[] {
  const { breakdown } = meter
  if (!breakdown) return []
  const keys = new Set<string>(selectedKeys)
  if (selectedKeys.length === 0) {
    raw.forEach((bucket) => Object.keys(bucket.breakdown).forEach((key) => keys.add(key)))
  }
  const subLabel = getBreakdownLabel(meter) ?? ''
  return [...keys].map((key) => ({
    key,
    label: getBreakdownKeyLabel(breakdown, key),
    sub_label: subLabel,
    values: buckets.map((bucket) => raw.get(bucket.start)?.breakdown[key] ?? 0),
  }))
}

function getProjectGroups(
  projects: UsageMeterProjectsResponse | undefined,
  buckets: TimeBucket[],
  reader: ValueReader
): Group[] {
  return (projects?.data ?? []).map(({ id, attributes }) => {
    const bySeries = new Map(
      (attributes.series ?? []).map((point) => [Date.parse(point.timestamp), point])
    )
    return {
      key: id,
      // Deleted projects have no name
      label: attributes.name ?? id,
      // TODO(usage-insights): the API doesn't say which projects are branches or their parent
      sub_label: 'Project',
      values: buckets.map((bucket) => {
        const found = bySeries.get(bucket.start)
        return found ? reader.read(found, bucket.hours) : 0
      }),
    }
  })
}
