// Reference implementation of `GET /v1/organizations/{slug}/usage/series`, used by the mocked
// handler until the usage API serves it.
//
// TODO(usage-insights): delete once the endpoint exists ("Meter · usage only" spec, API section).
// The backend reads `usage_org_hourly` when there's no project filter and the grouping isn't by
// project or database, and `usage_hourly` otherwise. Either way it sums within each hour first,
// then aggregates across hours following the kind rules below, and clamps the range to the
// freshness watermark. The client never aggregates raw rows.

import {
  getBreakdownKeyLabel,
  getBreakdownLabel,
  getBucketAggregation,
  getShareBasis,
  getSkuLabel,
  type BucketAggregation,
} from './meter-catalog.utils'
import type {
  MeterCatalog,
  MeterCatalogEntry,
  UsageGroupBy,
  UsageInterval,
  UsageProject,
  UsageSeries,
  UsageSeriesGroup,
  UsageSeriesPoint,
  UsageSeriesRequest,
  UsageTableRow,
} from './usage-insights.types'

export const HOUR_MS = 60 * 60 * 1000
export const DAY_MS = 24 * HOUR_MS
export const DEFAULT_RANGE_DAYS = 30
export const DEFAULT_SERIES_LIMIT = 8

/** One `usage_hourly` row. */
export interface UsageHourlyRecord {
  /** Hour start, epoch ms (UTC). */
  hour: number
  project_ref: string
  resource_id: string
  meter: string
  sku: string
  /** In the meter's base unit. */
  quantity: number
  /** Values add up to `quantity`. */
  breakdown?: Record<string, number>
}

export interface UsageResource {
  label: string
  sub_label: string
}

export interface UsageSeriesSource {
  catalog: MeterCatalog
  data_through: string
  projects: Map<string, UsageProject>
  resources: Map<string, UsageResource>
  records: (range: { from: number; to: number; meters: string[] }) => Iterable<UsageHourlyRecord>
}

// ---------------------------------------------------------------------------
// Kind-aware aggregation
// ---------------------------------------------------------------------------

/** Combines one group's hourly values (already summed within each hour) into a single value. */
export function aggregateHours(aggregation: BucketAggregation, hourly: ArrayLike<number>) {
  if (hourly.length === 0) return 0
  if (aggregation === 'last') return hourly[hourly.length - 1]
  let result = aggregation === 'max' ? -Infinity : 0
  for (let idx = 0; idx < hourly.length; idx++) {
    result = aggregation === 'max' ? Math.max(result, hourly[idx]) : result + hourly[idx]
  }
  return result
}

/** Each group's share of the whole. Groups are measured on the same basis, so they add up to 1. */
export function getShares(values: number[]) {
  const total = values.reduce((sum, value) => sum + value, 0)
  return values.map((value) => (total > 0 ? value / total : 0))
}

export interface Bucket {
  start: number
  /** Hour indexes into the range, `[from, to)`. */
  from: number
  to: number
}

const floorTo = (time: number, step: number) => Math.floor(time / step) * step

/** UTC-aligned buckets covering `[rangeStart, rangeStart + hours)`. */
export function getBuckets(rangeStart: number, hours: number, interval: UsageInterval): Bucket[] {
  const step = interval === 'day' ? DAY_MS : HOUR_MS
  const rangeEnd = rangeStart + hours * HOUR_MS
  const buckets: Bucket[] = []
  for (let start = floorTo(rangeStart, step); start < rangeEnd; start += step) {
    const from = Math.max(0, (start - rangeStart) / HOUR_MS)
    const to = Math.min(hours, (start + step - rangeStart) / HOUR_MS)
    buckets.push({ start, from, to })
  }
  return buckets
}

export function aggregateBuckets(
  aggregation: BucketAggregation,
  hourly: Float64Array,
  buckets: Bucket[]
): UsageSeriesPoint[] {
  return buckets.map((bucket) => ({
    t: new Date(bucket.start).toISOString(),
    value: aggregateHours(aggregation, hourly.subarray(bucket.from, bucket.to)),
  }))
}

function argMax(values: ArrayLike<number>) {
  let maxIdx = -1
  for (let idx = 0; idx < values.length; idx++) {
    if (maxIdx === -1 || values[idx] > values[maxIdx]) maxIdx = idx
  }
  return maxIdx
}

// ---------------------------------------------------------------------------
// Response
// ---------------------------------------------------------------------------

