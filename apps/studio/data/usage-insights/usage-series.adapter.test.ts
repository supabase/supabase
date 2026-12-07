import { describe, expect, it } from 'vitest'

import { toMeterCatalog } from './meter-catalog.adapter'
import { USAGE_CATALOG_FIXTURE } from './usage-catalog.fixture'
import type { UsageMeterSeriesRequest } from './usage-insights.types'
import {
  getApiInterval,
  getTimeBuckets,
  resolveWindow,
  toUsageSeries,
  type UsageMeterProjectsResponse,
  type UsageMeterResponse,
} from './usage-series.adapter'

const catalog = toMeterCatalog(USAGE_CATALOG_FIXTURE)
const HOUR = 3_600_000
const DAY = 24 * HOUR
const START = Date.parse('2026-12-01T00:00:00Z')

const bucket = (
  day: number,
  value: number,
  breakdown: Record<string, number> = {},
  variants: UsageMeterResponse['data'][number]['attributes']['variants'] = []
): UsageMeterResponse['data'][number] => ({
  id: `b${day}`,
  type: 'usage_data_point',
  attributes: {
    timestamp: new Date(START + day * DAY).toISOString(),
    value,
    breakdown,
    variants,
    partial: false,
  },
})

const usageResponse = (
  meter: string,
  kind: UsageMeterResponse['meta']['kind'],
  data: UsageMeterResponse['data'],
  days = 3
): UsageMeterResponse =>
  ({
    data,
    meta: {
      data_through: new Date(START + days * DAY).toISOString(),
      interval: 'daily',
      kind,
      meter,
      period_start: new Date(START).toISOString(),
      period_end: new Date(START + days * DAY).toISOString(),
      total: data.reduce((total, point) => total + point.attributes.value, 0),
      unit: 'byte',
    },
  }) as UsageMeterResponse

const request = (overrides: Partial<UsageMeterSeriesRequest>): UsageMeterSeriesRequest => ({
  meter: 'egress',
  interval: 'day',
  group_by: 'breakdown',
  ...overrides,
})

describe('resolveWindow', () => {
  it('defaults to the 30 days before now, rounded up to the hour', () => {
    const now = Date.parse('2026-12-07T10:20:00Z')
    expect(resolveWindow({}, now)).toEqual({
      period_start: '2026-11-07T11:00:00.000Z',
      period_end: '2026-12-07T11:00:00.000Z',
    })
  })

  it('keeps an explicit range', () => {
    expect(
      resolveWindow({ from: '2026-12-01T00:00:00Z', to: '2026-12-02T00:00:00Z' }, Date.now())
    ).toEqual({
      period_start: '2026-12-01T00:00:00.000Z',
      period_end: '2026-12-02T00:00:00.000Z',
    })
  })
})

describe('getApiInterval', () => {
  it('maps the page intervals to the API ones', () => {
    expect(getApiInterval('day')).toBe('daily')
    expect(getApiInterval('hour')).toBe('hourly')
  })
})

describe('getTimeBuckets', () => {
  it('fills the days without usage and counts the hours of partial buckets', () => {
    const buckets = getTimeBuckets(START + 12 * HOUR, START + 2 * DAY + 6 * HOUR, 'day')
    expect(buckets.map((b) => b.hours)).toEqual([12, 24, 6])
  })
})

