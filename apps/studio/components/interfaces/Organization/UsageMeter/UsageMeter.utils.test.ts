import { describe, expect, it } from 'vitest'

import {
  formatRange,
  formatShare,
  formatUsageValue,
  getCompatibleMeters,
  getChartTitle,
  getCustomRange,
  getDayAxisTicks,
  getDefaultGroupBy,
  getGroupByOptions,
  getIntervalOptions,
  getMeterNameInSentence,
  getUsageSeriesRequest,
  getVariantName,
  parseSkuParam,
  resolveUsageMeterView,
  sortTableRows,
  toSkuParam,
  type UsageMeterParams,
} from './UsageMeter.utils'
import { MOCK_METER_CATALOG as catalog } from '@/data/usage-insights/usage-insights.mock'

const GIB = 1024 ** 3
const { egress, compute_hours, replica_compute_hours, auth_mau } = catalog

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

describe('formatUsageValue', () => {
  it('divides by the display divisor and appends the display unit', () => {
    expect(formatUsageValue(412.6 * GIB, egress)).toBe('412.6 GB')
    expect(formatUsageValue(0.45 * GIB, egress)).toBe('0.45 GB')
    expect(formatUsageValue(0, egress)).toBe('0 GB')
    expect(formatUsageValue(148_200, auth_mau)).toBe('148,200 users')
    expect(formatUsageValue(720, compute_hours)).toBe('720 hours')
  })

  it('abbreviates large numbers when compact', () => {
    expect(formatUsageValue(1_250_000, catalog.function_invocations, { compact: true })).toBe(
      '1.3M invocations'
    )
    expect(formatUsageValue(2_400 * GIB, egress, { compact: true })).toBe('2.4K GB')
  })

  it('formats shares and ranges', () => {
    expect(formatShare(0.25)).toBe('25.0%')
    expect(formatRange({ from: '2026-11-16T00:00:00Z', to: '2026-12-01T13:00:00Z' })).toBe(
      '16 Nov, 00:00 – 1 Dec, 13:00 UTC'
    )
  })
})

describe('group by options', () => {
  it('offers the breakdown and variants only for meters that have them', () => {
    expect(getGroupByOptions([egress])).toEqual([
      { value: 'project', label: 'Project' },
      { value: 'breakdown', label: 'Source' },
      { value: 'sku', label: 'Variant' },
    ])
    expect(getGroupByOptions([auth_mau])).toEqual([{ value: 'project', label: 'Project' }])
  })

  it('offers meters and databases for several database meters', () => {
    const options = getGroupByOptions([compute_hours, replica_compute_hours])
    expect(options.map((option) => option.label)).toEqual([
      'Project',
      'Variant',
      'Meter',
      'Database',
    ])
  })

  it('defaults to the breakdown, then variants, then projects', () => {
    expect(getDefaultGroupBy(egress)).toBe('breakdown')
    expect(getDefaultGroupBy(compute_hours)).toBe('sku')
    expect(getDefaultGroupBy(auth_mau)).toBe('project')
  })
})

describe('getIntervalOptions', () => {
  const isAvailable = (hours: number, interval: 'hour' | 'day') =>
    getIntervalOptions(hours).find((option) => option.value === interval)?.isAvailable

  it('allows hourly for 14 days or less, and daily up to 400 bars', () => {
    expect(isAvailable(14 * 24, 'hour')).toBe(true)
    expect(isAvailable(15 * 24, 'hour')).toBe(false)
    expect(isAvailable(90 * 24, 'day')).toBe(true)
    expect(isAvailable(401 * 24, 'day')).toBe(false)
  })
})

describe('meter compatibility', () => {
  it('only combines meters with the same unit, kind and aggregation', () => {
    const compatible = getCompatibleMeters(catalog, compute_hours).map((meter) => meter.meter)
    expect(compatible).toEqual(
      expect.arrayContaining(['replica_compute_hours', 'branching_compute_hours'])
    )
    // Storage size is in bytes like egress, but it's a level, not a flow
    expect(getCompatibleMeters(catalog, egress).map((meter) => meter.meter)).not.toContain(
      'storage_size'
    )
  })
})

