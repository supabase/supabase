import { describe, expect, it } from 'vitest'

import { getBucketAggregation, getShareBasis } from './meter-catalog.utils'
import { MOCK_METER_CATALOG } from './usage-insights.mock'
import type { MeterCatalogEntry, UsageProject, UsageSeriesRequest } from './usage-insights.types'
import {
  aggregateHours,
  buildUsageSeries,
  getBuckets,
  getShares,
  HOUR_MS,
  type UsageHourlyRecord,
  type UsageSeriesSource,
} from './usage-series.aggregate'
import { getMockUsageSeries } from './usage-series.mock'

const DAY_ONE = Date.parse('2026-11-01T00:00:00.000Z')

const meterOf = (
  kind: MeterCatalogEntry['kind'],
  displayAggregation: MeterCatalogEntry['display_aggregation']
): MeterCatalogEntry => ({
  ...MOCK_METER_CATALOG.egress,
  meter: 'test_meter',
  display_name: 'Test meter',
  kind,
  display_aggregation: displayAggregation,
  breakdown: undefined,
})

const PROJECTS = new Map<string, UsageProject>([
  ['a', { ref: 'a', name: 'alpha' }],
  ['b', { ref: 'b', name: 'beta' }],
  ['c', { ref: 'c', name: 'feat-x', parent: { ref: 'a', name: 'alpha' } }],
])

/** `values[project][hourIdx]`, starting at DAY_ONE. */
function sourceFor(
  meter: MeterCatalogEntry,
  values: Record<string, number[]>,
  dataThrough = DAY_ONE + 2 * 24 * HOUR_MS
): UsageSeriesSource {
  const records: UsageHourlyRecord[] = Object.entries(values).flatMap(([ref, hourly]) =>
    hourly.map((quantity, idx) => ({
      hour: DAY_ONE + idx * HOUR_MS,
      project_ref: ref,
      resource_id: ref,
      meter: meter.meter,
      sku: 'default',
      quantity,
    }))
  )
  return {
    catalog: { [meter.meter]: meter },
    data_through: new Date(dataThrough).toISOString(),
    projects: PROJECTS,
    resources: new Map(),
    records: () => records,
  }
}

const request = (overrides: Partial<UsageSeriesRequest> = {}): UsageSeriesRequest => ({
  meters: ['test_meter'],
  from: new Date(DAY_ONE).toISOString(),
  to: new Date(DAY_ONE + 2 * 24 * HOUR_MS).toISOString(),
  interval: 'day',
  group_by: 'project',
  ...overrides,
})

/** 48 hourly values: `day1` for the first day's hours, `day2` for the second's. */
const twoDays = (day1: (hour: number) => number, day2: (hour: number) => number) => [
  ...Array.from({ length: 24 }, (_, hour) => day1(hour)),
  ...Array.from({ length: 24 }, (_, hour) => day2(hour)),
]

const values = (points: Array<{ value: number }>) => points.map((point) => point.value)

describe('getBucketAggregation', () => {
  it('maps every meter kind to its bucket rule', () => {
    expect(getBucketAggregation(meterOf('counter', 'sum'))).toBe('sum')
    expect(getBucketAggregation(meterOf('counter', 'last'))).toBe('last')
    expect(getBucketAggregation(meterOf('gauge_max', 'max'))).toBe('max')
    expect(getBucketAggregation(meterOf('gauge_last', 'last'))).toBe('last')
  })

  it('measures shares against the range total, the latest value or the peak hour', () => {
    expect(getShareBasis(meterOf('counter', 'sum'))).toBe('range_total')
    expect(getShareBasis(meterOf('counter', 'last'))).toBe('latest')
    expect(getShareBasis(meterOf('gauge_max', 'max'))).toBe('peak_hour')
    expect(getShareBasis(meterOf('gauge_last', 'last'))).toBe('latest')
  })
})

describe('aggregateHours', () => {
  it('sums, takes the last value or the max', () => {
    expect(aggregateHours('sum', [1, 2, 3])).toBe(6)
    expect(aggregateHours('last', [1, 5, 3])).toBe(3)
    expect(aggregateHours('max', [1, 5, 3])).toBe(5)
    expect(aggregateHours('max', [])).toBe(0)
  })
})

describe('getBuckets', () => {
  it('aligns daily buckets to UTC days and trims them to the range', () => {
    const start = DAY_ONE + 20 * HOUR_MS
    const buckets = getBuckets(start, 10, 'day')
    expect(buckets).toEqual([
      { start: DAY_ONE, from: 0, to: 4 },
      { start: DAY_ONE + 24 * HOUR_MS, from: 4, to: 10 },
    ])
  })
})

