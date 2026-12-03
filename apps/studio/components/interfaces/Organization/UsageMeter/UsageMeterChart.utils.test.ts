import { describe, expect, it } from 'vitest'

import { resolveUsageMeterView, type UsageMeterParams } from './UsageMeter.utils'
import {
  getChartAriaLabel,
  getChartFootnote,
  getChartRows,
  getChartSeries,
  getSummaryStats,
  getSwatchColor,
  getUsageCsv,
  getYAxisTicks,
  isPartialBucket,
  isRealZero,
  OTHER_COLOR,
} from './UsageMeterChart.utils'
import { MOCK_METER_CATALOG as catalog } from '@/data/usage-insights/usage-insights.mock'
import type { UsageSeries, UsageSeriesGroup } from '@/data/usage-insights/usage-insights.types'

const GIB = 1024 ** 3
const DAYS = ['2026-11-29T00:00:00.000Z', '2026-11-30T00:00:00.000Z', '2026-12-01T00:00:00.000Z']

const params = (overrides: Partial<UsageMeterParams> = {}): UsageMeterParams => ({
  meters: [],
  sku: [],
  bk: [],
  project: [],
  from: null,
  to: null,
  interval: null,
  group: null,
  cum: false,
  ...overrides,
})

const viewFor = (meterId: string, overrides: Partial<UsageMeterParams> = {}) =>
  resolveUsageMeterView(catalog, meterId, params(overrides))!

const group = (key: string, label: string, values: number[]): UsageSeriesGroup => ({
  key,
  label,
  sub_label: '',
  points: values.map((value, idx) => ({ t: DAYS[idx], value })),
})

const seriesOf = (overrides: Partial<UsageSeries>): UsageSeries => ({
  data_through: '2026-12-01T13:00:00.000Z',
  from: '2026-11-29T00:00:00.000Z',
  to: '2026-12-01T13:00:00.000Z',
  interval: 'day',
  group_by: 'project',
  share_basis: 'range_total',
  series: [],
  other: null,
  total: [],
  table: [],
  table_other: null,
  summary: { total: 0, average: 0, peak: null, latest: null, hours_in_range: 61 },
  ...overrides,
})

describe('getChartSeries', () => {
  it('colors the top groups and stacks the rest as "Other"', () => {
    const series = seriesOf({
      series: [group('a', 'alpha', [3, 3, 3]), group('b', 'beta', [1, 1, 1])],
      other: { ...group('other', 'Other', [1, 1, 1]), count: 1_292 },
    })
    const chartSeries = getChartSeries(series, viewFor('egress', { group: 'project' }))
    expect(chartSeries.map((entry) => [entry.label, entry.color])).toEqual([
      ['alpha', 'var(--chart-1)'],
      ['beta', 'var(--chart-2)'],
      ['Other (1,292)', OTHER_COLOR],
    ])
    expect(getSwatchColor(chartSeries, 'not-in-chart')).toBe(OTHER_COLOR)
  })

  it('orders compute instance sizes smallest first, on an ordered color ramp', () => {
    const series = seriesOf({
      group_by: 'sku',
      series: [
        group('compute_hours:micro', 'Micro', [900, 900, 900]),
        group('compute_hours:4xl', '4XL', [24, 24, 24]),
        group('compute_hours:medium', 'Medium', [48, 48, 48]),
      ],
    })
    const chartSeries = getChartSeries(series, viewFor('compute_hours'))
    expect(chartSeries.map((entry) => entry.label)).toEqual(['Micro', 'Medium', '4XL'])
    const strengths = chartSeries.map((entry) => Number(/(\d+)%/.exec(entry.color)?.[1]))
    expect(strengths).toEqual([...strengths].sort((a, b) => a - b))
    expect(new Set(strengths).size).toBe(3)
  })
})

describe('getChartRows', () => {
  const series = seriesOf({
    series: [group('a', 'alpha', [2, 3, 1])],
    total: group('total', 'Total', [2, 3, 1]).points,
  })
  const chartSeries = getChartSeries(series, viewFor('egress', { group: 'project' }))

  it('marks the bucket past the watermark as partial', () => {
    const rows = getChartRows(series, chartSeries, { isCumulative: false })
    expect(rows.map((row) => row.isPartial)).toEqual([false, false, true])
    expect(isPartialBucket('2026-12-01T12:00:00.000Z', 'hour', '2026-12-01T13:00:00.000Z')).toBe(
      false
    )
  })

  it('accumulates running totals', () => {
    const rows = getChartRows(series, chartSeries, { isCumulative: true })
    expect(rows.map((row) => row.values.s0)).toEqual([2, 5, 6])
    expect(rows.map((row) => row.total)).toEqual([2, 5, 6])
  })

  it('exports the rows in the display unit', () => {
    const rows = getChartRows(
      seriesOf({ series: [group('a', 'alpha', [GIB])], total: [{ t: DAYS[0], value: GIB }] }),
      chartSeries,
      { isCumulative: false }
    )
    expect(getUsageCsv(rows, chartSeries, catalog.egress)).toEqual({
      fields: ['Time (UTC)', 'alpha', 'Total (GB)'],
      data: [[DAYS[0], 1, 1]],
    })
  })
})

