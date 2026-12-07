import { describe, expect, it } from 'vitest'

import {
  formatMeterValue,
  getQuotaLineContext,
  getQuotaSparkline,
  getQuotaStatus,
  getQuotaStatusGroups,
  isLineOverNearOrCharged,
  isLineOverOrNear,
} from './UsageSummary.utils'
import type {
  MeterCatalog,
  MeterCatalogEntry,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

const meter = (overrides: Partial<MeterCatalogEntry>) =>
  ({
    meter: 'egress',
    display_name: 'Egress',
    display_unit: 'GB',
    display_divisor: 1_000_000_000,
    kind: 'counter',
    display_aggregation: 'sum',
    unit: 'byte',
    ...overrides,
  }) as MeterCatalogEntry

const catalog = {
  egress: meter({}),
  db_size: meter({
    meter: 'db_size',
    display_name: 'Database size',
    display_aggregation: 'last',
    display_unit: 'MB',
    display_divisor: 1_000_000,
  }),
  peak: meter({
    meter: 'peak',
    kind: 'gauge_max',
    display_unit: 'connections',
    display_divisor: 1,
  }),
} as unknown as MeterCatalog

const day = (idx: number) => `2026-11-${String(22 + idx).padStart(2, '0')}T00:00:00.000Z`

const line = (overrides: Partial<UsageSummaryLine> & { used?: number }): UsageSummaryLine => {
  const { used = 0.5, ...rest } = overrides
  return {
    meter: 'egress',
    sku: null,
    skus_in_use: [],
    value: used * 5_000_000_000,
    quota: { amount: 5_000_000_000, scope: 'organization', used, used_up_at: null },
    quota_note: null,
    cost: null,
    not_charged_reason: null,
    project_count: 1,
    projects: [],
    top_breakdown: null,
    daily: [],
    days: [],
    growth_per_day: null,
    ...rest,
  }
}

describe('getQuotaStatus', () => {
  it('is near from 80% and over above 100%', () => {
    expect(getQuotaStatus({ used: 0.79 })).toBe('within')
    expect(getQuotaStatus({ used: 0.8 })).toBe('near')
    expect(getQuotaStatus({ used: 1 })).toBe('near')
    expect(getQuotaStatus({ used: 1.01 })).toBe('over')
    expect(getQuotaStatus(null)).toBeNull()
  })
})

describe('getQuotaStatusGroups', () => {
  const lines = [
    line({ used: 0.3 }),
    line({ used: 1.36 }),
    line({ used: 0.86 }),
    line({ used: 0.9 }),
    line({ used: 0.5 }),
    line({ used: 1.1 }),
    line({ meter: 'unknown', used: 2 }),
    line({ quota: null }),
  ]

  it('groups by status in the order over, close, within', () => {
    const groups = getQuotaStatusGroups(lines, catalog)
    expect(groups.map((group) => group.status)).toEqual(['over', 'near', 'within'])
    expect(groups.map((group) => group.lines.length)).toEqual([2, 2, 2])
  })

  it('sorts each group by share used, highest first', () => {
    const [over, near, within] = getQuotaStatusGroups(lines, catalog)
    expect(over.lines.map((item) => item.quota?.used)).toEqual([1.36, 1.1])
    expect(near.lines.map((item) => item.quota?.used)).toEqual([0.9, 0.86])
    expect(within.lines.map((item) => item.quota?.used)).toEqual([0.5, 0.3])
  })
})

describe('the issues filters', () => {
  it('free keeps lines over or near their quota', () => {
    expect(isLineOverOrNear(line({ used: 0.79 }))).toBe(false)
    expect(isLineOverOrNear(line({ used: 0.8 }))).toBe(true)
    expect(isLineOverOrNear(line({ used: 1.5 }))).toBe(true)
  })

  it('paid also keeps lines with a cost', () => {
    expect(isLineOverNearOrCharged(line({ used: 0.5, cost: 0 }))).toBe(false)
    expect(isLineOverNearOrCharged(line({ used: 0.85, cost: 0 }))).toBe(true)
    expect(isLineOverNearOrCharged(line({ quota: null, cost: 74.29 }))).toBe(true)
    expect(isLineOverNearOrCharged(line({ quota: null, cost: 0 }))).toBe(false)
  })
})

describe('getQuotaSparkline', () => {
  const cycle = { start: '2026-11-22T00:00:00.000Z', end: '2026-12-22T00:00:00.000Z' }
  const GB = 1_000_000_000

  it('has one slot per day of the cycle, with stubs for the days to come', () => {
    const daily = [0.21, 0.4, 6.4].map((value, idx) => ({ t: day(idx), value: value * GB }))
    const { bars } = getQuotaSparkline(line({ daily }), cycle)
    expect(bars).toHaveLength(30)
    expect(bars.slice(0, 3).map((bar) => bar.value)).toEqual([0.21 * GB, 0.4 * GB, 6.4 * GB])
    expect(bars.slice(3).every((bar) => bar.value === null && bar.status === null)).toBe(true)
  })

  it("colors each bar by that day's share of the quota", () => {
    const daily = [1, 4.2, 5.4].map((value, idx) => ({ t: day(idx), value: value * GB }))
    const { bars } = getQuotaSparkline(line({ daily }), cycle)
    expect(bars.slice(0, 3).map((bar) => bar.status)).toEqual(['within', 'near', 'over'])
  })

  it('scales to the larger of 125% of the quota and 108% of the highest value', () => {
    const low = [{ t: day(0), value: 1 * GB }]
    expect(getQuotaSparkline(line({ daily: low }), cycle).max).toBeCloseTo(5 * GB * 1.25)
    const high = [{ t: day(0), value: 10 * GB }]
    expect(getQuotaSparkline(line({ daily: high }), cycle).max).toBeCloseTo(10 * GB * 1.08)
  })

  it('draws neutral bars without a quota, scaled to 108% of the highest value', () => {
    const daily = [3, 5].map((value, idx) => ({ t: day(idx), value }))
    const { bars, max, quota } = getQuotaSparkline(line({ quota: null, daily }), cycle)
    expect(quota).toBe(0)
    expect(bars.slice(0, 2).map((bar) => bar.status)).toEqual([null, null])
    expect(bars.slice(0, 2).map((bar) => bar.value)).toEqual([3, 5])
    expect(max).toBeCloseTo(5 * 1.08)
  })

  it('draws the values of the line as given for every meter kind', () => {
    // Running peak: the line holds until the peak grows again
    const peak = line({
      meter: 'peak',
      value: 38,
      quota: { amount: 200, scope: 'organization', used: 0.19, used_up_at: null },
      daily: [10, 10, 38, 38].map((value, idx) => ({ t: day(idx), value })),
    })
    expect(
      getQuotaSparkline(peak, cycle)
        .bars.map((bar) => bar.value)
        .slice(0, 4)
    ).toEqual([10, 10, 38, 38])
  })
})

describe('getQuotaLineContext', () => {
  const projects = [
    { ref: 'a', name: 'habit-tracker', share: 0.91, value: 0 },
    { ref: 'b', name: 'recipe-box', share: 0.09, value: 0 },
  ] as UsageSummaryLine['projects']

  it('names the project split of running totals', () => {
    expect(getQuotaLineContext(line({ projects }), catalog.egress)).toBe(
      'Running total · habit-tracker 91%, recipe-box 9%'
    )
  })

  it('names the day of the peak', () => {
    const peak = line({
      meter: 'peak',
      value: 38,
      projects,
      daily: [10, 38, 38].map((value, idx) => ({ t: day(idx), value })),
    })
    expect(getQuotaLineContext(peak, catalog.peak)).toBe('Highest peak this cycle · 23 Nov')
  })

  it('names how fast a per-project level grows, without a split', () => {
    const level = line({
      meter: 'db_size',
      projects: projects.slice(0, 1),
      quota: { amount: 500_000_000, scope: 'project', used: 0.86, used_up_at: null },
      growth_per_day: 5_000_000,
    })
    expect(getQuotaLineContext(level, catalog.db_size)).toBe(
      'Current size, per project · growing about 5 MB a day'
    )
  })
})

describe('formatMeterValue', () => {
  it('uses the catalog unit and divisor', () => {
    expect(formatMeterValue(6_800_000_000, catalog.egress)).toBe('6.8 GB')
    expect(formatMeterValue(38, catalog.peak)).toBe('38 connections')
  })

  it('abbreviates millions', () => {
    expect(formatMeterValue(3_410_000, catalog.peak)).toBe('3.41M connections')
  })
})