describe('buildUsageSeries: daily buckets by kind', () => {
  it('counter summed over time: a day is the sum of its hours', () => {
    const meter = meterOf('counter', 'sum')
    const series = buildUsageSeries(
      request(),
      sourceFor(meter, {
        a: twoDays(
          () => 1,
          () => 2
        ),
        b: twoDays(
          () => 0.5,
          () => 0
        ),
      })
    )
    expect(values(series.total)).toEqual([36, 48])
    expect(values(series.series[0].points)).toEqual([24, 48])
    expect(series.summary.total).toBe(84)
    expect(series.summary.average).toBe(42)
    expect(series.summary.peak).toEqual({ t: '2026-11-02T00:00:00.000Z', value: 48 })
  })

  it("counter level: a day is the last hour's level, summed across groups within the hour", () => {
    const meter = meterOf('counter', 'last')
    const series = buildUsageSeries(
      request(),
      sourceFor(meter, {
        a: twoDays(
          (hour) => 10 + hour,
          (hour) => 50 + hour
        ),
        b: twoDays(
          () => 5,
          () => 5
        ),
      })
    )
    expect(values(series.total)).toEqual([33 + 5, 73 + 5])
    expect(series.summary.latest?.value).toBe(78)
    expect(series.summary.peak).toEqual({ t: '2026-11-02T23:00:00.000Z', value: 78 })
  })

  it('gauge_max: groups show their own daily max, the org total is the max of the summed hours', () => {
    const meter = meterOf('gauge_max', 'max')
    // alpha peaks at 01:00, beta at 02:00, so the org never reaches 10 + 10
    const series = buildUsageSeries(
      request(),
      sourceFor(meter, {
        a: twoDays(
          (hour) => [2, 10, 2][hour] ?? 1,
          () => 1
        ),
        b: twoDays(
          (hour) => [2, 2, 10][hour] ?? 1,
          () => 1
        ),
      })
    )
    expect(values(series.series[0].points)).toEqual([10, 1])
    expect(values(series.series[1].points)).toEqual([10, 1])
    expect(values(series.total)).toEqual([12, 2])
    expect(series.summary.peak).toEqual({ t: '2026-11-01T01:00:00.000Z', value: 12 })
    expect(series.summary.average).toBe(7)
    // Shares are measured at the peak hour: alpha 10 of 12
    expect(series.share_basis).toBe('peak_hour')
    expect(series.table.map((row) => [row.label, row.value])).toEqual([
      ['alpha', 10],
      ['beta', 2],
    ])
    expect(series.table[0].share).toBeCloseTo(10 / 12)
  })

  it("gauge_last: a day is the value at the day's last hour", () => {
    const meter = meterOf('gauge_last', 'last')
    const series = buildUsageSeries(
      request(),
      sourceFor(meter, {
        a: twoDays(
          (hour) => hour * 10,
          (hour) => 230 + hour * 10
        ),
      })
    )
    expect(values(series.total)).toEqual([230, 460])
    expect(series.summary.latest).toEqual({ t: '2026-11-02T23:00:00.000Z', value: 460 })
  })
})

describe('buildUsageSeries: filters, limits and range', () => {
  it('labels branches with their parent', () => {
    const meter = meterOf('counter', 'sum')
    const series = buildUsageSeries(request(), sourceFor(meter, { c: [1] }))
    expect(series.table[0]).toMatchObject({ label: 'feat-x', sub_label: 'Branch of alpha' })
  })

  it('rolls groups beyond the limits into "Other"', () => {
    const meter = meterOf('counter', 'sum')
    const series = buildUsageSeries(
      request({ series_limit: 1, limit: 2 }),
      sourceFor(meter, { a: [3], b: [2], c: [1] })
    )
    expect(series.series.map((group) => group.key)).toEqual(['a'])
    expect(series.other).toMatchObject({ count: 2, points: [{ value: 3 }, { value: 0 }] })
    expect(series.table.map((row) => row.key)).toEqual(['a', 'b'])
    expect(series.table_other).toEqual({ count: 1, value: 1, share: 1 / 6 })
  })

  it('clamps the range to the watermark and defaults to the last 30 days', () => {
    const meter = meterOf('counter', 'sum')
    const dataThrough = DAY_ONE + 13 * HOUR_MS
    const series = buildUsageSeries(
      { meters: ['test_meter'], interval: 'day', group_by: 'project' },
      sourceFor(meter, { a: [1] }, dataThrough)
    )
    expect(series.to).toBe('2026-11-01T13:00:00.000Z')
    expect(series.from).toBe('2026-10-02T13:00:00.000Z')
    expect(series.summary.hours_in_range).toBe(30 * 24)
  })
})

describe('getShares', () => {
  it('splits the whole, and returns zeros for an empty total', () => {
    expect(getShares([3, 1])).toEqual([0.75, 0.25])
    expect(getShares([0, 0])).toEqual([0, 0])
  })
})

describe('mock usage series', () => {
  const egressRequest: UsageSeriesRequest = {
    meters: ['egress'],
    skus: ['egress:uncached'],
    from: '2026-11-16T00:00:00.000Z',
    to: '2026-12-02T00:00:00.000Z',
    interval: 'day',
    group_by: 'breakdown',
  }

  it('matches the spec: 412.6 GB of uncached egress, clamped to the watermark', async () => {
    const series = await getMockUsageSeries(egressRequest)
    expect(series.to).toBe('2026-12-01T13:00:00.000Z')
    expect(series.total).toHaveLength(16)
    expect(series.summary.total / 1024 ** 3).toBeCloseTo(412.6, 1)
    // Breakdown values add up to the total
    const breakdownTotal = series.table.reduce((sum, row) => sum + row.value, 0)
    expect(breakdownTotal).toBeCloseTo(series.summary.total)
  })

  it('filters by breakdown key with sum(breakdown[key])', async () => {
    const series = await getMockUsageSeries({
      ...egressRequest,
      group_by: 'project',
      breakdown_keys: ['storage'],
      from: '2026-11-27T00:00:00.000Z',
      to: '2026-11-28T00:00:00.000Z',
    })
    expect(series.summary.total / 1024 ** 3).toBeCloseTo(52.4 * 0.62, 5)
  })

  it('lists the top 20 of 1,312 projects for compute hours', async () => {
    const series = await getMockUsageSeries({
      meters: ['compute_hours'],
      from: '2026-11-24T00:00:00.000Z',
      to: '2026-12-01T00:00:00.000Z',
      interval: 'day',
      group_by: 'project',
      limit: 20,
    })
    expect(series.table).toHaveLength(20)
    expect(series.table_other?.count).toBe(1_292)
  })
})
