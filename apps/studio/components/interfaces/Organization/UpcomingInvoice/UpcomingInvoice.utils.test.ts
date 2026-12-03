import { describe, expect, test } from 'vitest'

import {
  getBreakdownBars,
  getChartLines,
  getCostChartRows,
  getProjectedNote,
  getProjectionBar,
  getProjectionBarAriaLabel,
  getQuotaBadge,
  getTodayKey,
  groupUpcomingLineItems,
  NOT_ENOUGH_DATA,
} from './UpcomingInvoice.utils'
import { buildMockUpcomingInvoice } from '@/data/usage-insights/upcoming-invoice.mock'
import type {
  UpcomingBreakdownDay,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'

const PRO: MockOrganizationHint = { planId: 'pro', planName: 'Pro', isSpendCapEnabled: false }
const invoice = buildMockUpcomingInvoice(PRO)
const usageLines = invoice.line_items.filter(
  (item): item is UpcomingUsageLineItem => item.type === 'usage'
)
const getLine = (id: string) => {
  const line = usageLines.find((item) => item.id === id)
  if (!line) throw new Error(`Missing mock line ${id}`)
  return line
}

describe('groupUpcomingLineItems', () => {
  test('sorts charged lines by projected amount and sets aside lines within quota', () => {
    const { fixed, usage, withinQuota, credits } = groupUpcomingLineItems(invoice.line_items)
    const projectedCosts = usage.map((line) => line.projection?.cost.point ?? 0)

    expect(fixed).toHaveLength(1)
    expect(credits).toHaveLength(1)
    expect(projectedCosts).toEqual([...projectedCosts].sort((a, b) => b - a))
    expect(withinQuota.map((line) => line.id).sort()).toEqual(
      [
        'up_auth_mau',
        'up_egress_cached',
        'up_realtime_messages',
        'up_realtime_peak_connections',
        'up_storage_size',
      ].sort()
    )
  })
})

describe('getQuotaBadge', () => {
  const egress = getLine('up_egress_uncached')
  const included = egress.included_quantity ?? 0

  test('is "over" once usage passed the included quantity', () => {
    expect(getQuotaBadge(egress)).toBe('over')
  })

  test('is "projected_over" when only the projection passes it', () => {
    expect(getQuotaBadge({ ...egress, quantity: included / 2 })).toBe('projected_over')
  })

  test('is null within quota or without one', () => {
    expect(getQuotaBadge(getLine('up_storage_size'))).toBeNull()
    expect(getQuotaBadge({ ...egress, included_quantity: undefined })).toBeNull()
  })
})

describe('getProjectedNote', () => {
  test('describes how sure each projection is', () => {
    expect(getProjectedNote(getLine('up_compute_primary'))).toBe('if nothing changes')
    expect(getProjectedNote(getLine('up_egress_uncached'))).toMatch(/^likely \$[\d.]+–\$[\d.]+$/)
    expect(getProjectedNote({ ...getLine('up_egress_uncached'), projection: null })).toBe(
      NOT_ENOUGH_DATA
    )
    expect(
      getProjectedNote({ ...getLine('up_egress_uncached'), not_charged_reason: 'spend_cap' })
    ).toBe('Projected to go over · not charged')
  })
})

describe('getCostChartRows', () => {
  const lines = getChartLines(usageLines)

  test('leaves out lines with no cost so far or projected', () => {
    expect(lines.map((line) => line.id)).not.toContain('up_storage_size')
  })

  test('cumulative rows end at the projected usage total and range', () => {
    const rows = getCostChartRows(lines, { mode: 'cumulative', dataThrough: invoice.data_through })
    const last = rows[rows.length - 1]
    const projected = invoice.totals.projected

    expect(rows).toHaveLength(30)
    expect(last.total.point).toBeCloseTo(projected?.usage.point ?? 0, 1)
    expect(last.total.low).toBeCloseTo(projected?.usage.low ?? 0, 1)
    expect(last.total.high).toBeCloseTo(projected?.usage.high ?? 0, 1)
    expect(last.range?.[0]).toBeCloseTo(last.total.point - last.total.low)
  })

  test('days before today are actual only, today and later are projected', () => {
    const rows = getCostChartRows(lines, { mode: 'daily', dataThrough: invoice.data_through })
    const todayKey = getTodayKey(rows, invoice.data_through)
    const todayIdx = rows.findIndex((row) => row.t === todayKey)

    expect(todayKey).toBe('2026-12-01T00:00:00.000Z')
    expect(rows.slice(0, todayIdx).every((row) => !row.isProjected && !row.range)).toBe(true)
    expect(rows.slice(todayIdx).every((row) => row.isProjected && row.range)).toBe(true)
    expect(Object.values(rows[0].projected).every((value) => value === 0)).toBe(true)
  })

  test('nothing is projected without enough data', () => {
    const early = buildMockUpcomingInvoice(PRO, { dataThrough: '2026-11-18T13:00:00.000Z' })
    const earlyLines = early.line_items.filter(
      (item): item is UpcomingUsageLineItem => item.type === 'usage'
    )
    const rows = getCostChartRows(getChartLines(earlyLines), {
      mode: 'daily',
      dataThrough: early.data_through,
    })

    expect(rows.some((row) => row.isProjected)).toBe(false)
  })
})

describe('getBreakdownBars', () => {
  const range = (point: number, low: number, high: number) => ({ point, low, high })
  const days: UpcomingBreakdownDay[] = [
    { t: 'd1', actual: { usage: 4, cost: 0 }, projected: null },
    {
      t: 'd2',
      actual: { usage: 8, cost: 0 },
      projected: { usage: range(9, 8.5, 9.5), cost: range(0, 0, 0) },
    },
    { t: 'd3', actual: null, projected: { usage: range(14, 12, 16), cost: range(4, 2, 6) } },
    { t: 'd4', actual: null, projected: null },
  ]

  test('splits usage at the included quantity, solid so far and hatched after', () => {
    expect(getBreakdownBars(days, { metric: 'usage', included: 10 })).toEqual([
      { t: 'd1', within: 4, over: 0, projectedWithin: 0, projectedOver: 0 },
      { t: 'd2', within: 8, over: 0, projectedWithin: 1, projectedOver: 0, range: [0.5, 0.5] },
      { t: 'd3', within: 8, over: 0, projectedWithin: 2, projectedOver: 4, range: [2, 2] },
      { t: 'd4', within: 0, over: 0, projectedWithin: 0, projectedOver: 0 },
    ])
  })

  test('cost bars are not split at the quota', () => {
    const bars = getBreakdownBars(days, { metric: 'cost', included: 10 })
    expect(bars[2]).toEqual({
      t: 'd3',
      within: 0,
      over: 0,
      projectedWithin: 4,
      projectedOver: 0,
      range: [2, 2],
    })
  })
})

describe('getProjectionBar', () => {
  test('scales so far, the projection and the range to the range high', () => {
    const bar = getProjectionBar(invoice)

    expect(bar.soFar).toBeCloseTo(202.57 / 408.71)
    expect(bar.projected).toBeCloseTo(398.12 / 408.71)
    expect(bar.range).toEqual({ low: 389.73 / 408.71, high: 1 })
    expect(getProjectionBarAriaLabel(invoice)).toBe(
      'So far $202.57. Projected ≈ $398.12, likely between $389.73 and $408.71.'
    )
  })

  test('has no projection without enough data', () => {
    const early = buildMockUpcomingInvoice(PRO, { dataThrough: '2026-11-18T13:00:00.000Z' })

    expect(getProjectionBar(early)).toMatchObject({ soFar: 1, projected: null, range: null })
    expect(getProjectionBarAriaLabel(early)).toContain(NOT_ENOUGH_DATA)
  })
})
