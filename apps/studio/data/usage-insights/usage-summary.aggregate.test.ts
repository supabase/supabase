import { describe, expect, it } from 'vitest'

import { MOCK_METER_CATALOG as catalog } from './usage-insights.mock'
import {
  getCycleDays,
  getDailyCosts,
  getQuotaDailyCosts,
  getQuotaUsedUpAt,
  sum,
} from './usage-summary.aggregate'
import {
  getMockUsageCosts,
  getMockUsageSummary,
  type MockOrganizationHint,
} from './usage-summary.mock'

const PRO: MockOrganizationHint = { planId: 'pro', planName: 'Pro', isSpendCapEnabled: false }
const PRO_SPEND_CAP: MockOrganizationHint = { ...PRO, isSpendCapEnabled: true }
const FREE: MockOrganizationHint = { planId: 'free', planName: 'Free', isSpendCapEnabled: true }

const CYCLE = { start: '2026-11-16T00:00:00.000Z', end: '2026-12-16T00:00:00.000Z' }
const days = (hours: number[]) =>
  hours.map((dayHours, idx) => ({ t: `2026-11-${16 + idx}T00:00:00.000Z`, hours: dayHours }))

describe('getCycleDays', () => {
  it('lists the days up to the watermark, the last one partial', () => {
    const cycleDays = getCycleDays(CYCLE, '2026-12-01T13:00:00.000Z')
    expect(cycleDays).toHaveLength(16)
    expect(cycleDays[0]).toEqual({ t: '2026-11-16T00:00:00.000Z', hours: 24 })
    expect(cycleDays[15]).toEqual({ t: '2026-12-01T00:00:00.000Z', hours: 13 })
  })

  it('stops at the cycle end for past cycles', () => {
    const past = { start: '2026-10-16T00:00:00.000Z', end: '2026-11-16T00:00:00.000Z' }
    expect(getCycleDays(past, '2026-12-01T13:00:00.000Z')).toHaveLength(31)
  })
})

describe('daily costs', () => {
  it('charges quota meters only for the overage accrued each day', () => {
    // Running totals 10, 20, 30, 40 against a quota of 25
    expect(getQuotaDailyCosts([10, 20, 30, 40], 25, 2)).toEqual([0, 0, 10, 20])
  })

  it('charges hourly-priced meters in proportion to usage', () => {
    const compute = catalog.compute_hours
    const pricing = { mode: 'usage', rate: 0.5 } as const
    expect(getDailyCosts(compute, days([24, 24, 13]), [24, 48, 61], pricing)).toEqual([12, 12, 6.5])
  })

  it('bills levels per unit-hour, over the quota when there is one', () => {
    const disk = catalog.disk_size
    expect(getDailyCosts(disk, days([24, 13]), [40, 42], { mode: 'usage', rate: 1 })).toEqual([
      960, 546,
    ])
    expect(
      getDailyCosts(disk, days([24, 13]), [40, 42], { mode: 'quota', quota: 41, rate: 1 })
    ).toEqual([0, 13])
  })

  it('charges peak meters once, when the running peak passes the quota', () => {
    const peaks = catalog.realtime_peak_connections
    const pricing = { mode: 'quota', quota: 250, rate: 1 } as const
    expect(getDailyCosts(peaks, days([24, 24, 24, 24]), [100, 300, 200, 600], pricing)).toEqual([
      0, 50, 0, 300,
    ])
  })
})

describe('getQuotaUsedUpAt', () => {
  it('returns the first day whose value reached the quota', () => {
    const egress = catalog.egress
    expect(getQuotaUsedUpAt(egress, days([24, 24, 24]), [4, 5, 6], 5)).toBe(
      '2026-11-17T00:00:00.000Z'
    )
    expect(getQuotaUsedUpAt(egress, days([24, 24]), [1, 2], 5)).toBeNull()
  })

  it('reads the running peak for peak meters', () => {
    const peaks = catalog.realtime_peak_connections
    expect(getQuotaUsedUpAt(peaks, days([24, 24, 24]), [100, 300, 200], 250)).toBe(
      '2026-11-17T00:00:00.000Z'
    )
  })
})

describe('mock usage summary', () => {
  const findLine = (
    summary: Awaited<ReturnType<typeof getMockUsageSummary>>,
    meter: string,
    sku: string | null
  ) => summary.lines.find((line) => line.meter === meter && line.sku === sku)

  it("matches the paid spec's figures", async () => {
    const summary = await getMockUsageSummary({}, PRO)
    expect(summary.totals).toEqual({ before_credits: 187.57, credits: -10, total: 177.57 })

    const egress = findLine(summary, 'egress', 'uncached')
    expect(egress?.cost).toBe(14.63)
    expect(egress?.quota?.used_up_at).toBe('2026-11-26T00:00:00.000Z')
    expect(findLine(summary, 'logs_ingested', 'default')?.quota?.used_up_at).toBe(
      '2026-11-22T00:00:00.000Z'
    )
    expect(findLine(summary, 'function_invocations', 'default')?.cost).toBe(2.82)
    expect(findLine(summary, 'image_transformations', 'default')?.quota?.used_up_at).toBe(
      '2026-11-29T00:00:00.000Z'
    )
    expect(findLine(summary, 'compute_hours', null)?.cost).toBe(74.29)
    expect(findLine(summary, 'disk_size', 'gp3_extra')?.cost).toBe(2.68)
  })

  it("doesn't charge over-quota usage with the spend cap on", async () => {
    const summary = await getMockUsageSummary({}, PRO_SPEND_CAP)
    const egress = findLine(summary, 'egress', 'uncached')
    expect(egress).toMatchObject({ cost: 0, not_charged_reason: 'spend_cap' })
    // Compute and add-ons are always billed
    expect(findLine(summary, 'compute_hours', null)?.cost).toBe(74.29)
  })

  it('reports the Free plan without costs', async () => {
    const summary = await getMockUsageSummary({}, FREE)
    expect(summary.totals).toBeNull()
    expect(summary.lines.every((line) => line.cost === null)).toBe(true)
    expect(findLine(summary, 'egress', 'uncached')?.quota?.used_up_at).toBe(
      '2026-11-29T00:00:00.000Z'
    )
    expect(findLine(summary, 'database_size', 'default')?.quota).toMatchObject({
      scope: 'project',
      used: 431 / 500,
    })
  })

  it('splits daily costs so they add up to the line costs', async () => {
    const costs = await getMockUsageCosts({ group_by: 'service' }, PRO)
    const total = sum(costs.series.map((group) => group.total))
    expect(total).toBeCloseTo(187.57, 1)
    expect(costs.series[0]).toMatchObject({ key: 'compute', label: 'Compute' })
  })

  it('lists the top 8 projects and rolls the rest into Other', async () => {
    const costs = await getMockUsageCosts({ group_by: 'project' }, PRO)
    expect(costs.series.length).toBeLessThanOrEqual(8)
    expect(costs.series.map((group) => group.sub_label)).toContain('Branch of storefront-prod')
    const total = sum(costs.series.map((group) => group.total)) + (costs.other?.total ?? 0)
    expect(total).toBeCloseTo(187.57, 1)
  })
})