describe('SKU params', () => {
  it("writes the page meter's SKUs without their meter", () => {
    expect(parseSkuParam('uncached', 'egress')).toBe('egress:uncached')
    expect(parseSkuParam('replica_compute_hours:xl', 'compute_hours')).toBe(
      'replica_compute_hours:xl'
    )
    expect(toSkuParam('egress:uncached', 'egress')).toBe('uncached')
    expect(toSkuParam('replica_compute_hours:xl', 'compute_hours')).toBe('replica_compute_hours:xl')
  })
})

describe('resolveUsageMeterView', () => {
  it('opens an invoice deep link with its meter, SKU and range', () => {
    const view = resolveUsageMeterView(
      catalog,
      'egress',
      params({ sku: ['uncached'], from: '2026-10-16T00:00:00Z', to: '2026-11-16T00:00:00Z' })
    )
    expect(view).toMatchObject({
      skus: ['egress:uncached'],
      range: { from: '2026-10-16T00:00:00.000Z', to: '2026-11-16T00:00:00.000Z' },
      groupBy: 'breakdown',
      interval: 'day',
    })
    expect(getUsageSeriesRequest(view!)).toMatchObject({
      meters: ['egress'],
      skus: ['egress:uncached'],
      group_by: 'breakdown',
      limit: undefined,
    })
  })

  it('drops unknown or incompatible values instead of failing', () => {
    const view = resolveUsageMeterView(
      catalog,
      'egress',
      params({
        meters: ['storage_size', 'nope'],
        sku: ['unknown'],
        bk: ['storage', 'nope'],
        group: 'resource',
        interval: 'hour',
      })
    )
    expect(view?.meters.map((meter) => meter.meter)).toEqual(['egress'])
    expect(view?.skus).toEqual([])
    expect(view?.breakdownKeys).toEqual(['storage'])
    expect(view?.groupBy).toBe('breakdown')
    // The default range is 30 days, too long for hourly bars
    expect(view?.interval).toBe('day')
  })

  it('groups compute meters by variant, and lists the top 20 when grouped by project', () => {
    const view = resolveUsageMeterView(
      catalog,
      'compute_hours',
      params({ meters: ['replica_compute_hours', 'branching_compute_hours'] })
    )
    expect(view?.meters.map((meter) => meter.meter)).toEqual([
      'compute_hours',
      'replica_compute_hours',
      'branching_compute_hours',
    ])
    expect(view?.groupBy).toBe('sku')

    const byProject = resolveUsageMeterView(catalog, 'compute_hours', params({ group: 'project' }))
    expect(getUsageSeriesRequest(byProject!).limit).toBe(20)
  })

  it('only allows the cumulative view for meters summed over time', () => {
    expect(resolveUsageMeterView(catalog, 'egress', params({ cum: true }))?.isCumulative).toBe(true)
    const mau = resolveUsageMeterView(catalog, 'auth_mau', params({ cum: true }))
    expect(mau?.canShowCumulative).toBe(false)
    expect(mau?.isCumulative).toBe(false)
  })

  it('returns null for meters missing from the catalog', () => {
    expect(resolveUsageMeterView(catalog, 'nope', params())).toBeNull()
  })
})