describe('isRealZero', () => {
  it('tells an empty range from a range without buckets', () => {
    expect(isRealZero(seriesOf({ total: [{ t: DAYS[0], value: 0 }] }))).toBe(true)
    expect(isRealZero(seriesOf({ total: [] }))).toBe(false)
  })
})

describe('getYAxisTicks', () => {
  it('returns five round values in the display unit', () => {
    expect(getYAxisTicks(58.9 * GIB, catalog.egress).map((tick) => tick / GIB)).toEqual([
      0, 15, 30, 45, 60,
    ])
    expect(getYAxisTicks(0, catalog.auth_mau)).toEqual([0, 1, 2, 3, 4])
  })
})

describe('getSummaryStats', () => {
  it('adds average running databases for meters that count resource hours', () => {
    const series = seriesOf({
      summary: { total: 6 * 61, average: 122, peak: null, latest: null, hours_in_range: 61 },
      table: [
        { key: 'a', label: 'storefront-prod', sub_label: 'Project', value: 61, share: 1 / 6 },
      ],
    })
    const stats = getSummaryStats(series, viewFor('compute_hours', { group: 'project' }))
    expect(stats.map((stat) => [stat.label, stat.value])).toEqual([
      ['Total in range', '366 hours'],
      ['Average running databases', '6'],
      ['Daily average', '122 hours'],
      ['Peak day', '0 hours'],
      ['Largest project', 'storefront-prod'],
    ])
    expect(stats[4].valueNote).toBe('16.7%')
  })

  it('shows latest values for gauge_last meters such as MAU', () => {
    const series = seriesOf({
      share_basis: 'latest',
      summary: {
        total: 0,
        average: 0,
        peak: { t: '2026-11-30T23:00:00.000Z', value: 152_000 },
        latest: { t: '2026-12-01T12:00:00.000Z', value: 9_800 },
        hours_in_range: 61,
      },
    })
    const stats = getSummaryStats(series, viewFor('auth_mau'))
    expect(stats.map((stat) => [stat.label, stat.value])).toEqual([
      ['Latest value', '9,800 users'],
      ['Highest value in range · 30 Nov', '152,000 users'],
      ['Largest project by latest value', 'None'],
      ['Last updated', '1 Dec, 12:00 UTC'],
    ])
  })

  it('shows the peak hour and the largest contributor at the peak for gauge_max meters', () => {
    const series = seriesOf({
      share_basis: 'peak_hour',
      summary: {
        total: 0,
        average: 700,
        peak: { t: '2026-11-30T14:00:00.000Z', value: 1_350 },
        latest: { t: '2026-12-01T12:00:00.000Z', value: 900 },
        hours_in_range: 61,
      },
      table: [
        { key: 'a', label: 'storefront-prod', sub_label: 'Project', value: 900, share: 2 / 3 },
      ],
    })
    const stats = getSummaryStats(series, viewFor('realtime_peak_connections'))
    expect(stats.map((stat) => stat.label)).toEqual([
      'Peak in range · 30 Nov, 14:00 UTC',
      'Average daily peak',
      'Latest · 1 Dec, 12:00 UTC',
      'Largest project at the peak',
    ])
    expect(stats[3].valueNote).toBe('66.7%')
  })

  it('shows levels for current-level meters such as storage size', () => {
    const stats = getSummaryStats(seriesOf({ share_basis: 'latest' }), viewFor('storage_size'))
    expect(stats.map((stat) => stat.label)).toEqual([
      'Current level',
      'Average level',
      'Peak level',
      'Largest project',
    ])
  })
})

describe('getChartFootnote', () => {
  const NOW = new Date('2026-12-01T15:00:00.000Z')
  const rows = DAYS.map((t, idx) => ({ t, isPartial: idx === DAYS.length - 1 }))

  it('notes the partial day, the only breakdown and the variants that can be added', () => {
    const view = viewFor('egress', { sku: ['uncached'] })
    expect(getChartFootnote(view, { interval: 'day' }, rows, NOW)).toBe(
      "Today (1 Dec) is partial. Egress source is this meter's only breakdown; cached egress can be added above."
    )
  })

  it('says "the last day" when the partial day is not today, and lists compatible meters', () => {
    const view = viewFor('compute_hours')
    expect(
      getChartFootnote(view, { interval: 'day' }, rows, new Date('2026-12-03T00:00:00.000Z'))
    ).toBe(
      'The last day (1 Dec) is partial. Read replica compute hours and branching compute hours can be added above.'
    )
  })

  it('points at the Variant filter when some variants of a meter are hidden', () => {
    const view = viewFor('compute_hours', { sku: ['micro', 'small'] })
    expect(getChartFootnote(view, { interval: 'day' }, [], NOW)).toContain(
      'Showing 2 of 10 variants. Change this in the Variant filter.'
    )
  })
})

describe('getChartAriaLabel', () => {
  it('summarizes the range, the typical value and the peak', () => {
    const series = seriesOf({ total: group('total', 'Total', [GIB, 3 * GIB, 2 * GIB]).points })
    expect(getChartAriaLabel(series, catalog.egress)).toBe(
      'Egress per day, 29 Nov, 00:00 – 1 Dec, 13:00 UTC. Typical day: 2 GB. Peak: 3 GB on 30 Nov.'
    )
  })
})