function resolveRange(request: UsageSeriesRequest, dataThrough: number) {
  const requestedTo = request.to ? Date.parse(request.to) : dataThrough
  const to = Math.min(Math.ceil(requestedTo / HOUR_MS) * HOUR_MS, dataThrough)
  const from = request.from
    ? floorTo(Date.parse(request.from), HOUR_MS)
    : to - DEFAULT_RANGE_DAYS * DAY_MS
  if (Number.isNaN(from) || Number.isNaN(to)) throw new Error('from and to must be ISO timestamps')
  return { from: Math.min(from, to), to }
}

function getGroupKey(record: UsageHourlyRecord, groupBy: Exclude<UsageGroupBy, 'breakdown'>) {
  if (groupBy === 'project') return record.project_ref
  if (groupBy === 'sku') return `${record.meter}:${record.sku}`
  if (groupBy === 'meter') return record.meter
  return record.resource_id
}

function getGroupLabels(
  key: string,
  request: UsageSeriesRequest,
  source: UsageSeriesSource
): Pick<UsageSeriesGroup, 'label' | 'sub_label'> {
  const { catalog } = source
  const primary = catalog[request.meters[0]]

  if (request.group_by === 'project') {
    const project = source.projects.get(key)
    if (!project) return { label: key, sub_label: 'Project' }
    const subLabel = project.parent ? `Branch of ${project.parent.name}` : 'Project'
    return { label: project.name, sub_label: subLabel }
  }
  if (request.group_by === 'sku') {
    const [meterId, sku] = key.split(':')
    const meter = catalog[meterId]
    return {
      label: meter ? getSkuLabel(meter, sku) : sku,
      sub_label: request.meters.length > 1 ? (meter?.display_name ?? meterId) : '',
    }
  }
  if (request.group_by === 'breakdown') {
    const breakdown = primary?.breakdown
    return {
      label: breakdown ? getBreakdownKeyLabel(breakdown, key) : key,
      sub_label: primary ? (getBreakdownLabel(primary) ?? '') : '',
    }
  }
  if (request.group_by === 'meter') {
    return { label: catalog[key]?.display_name ?? key, sub_label: '' }
  }
  return source.resources.get(key) ?? { label: key, sub_label: '' }
}

function getRecordValue(record: UsageHourlyRecord, keys: string[]) {
  if (keys.length === 0) return record.quantity
  return keys.reduce((sum, key) => sum + (record.breakdown?.[key] ?? 0), 0)
}

/** Sums records within each hour, per group. */
function sumHourlyByGroup(
  request: UsageSeriesRequest,
  source: UsageSeriesSource,
  range: { from: number; to: number },
  hours: number
) {
  const skus = new Set(request.skus ?? [])
  const projects = new Set(request.project_ids ?? [])
  const keys = request.breakdown_keys ?? []
  const meters = new Set(request.meters)
  const hourly = new Map<string, Float64Array>()

  const add = (group: string, hourIdx: number, value: number) => {
    let values = hourly.get(group)
    if (!values) {
      values = new Float64Array(hours)
      hourly.set(group, values)
    }
    values[hourIdx] += value
  }

  for (const record of source.records({ ...range, meters: request.meters })) {
    if (record.hour < range.from || record.hour >= range.to) continue
    if (!meters.has(record.meter)) continue
    if (skus.size > 0 && !skus.has(`${record.meter}:${record.sku}`)) continue
    if (projects.size > 0 && !projects.has(record.project_ref)) continue

    const hourIdx = (record.hour - range.from) / HOUR_MS
    if (request.group_by === 'breakdown') {
      const groupKeys = keys.length > 0 ? keys : Object.keys(record.breakdown ?? {})
      for (const key of groupKeys) add(key, hourIdx, record.breakdown?.[key] ?? 0)
    } else {
      add(getGroupKey(record, request.group_by), hourIdx, getRecordValue(record, keys))
    }
  }

  return hourly
}

function sumArrays(arrays: Float64Array[], length: number) {
  const result = new Float64Array(length)
  for (const values of arrays) {
    for (let idx = 0; idx < length; idx++) result[idx] += values[idx]
  }
  return result
}