describe('variant narrowing and suggestions', () => {
  it('names a view narrowed to one variant after it and offers the other variants first', () => {
    const view = resolveUsageMeterView(catalog, 'egress', params({ sku: ['uncached'] }))

    expect(view?.title).toBe('Egress (uncached)')
    expect(view?.narrowedSku).toBe('uncached')
    expect(view?.suggestions[0]).toEqual({
      type: 'sku',
      value: 'egress:cached',
      label: 'Cached egress',
      sentenceLabel: 'cached egress',
      isRelated: true,
    })
    // Compatible meters of other services are offered too, but not as related
    expect(
      view?.suggestions.filter((suggestion) => suggestion.type === 'meter').map((s) => s.isRelated)
    ).not.toContain(true)
  })

  it("isn't narrowed with every variant, or with several meters", () => {
    expect(resolveUsageMeterView(catalog, 'egress', params())?.narrowedSku).toBeNull()
    expect(
      resolveUsageMeterView(
        catalog,
        'compute_hours',
        params({ sku: ['micro'], meters: ['replica_compute_hours'] })
      )?.narrowedSku
    ).toBeNull()
  })

  it('offers meters of the same service before the rest', () => {
    const view = resolveUsageMeterView(catalog, 'compute_hours', params())
    const related = view?.suggestions.filter((suggestion) => suggestion.isRelated)

    expect(related?.map((suggestion) => suggestion.value)).toEqual([
      'replica_compute_hours',
      'branching_compute_hours',
    ])
    expect(view?.suggestions.slice(0, 2)).toEqual(related)
  })

  it('only qualifies meters that have variants', () => {
    expect(getVariantName(egress, 'cached')).toBe('Egress (cached)')
    expect(getVariantName(auth_mau, 'default')).toBe(auth_mau.display_name)
  })
})

describe('getChartTitle', () => {
  it('names the interval, or cumulative, and the grouping', () => {
    const view = resolveUsageMeterView(catalog, 'egress', params())
    if (!view) throw new Error('Missing egress view')

    expect(getChartTitle(view)).toBe('Daily usage by source')
    expect(getChartTitle({ ...view, interval: 'hour' })).toBe('Hourly usage by source')
    expect(getChartTitle({ ...view, isCumulative: true })).toBe('Cumulative usage by source')
  })
})

describe('getDayAxisTicks', () => {
  const days = (start: string, count: number) =>
    Array.from({ length: count }, (_, idx) =>
      new Date(Date.parse(start) + idx * 24 * 60 * 60 * 1000).toISOString()
    )

  it('labels every other day, the last day, and the month where it changes', () => {
    const times = days('2026-11-16T00:00:00.000Z', 16)
    const { ticks, labels } = getDayAxisTicks(times, 8)

    expect(ticks.map((t) => labels.get(t))).toEqual([
      '16 Nov',
      '18',
      '20',
      '22',
      '24',
      '26',
      '28',
      '30',
      '1 Dec',
    ])
  })

  it('labels every day when there are few', () => {
    const { ticks } = getDayAxisTicks(days('2026-11-29T00:00:00.000Z', 3), 8)
    expect(ticks).toHaveLength(3)
  })

  it('handles an empty range', () => {
    expect(getDayAxisTicks([], 8).ticks).toEqual([])
  })
})

describe('getCustomRange', () => {
  it('covers whole UTC days and clamps the end to the watermark', () => {
    expect(
      getCustomRange(new Date(2026, 10, 16), new Date(2026, 11, 1), '2026-12-01T13:00:00.000Z')
    ).toEqual({ from: '2026-11-16T00:00:00.000Z', to: '2026-12-01T13:00:00.000Z' })
  })
})

describe('getMeterNameInSentence', () => {
  it('lowercases plain names and keeps product names', () => {
    expect(getMeterNameInSentence(egress)).toBe('egress')
    expect(getMeterNameInSentence(auth_mau)).toBe('monthly active users')
    expect(getMeterNameInSentence(catalog.function_invocations)).toBe('Edge Function invocations')
  })
})

describe('sortTableRows', () => {
  const rows = [
    { label: 'beta', value: 1 },
    { label: 'alpha', value: 3 },
  ]

  it('sorts by usage or by name', () => {
    expect(sortTableRows(rows, { column: 'usage', direction: 'desc' })[0].label).toBe('alpha')
    expect(sortTableRows(rows, { column: 'name', direction: 'desc' })[0].label).toBe('beta')
  })
})
