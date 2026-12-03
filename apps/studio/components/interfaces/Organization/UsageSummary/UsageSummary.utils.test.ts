import { describe, expect, it } from 'vitest'

import {
  formatMeterValue,
  formatQuotaUse,
  getCycleProgress,
  getLineContext,
  getLineLabel,
  getLineMeterUrl,
  getQuotaCardBars,
  getQuotaCardNote,
  getQuotaCardSubtitle,
  getQuotaChipLabel,
  getQuotaStatus,
  getServiceGroups,
  getSummaryCardValues,
  getUsageQualifier,
  sortQuotaLines,
} from './UsageSummary.utils'
import { MOCK_METER_CATALOG as catalog } from '@/data/usage-insights/usage-insights.mock'
import type { UsageSummaryLine } from '@/data/usage-insights/usage-insights.types'
import { getMockUsageSummary } from '@/data/usage-insights/usage-summary.mock'

const GIB = 1024 ** 3
const MIB = 1024 ** 2

const line = (overrides: Partial<UsageSummaryLine>): UsageSummaryLine => ({
  meter: 'egress',
  sku: 'uncached',
  skus_in_use: ['uncached'],
  value: 0,
  quota: null,
  quota_note: null,
  cost: null,
  not_charged_reason: null,
  project_count: 1,
  projects: [],
  top_breakdown: null,
  daily: [],
  growth_per_day: null,
  ...overrides,
})

const quota = (used: number, amount = 100) => ({
  amount,
  scope: 'organization' as const,
  used,
  used_up_at: null,
})

describe('formatting from the catalog', () => {
  it('divides by the display divisor and appends the display unit', () => {
    expect(formatMeterValue(412.6 * GIB, catalog.egress)).toBe('412.6 GB')
    expect(formatMeterValue(431 * MIB, catalog.database_size)).toBe('431 MB')
    expect(formatMeterValue(0.31 * GIB, catalog.storage_size)).toBe('0.31 GB')
    expect(formatMeterValue(38_214, catalog.auth_mau)).toBe('38,214 users')
  })

  it('abbreviates millions', () => {
    expect(formatMeterValue(3_410_000, catalog.function_invocations)).toBe('3.41M invocations')
    expect(formatMeterValue(1_200_000, catalog.realtime_messages)).toBe('1.2M messages')
  })

  it('writes quota use as a share of the quota', () => {
    expect(formatQuotaUse({ used: 1.6504, amount: 250 * GIB }, catalog.egress)).toBe(
      '165% of 250 GB'
    )
    expect(getQuotaChipLabel({ used: 0.862 })).toBe('86% · near quota')
    expect(getQuotaChipLabel({ used: 1.36 })).toBe('136% · over quota')
    expect(getQuotaChipLabel({ used: 0.42 })).toBe('42%')
  })

  it('qualifies values that are not running totals', () => {
    expect(getUsageQualifier(catalog.egress)).toBeNull()
    expect(getUsageQualifier(catalog.storage_size)).toBe('current')
    expect(getUsageQualifier(catalog.realtime_peak_connections)).toBe('peak')
    expect(getUsageQualifier(catalog.auth_mau)).toBe('latest')
  })
})

describe('quota status', () => {
  it('is near from 80% and over past 100%', () => {
    expect(getQuotaStatus(null)).toBeNull()
    expect(getQuotaStatus({ used: 0.79 })).toBe('within')
    expect(getQuotaStatus({ used: 0.8 })).toBe('near')
    expect(getQuotaStatus({ used: 1 })).toBe('near')
    expect(getQuotaStatus({ used: 1.01 })).toBe('over')
  })
})

describe('line items', () => {
  it('qualifies the name with the SKU only when the meter has several', () => {
    expect(getLineLabel({ sku: 'uncached' }, catalog.egress)).toBe('Egress (uncached)')
    expect(getLineLabel({ sku: 'default' }, catalog.function_invocations)).toBe(
      'Edge Function invocations'
    )
    expect(getLineLabel({ sku: null }, catalog.compute_hours)).toBe('Compute hours')
  })

  it('describes each line with its variants, breakdown or projects', () => {
    const project = (name: string, share: number) => ({ ref: name, name, value: 0, share })
    expect(
      getLineContext(
        line({
          meter: 'compute_hours',
          sku: null,
          skus_in_use: ['micro', 'small', 'large'],
          project_count: 4,
        }),
        catalog.compute_hours
      )
    ).toBe('4 projects · Micro, Small, Large')
    expect(
      getLineContext(
        line({
          projects: [project('storefront-prod', 0.46)],
          project_count: 5,
          top_breakdown: { key: 'storage', share: 0.54 },
        }),
        catalog.egress
      )
    ).toBe('Mostly storage egress · storefront-prod')
    expect(
      getLineContext(
        line({
          meter: 'logs_ingested',
          sku: 'default',
          projects: [project('storefront-prod', 0.48)],
          project_count: 6,
        }),
        catalog.logs_ingested
      )
    ).toBe('storefront-prod 48% · 5 more projects')
  })

  it('links to the meter page with the SKU and the cycle up to the watermark', () => {
    const summary = {
      cycle: {
        start: '2026-11-16T00:00:00.000Z',
        end: '2026-12-16T00:00:00.000Z',
        is_current: true,
      },
      data_through: '2026-12-01T13:00:00.000Z',
    }
    expect(getLineMeterUrl('acme', { meter: 'egress', sku: 'uncached' }, summary)).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-11-16T00:00:00.000Z&to=2026-12-01T13:00:00.000Z'
    )
    expect(getLineMeterUrl('acme', { meter: 'compute_hours', sku: null }, summary)).toBe(
      '/org/acme/usage/compute_hours?from=2026-11-16T00:00:00.000Z&to=2026-12-01T13:00:00.000Z'
    )
  })
})

