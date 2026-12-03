import { describe, expect, test } from 'vitest'

import { buildMockUpcomingInvoice, buildMockUpcomingLineBreakdown } from './upcoming-invoice.mock'
import type { UpcomingUsageLineItem } from './usage-insights.types'
import type { MockOrganizationHint } from './usage-summary.mock'

const PRO: MockOrganizationHint = { planId: 'pro', planName: 'Pro', isSpendCapEnabled: false }

const usageLines = (hint: MockOrganizationHint) =>
  buildMockUpcomingInvoice(hint).line_items.filter(
    (item): item is UpcomingUsageLineItem => item.type === 'usage'
  )

describe('buildMockUpcomingInvoice', () => {
  test('matches the spec figures for acme-corp', () => {
    const invoice = buildMockUpcomingInvoice(PRO)

    expect(invoice.complete_days).toBe(15)
    expect(invoice.totals).toEqual({
      fixed: 25,
      usage: 187.57,
      credits: -10,
      total: 202.57,
      projected: {
        usage: expect.objectContaining({ point: 383.12 }),
        total: { point: 398.12, low: 389.73, high: 408.71 },
      },
    })
  })

  test('keeps storage, MAU, cached egress and Realtime within their quotas', () => {
    const within = usageLines(PRO)
      .filter((line) => line.amount === 0 && (line.projection?.cost.point ?? 0) === 0)
      .map((line) => line.id)

    expect(within).toEqual(
      expect.arrayContaining([
        'up_storage_size',
        'up_auth_mau',
        'up_egress_cached',
        'up_realtime_messages',
        'up_realtime_peak_connections',
      ])
    )
  })

  test('projects nothing before 3 complete days', () => {
    const invoice = buildMockUpcomingInvoice(PRO, { dataThrough: '2026-11-18T13:00:00.000Z' })

    expect(invoice.totals.projected).toBeNull()
    expect(
      invoice.line_items.every((item) => item.type !== 'usage' || item.projection === null)
    ).toBe(true)
  })

  test('with the spend cap on, capped overage is $0 and uncapped lines are projected normally', () => {
    const capped = usageLines({ ...PRO, isSpendCapEnabled: true })
    const uncapped = usageLines(PRO)
    const egress = capped.find((line) => line.id === 'up_egress_uncached')
    const compute = capped.find((line) => line.id === 'up_compute_primary')

    expect(egress?.not_charged_reason).toBe('spend_cap')
    expect(egress?.amount).toBe(0)
    expect(egress?.projection?.cost.point).toBe(0)
    expect(compute?.not_charged_reason).toBeNull()
    expect(compute?.projection).toEqual(
      uncapped.find((line) => line.id === 'up_compute_primary')?.projection
    )
  })

  test('throws for the Free plan, which has no usage charges', () => {
    expect(() =>
      buildMockUpcomingInvoice({ planId: 'free', planName: 'Free', isSpendCapEnabled: true })
    ).toThrow()
  })
})

describe('buildMockUpcomingLineBreakdown', () => {
  test('covers the full period and limits the projects', () => {
    const breakdown = buildMockUpcomingLineBreakdown(PRO, {
      lineId: 'up_function_invocations',
      limit: 1,
    })

    expect(breakdown.days).toHaveLength(30)
    expect(breakdown.projects).toHaveLength(1)
    expect(breakdown.others?.count).toBeGreaterThan(0)
  })
})