describe('toUsageSeries', () => {
  it('groups by breakdown key, with the share of the total and gaps as zero', () => {
    const usage = usageResponse('egress', 'counter', [
      bucket(0, 300, { rest: 200, auth: 100 }),
      bucket(2, 100, { rest: 100 }),
    ])
    const series = toUsageSeries({ request: request({}), meter: catalog.egress, usage })

    expect(series.series.map((group) => group.key)).toEqual(['rest', 'auth'])
    expect(series.series[0].label).toBe('REST')
    expect(series.total.map((point) => point.value)).toEqual([300, 0, 100])
    expect(series.table.map((row) => [row.key, row.value, row.share])).toEqual([
      ['rest', 300, 0.75],
      ['auth', 100, 0.25],
    ])
    expect(series.other).toBeNull()
    expect(series.table_other).toBeNull()
    expect(series.data_through).toBe(usage.meta.data_through)
  })

  it('groups by variant and keeps the catalog key format', () => {
    const usage = usageResponse('egress', 'counter', [
      bucket(0, 30, {}, [
        { variant: 'uncached', value: 20, breakdown: {} },
        { variant: 'cached', value: 10, breakdown: {} },
      ]),
    ])
    const series = toUsageSeries({
      request: request({ group_by: 'sku' }),
      meter: catalog.egress,
      usage,
    })
    expect(series.table.map((row) => [row.key, row.label])).toEqual([
      ['egress:uncached', 'Uncached egress'],
      ['egress:cached', 'Cached egress'],
    ])
  })

  it('narrows the total to the selected breakdown keys', () => {
    const usage = usageResponse('egress', 'counter', [bucket(0, 300, { rest: 200, auth: 100 })])
    const series = toUsageSeries({
      request: request({ breakdown_keys: ['auth'] }),
      meter: catalog.egress,
      usage,
    })
    expect(series.total[0].value).toBe(100)
    expect(series.series.map((group) => group.key)).toEqual(['auth'])
  })

  it('shows the rest of the series as "other" past the series limit', () => {
    const usage = usageResponse('egress', 'counter', [
      bucket(0, 60, { rest: 30, auth: 20, storage: 10 }),
    ])
    const series = toUsageSeries({
      request: request({ series_limit: 1 }),
      meter: catalog.egress,
      usage,
    })
    expect(series.series).toHaveLength(1)
    expect(series.other?.count).toBe(2)
    expect(series.other?.points[0].value).toBe(30)
  })

  describe('grouped by project', () => {
    const projects = (next: string | null): UsageMeterProjectsResponse =>
      ({
        data: [
          {
            id: 'aaa',
            type: 'usage_project',
            attributes: {
              name: 'Alpha',
              value: 70,
              series: [
                {
                  timestamp: new Date(START).toISOString(),
                  value: 70,
                  breakdown: {},
                  partial: false,
                },
              ],
            },
          },
          {
            id: 'bbb',
            type: 'usage_project',
            attributes: {
              name: null,
              value: 10,
              series: [
                {
                  timestamp: new Date(START).toISOString(),
                  value: 10,
                  breakdown: {},
                  partial: false,
                },
              ],
            },
          },
        ],
        links: { next, prev: null },
        meta: {},
      }) as unknown as UsageMeterProjectsResponse

    const usage = usageResponse('egress', 'counter', [bucket(0, 100)], 1)

    it('computes "other" as what the listed projects leave out, and counts it when exact', () => {
      const series = toUsageSeries({
        request: request({ group_by: 'project', limit: 5 }),
        meter: catalog.egress,
        usage,
        projects: projects(null),
      })
      expect(series.table.map((row) => [row.label, row.value])).toEqual([
        ['Alpha', 70],
        ['bbb', 10],
      ])
      expect(series.table_other).toMatchObject({ value: 20, share: 0.2, count: 0 })
      expect(series.other?.points[0].value).toBe(20)
    })

    it('does not count the other projects when the API has more pages', () => {
      const series = toUsageSeries({
        request: request({ group_by: 'project', limit: 5, series_limit: 1 }),
        meter: catalog.egress,
        usage,
        projects: projects('/next?page[after]=x'),
      })
      expect(series.other?.count).toBeNull()
      expect(series.table_other?.count).toBeNull()
    })
  })

  it('averages a level meter over the hours of each bucket', () => {
    const meter = Object.values(catalog).find(
      (entry) => entry.kind === 'counter' && entry.display_aggregation === 'last'
    )
    if (!meter) return
    const usage = usageResponse(meter.meter, 'counter', [bucket(0, 24 * 10)], 1)
    const series = toUsageSeries({
      request: request({ meter: meter.meter, group_by: 'project' }),
      meter,
      usage,
      projects: undefined,
    })
    expect(series.total[0].value).toBe(10)
  })

  it('summarizes a gauge_max meter with the average daily peak', () => {
    const usage = usageResponse('realtime_peak_connections', 'gauge_max', [
      bucket(0, 10),
      bucket(1, 30),
      bucket(2, 20),
    ])
    const series = toUsageSeries({
      request: request({ meter: 'realtime_peak_connections', group_by: 'project' }),
      meter: catalog.realtime_peak_connections,
      usage,
    })
    expect(series.summary.peak?.value).toBe(30)
    expect(series.summary.average).toBe(20)
  })
})