describe('paid summary', () => {
  const hint = { planId: 'pro' as const, planName: 'Pro', isSpendCapEnabled: false }

  it('fills the three summary cards', async () => {
    const summary = await getMockUsageSummary({}, hint)
    expect(getSummaryCardValues(summary, catalog)).toEqual({
      total: 177.57,
      overCount: 4,
      overage: 20.85,
      nearCount: 1,
      largestDriver: {
        label: 'Compute',
        cost: expect.closeTo(107.83, 2),
        share: expect.closeTo(0.575, 3),
      },
    })
  })

  it('groups line items by service, highest subtotal first, credits under their service', async () => {
    const summary = await getMockUsageSummary({}, hint)
    const groups = getServiceGroups(summary.lines, summary.credits, catalog)
    expect(groups.map((group) => group.label).slice(0, 3)).toEqual([
      'Compute',
      'Add-ons',
      'Networking',
    ])
    const compute = groups[0]
    expect(compute.credits.map((credit) => credit.amount)).toEqual([-10])
    expect(compute.subtotal).toBeCloseTo(97.83, 2)
    // Totals add up to the estimated usage charges
    expect(groups.reduce((total, group) => total + group.subtotal, 0)).toBeCloseTo(177.57, 2)
  })
})

describe('Free plan quota cards', () => {
  it('sorts over quota first, then by share of quota used', () => {
    const lines = [
      line({ meter: 'auth_mau', quota: quota(0.02) }),
      line({ meter: 'storage_size', quota: quota(0.86) }),
      line({ meter: 'egress', quota: quota(1.36) }),
      line({ meter: 'logs_queried', quota: quota(0.31) }),
      line({ meter: 'function_invocations', quota: null }),
    ]
    expect(sortQuotaLines(lines).map((entry) => entry.meter)).toEqual([
      'egress',
      'storage_size',
      'logs_queried',
      'auth_mau',
    ])
  })

  it('describes each card by the meter kind', () => {
    const org = { scope: 'organization' as const }
    expect(getQuotaCardSubtitle(catalog.egress, org)).toBe('Running total this cycle')
    expect(getQuotaCardSubtitle(catalog.storage_size, org)).toBe('Current size')
    expect(getQuotaCardSubtitle(catalog.database_size, { scope: 'project' })).toBe(
      'Current size, per project'
    )
    expect(getQuotaCardSubtitle(catalog.realtime_peak_connections, org)).toBe(
      'Highest peak this cycle'
    )
    expect(getQuotaCardSubtitle(catalog.auth_mau, org)).toBe('Distinct users this cycle')
  })

  it('notes when the quota was used up, and how projects split it', async () => {
    const summary = await getMockUsageSummary(
      {},
      { planId: 'free', planName: 'Free', isSpendCapEnabled: false }
    )
    const egress = summary.lines.find(
      (entry) => entry.meter === 'egress' && entry.sku === 'uncached'
    )
    const database = summary.lines.find((entry) => entry.meter === 'database_size')
    expect(getQuotaCardNote(egress!, catalog.egress)).toBe(
      'Quota used up 29 Nov · habit-tracker 91%, recipe-box 9%'
    )
    expect(getQuotaCardNote(database!, catalog.database_size)).toBe(
      'recipe-box is at 114 MB (23%) · Growing about 5.7 MB a day'
    )
  })

  it('has one slot per day of the cycle, with empty future days', () => {
    const cycle = { start: '2026-11-22T00:00:00.000Z', end: '2026-12-22T00:00:00.000Z' }
    const daily = [3, 4.5, 6].map((value, idx) => ({
      t: `2026-11-2${2 + idx}T00:00:00.000Z`,
      value,
    }))
    const bars = getQuotaCardBars({ daily, quota: quota(1.2, 5) }, cycle)
    expect(bars).toHaveLength(30)
    expect(bars.slice(0, 4).map((bar) => bar.status)).toEqual(['within', 'near', 'over', null])
  })

  it('counts the day of the cycle the watermark falls in', () => {
    const cycle = { start: '2026-11-22T00:00:00.000Z', end: '2026-12-22T00:00:00.000Z' }
    expect(getCycleProgress(cycle, '2026-12-01T13:00:00.000Z')).toEqual({ day: 10, days: 30 })
  })
})