function getSummary(
  meter: MeterCatalogEntry,
  orgHourly: Float64Array,
  total: UsageSeriesPoint[],
  range: { from: number },
  hours: number
): UsageSeries['summary'] {
  const aggregation = getBucketAggregation(meter)
  const hourPoint = (idx: number): UsageSeriesPoint | null =>
    idx < 0
      ? null
      : { t: new Date(range.from + idx * HOUR_MS).toISOString(), value: orgHourly[idx] }
  const mean = (values: ArrayLike<number>) =>
    values.length === 0 ? 0 : aggregateHours('sum', values) / values.length

  const latest = hourPoint(hours - 1)

  if (aggregation === 'sum') {
    const peakIdx = argMax(total.map((point) => point.value))
    return {
      total: aggregateHours('sum', orgHourly),
      average: mean(total.map((point) => point.value)),
      peak: peakIdx < 0 ? null : total[peakIdx],
      latest,
      hours_in_range: hours,
    }
  }

  // Levels and gauges peak at an hour, whatever the chart interval
  const peak = hourPoint(argMax(orgHourly))
  const dailyPeaks = aggregateBuckets('max', orgHourly, getBuckets(range.from, hours, 'day'))
  return {
    total: aggregateHours('sum', orgHourly),
    average:
      meter.kind === 'gauge_max' ? mean(dailyPeaks.map((point) => point.value)) : mean(orgHourly),
    peak,
    latest,
    hours_in_range: hours,
  }
}

export function buildUsageSeries(
  request: UsageSeriesRequest,
  source: UsageSeriesSource
): UsageSeries {
  const meter = source.catalog[request.meters[0]]
  if (!meter) throw new Error(`Unknown meter ${request.meters[0]}`)

  const dataThrough = Date.parse(source.data_through)
  const range = resolveRange(request, dataThrough)
  const hours = (range.to - range.from) / HOUR_MS
  const aggregation = getBucketAggregation(meter)
  const shareBasis = getShareBasis(meter)
  const buckets = getBuckets(range.from, hours, request.interval)

  const hourlyByGroup = sumHourlyByGroup(request, source, range, hours)
  const orgHourly = sumArrays([...hourlyByGroup.values()], hours)
  const peakHourIdx = argMax(orgHourly)

  const getGroupValue = (hourly: Float64Array) => {
    if (shareBasis === 'range_total') return aggregateHours('sum', hourly)
    if (shareBasis === 'peak_hour') return peakHourIdx < 0 ? 0 : hourly[peakHourIdx]
    return aggregateHours('last', hourly)
  }

  const groups = [...hourlyByGroup.entries()]
    .map(([key, hourly]) => ({ key, hourly, value: getGroupValue(hourly) }))
    .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key))
  const shares = getShares(groups.map((group) => group.value))

  const toSeriesGroup = (group: (typeof groups)[number]): UsageSeriesGroup => ({
    key: group.key,
    ...getGroupLabels(group.key, request, source),
    points: aggregateBuckets(aggregation, group.hourly, buckets),
  })

  const seriesLimit = request.series_limit ?? DEFAULT_SERIES_LIMIT
  const otherGroups = groups.slice(seriesLimit)
  const tableLimit = request.limit ?? groups.length
  const tableRest = groups.slice(tableLimit)
  const tableRestShares = shares.slice(tableLimit)

  const total = aggregateBuckets(aggregation, orgHourly, buckets)

  return {
    data_through: source.data_through,
    from: new Date(range.from).toISOString(),
    to: new Date(range.to).toISOString(),
    interval: request.interval,
    group_by: request.group_by,
    share_basis: shareBasis,
    series: groups.slice(0, seriesLimit).map(toSeriesGroup),
    other:
      otherGroups.length > 0
        ? {
            key: 'other',
            label: 'Other',
            sub_label: `${otherGroups.length} more`,
            count: otherGroups.length,
            points: aggregateBuckets(
              aggregation,
              sumArrays(
                otherGroups.map((group) => group.hourly),
                hours
              ),
              buckets
            ),
          }
        : null,
    total,
    table: groups.slice(0, tableLimit).map((group, idx): UsageTableRow => ({
      key: group.key,
      ...getGroupLabels(group.key, request, source),
      value: group.value,
      share: shares[idx],
    })),
    table_other:
      tableRest.length > 0
        ? {
            count: tableRest.length,
            value: tableRest.reduce((sum, group) => sum + group.value, 0),
            share: tableRestShares.reduce((sum, share) => sum + share, 0),
          }
        : null,
    summary: getSummary(meter, orgHourly, total, range, hours),
  }
}
