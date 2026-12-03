import { describe, expect, test } from 'vitest'

import {
  getProjectionMethod,
  getRateRange,
  percentile,
  projectLineItem,
  sumRanges,
  type ProjectLineItemInput,
} from './upcoming-invoice.projection'

// A 10-day period read up to midday on day 5: 4 complete days, 5.5 days remaining
const PERIOD = { start: '2026-11-01T00:00:00.000Z', end: '2026-11-11T00:00:00.000Z' }
const DATA_THROUGH = '2026-11-05T12:00:00.000Z'
const REMAINING = 5.5

const SUMMED = { kind: 'counter', display_aggregation: 'sum' } as const
const LEVEL = { kind: 'counter', display_aggregation: 'last' } as const
const CUMULATIVE = { kind: 'gauge_last', display_aggregation: 'last' } as const
const PEAK = { kind: 'gauge_max', display_aggregation: 'max' } as const

// Running totals of daily increments 10, 20, 30, 40 and a half day of 5
const SUMMED_DAILY = [10, 30, 60, 100, 105]

const project = (input: Partial<ProjectLineItemInput>) =>
  projectLineItem({
    meter: SUMMED,
    pricing: { mode: 'usage', rate: 1 },
    period: PERIOD,
    dataThrough: DATA_THROUGH,
    daily: SUMMED_DAILY,
    ...input,
  })

describe('percentile', () => {
  test('interpolates linearly between the closest ranks', () => {
    expect(percentile([4, 1, 3, 2], 0.5)).toBe(2.5)
    expect(percentile([4, 1, 3, 2], 0.25)).toBe(1.75)
    expect(percentile([4, 1, 3, 2], 0.75)).toBe(3.25)
    expect(percentile([7], 0.25)).toBe(7)
    expect(percentile([], 0.5)).toBe(0)
  })

  test('the rate range is the median with the 25th and 75th percentiles', () => {
    expect(getRateRange([10, 20, 30, 40])).toEqual({ point: 25, low: 17.5, high: 32.5 })
  })
})

describe('getProjectionMethod', () => {
  test('picks the method from the meter', () => {
    expect(getProjectionMethod({ ...SUMMED, billed_while_running: true })).toBe('running_rate')
    expect(getProjectionMethod({ ...LEVEL, billed_while_running: true })).toBe('running_rate')
    expect(getProjectionMethod(SUMMED)).toBe('daily_median')
    expect(getProjectionMethod(LEVEL)).toBe('level_change')
    expect(getProjectionMethod(CUMULATIVE)).toBe('increment_median')
    expect(getProjectionMethod(PEAK)).toBe('peak')
  })
})

describe('sumRanges', () => {
  test('sums points, lows and highs separately', () => {
    expect(
      sumRanges([
        { point: 10, low: 8, high: 12 },
        { point: 5, low: 5, high: 5 },
        { point: 1, low: 0.5, high: 3 },
      ])
    ).toEqual({ point: 16, low: 13.5, high: 20 })
  })
})

describe('projectLineItem', () => {
  test('variable counters grow by the median of complete days, with quartiles as the range', () => {
    const { soFar, projection } = project({ pricing: { mode: 'usage', rate: 2 } })

    expect(soFar).toEqual({ usage: 105, cost: 210 })
    expect(projection?.method).toBe('daily_median')
    expect(projection?.daily_rate).toEqual({ point: 25, low: 17.5, high: 32.5 })
    // c_end = c_now + rate × remaining, and the partial day is left out of the rate
    expect(projection?.usage).toEqual({
      point: 105 + 25 * REMAINING,
      low: 105 + 17.5 * REMAINING,
      high: 105 + 32.5 * REMAINING,
    })
    expect(projection?.cost).toEqual({ point: 485, low: 402.5, high: 567.5 })
  })

  test('hourly resources run at their current rate, with no range', () => {
    const { projection } = project({
      meter: { ...SUMMED, billed_while_running: true },
      pricing: { mode: 'usage', rate: 0.25 },
      daily: [48, 96, 144, 192, 216],
      running: { usagePerHour: 2, costPerHour: 0.5 },
    })

    expect(projection?.method).toBe('running_rate')
    expect(projection?.daily_rate).toEqual({ point: 48, low: 48, high: 48 })
    expect(projection?.usage.point).toBe(216 + 48 * REMAINING)
    // $54 so far, plus $0.50 an hour for the remaining 5.5 days
    expect(projection?.cost).toEqual({ point: 120, low: 120, high: 120 })
  })

  test('gauge_last meters grow by the median daily increment', () => {
    const { projection } = project({
      meter: CUMULATIVE,
      pricing: null,
      daily: [100, 250, 350, 500, 520],
    })

    expect(projection?.method).toBe('increment_median')
    expect(projection?.daily_rate).toEqual({ point: 125, low: 100, high: 150 })
    expect(projection?.usage.point).toBe(520 + 125 * REMAINING)
    expect(projection?.cost.point).toBe(0)
  })

  test('levels change by the median daily change and are billed per unit-hour', () => {
    const { soFar, projection } = project({
      meter: LEVEL,
      daily: [10, 12, 13, 16, 16],
    })

    // The first day has no previous level, so the changes are 2, 1 and 3
    expect(projection?.method).toBe('level_change')
    expect(projection?.daily_rate).toEqual({ point: 2, low: 1.5, high: 2.5 })
    expect(projection?.usage.point).toBe(16 + 2 * REMAINING)
    // 4 days and 12 hours of levels so far, then the level integrated over the remaining time
    expect(soFar.cost).toBe((10 + 12 + 13 + 16) * 24 + 16 * 12)
    expect(projection?.cost.point).toBeCloseTo(soFar.cost + 24 * (16 * REMAINING + REMAINING ** 2))
  })

  test('gauge_max meters stay at the peak so far', () => {
    const { soFar, projection } = project({
      meter: PEAK,
      pricing: { mode: 'quota', quota: 6, rate: 1 },
      daily: [5, 9, 7, 8, 6],
    })

    expect(projection?.method).toBe('peak')
    expect(projection?.usage).toEqual({ point: 9, low: 9, high: 9 })
    expect(soFar.cost).toBe(3)
    expect(projection?.cost).toEqual({ point: 3, low: 3, high: 3 })
  })

  describe('quota crossing on the projected path', () => {
    const quotaLine = () => project({ pricing: { mode: 'quota', quota: 150, rate: 1 } })

    test('finds the first day the projected usage reaches the quota', () => {
      const { quotaUsedUpAt, projection } = quotaLine()

      expect(quotaUsedUpAt).toBeNull()
      // 117.5 at the end of 5 Nov, 142.5 on 6 Nov, 167.5 on 7 Nov
      expect(projection?.quota_used_up_at).toBe('2026-11-07T00:00:00.000Z')
    })

    test('charges overage only from the crossing day, as cost(c_i) − cost(c_i−1)', () => {
      const { days, projection } = quotaLine()
      const pointCosts = days.map((day) => day.projectedCost.point)

      expect(pointCosts.slice(0, 6)).toEqual([0, 0, 0, 0, 0, 0])
      expect(pointCosts[6]).toBeCloseTo(17.5)
      expect(pointCosts[7]).toBeCloseTo(25)
      // The daily projected costs add up to the projected cost
      expect(pointCosts.reduce((a, b) => a + b, 0)).toBeCloseTo(projection?.cost.point ?? 0)
      const lowCosts = days.map((day) => day.projectedCost.low)
      expect(lowCosts.reduce((a, b) => a + b, 0)).toBeCloseTo(projection?.cost.low ?? 0)
    })

    test('days before the watermark have no projection', () => {
      const { days } = quotaLine()

      expect(days).toHaveLength(10)
      expect(days.slice(0, 4).every((day) => day.projected === null)).toBe(true)
      expect(days[4].actual).toEqual({ usage: 105, cost: 0 })
      expect(days[4].projected?.usage.point).toBe(117.5)
      expect(days[9].actual).toBeNull()
    })
  })

  test('with fewer than 3 complete days, nothing is projected', () => {
    const { soFar, projection, days } = project({
      dataThrough: '2026-11-03T12:00:00.000Z',
      daily: [10, 30, 45],
    })

    expect(soFar.usage).toBe(45)
    expect(projection).toBeNull()
    expect(days.every((day) => day.projected === null)).toBe(true)
  })

  test('3 complete days are enough', () => {
    const { projection } = project({
      dataThrough: '2026-11-04T00:00:00.000Z',
      daily: [10, 30, 60],
    })

    expect(projection?.daily_rate.point).toBe(20)
  })

  test('with the spend cap on, overage is projected but not charged', () => {
    const { soFar, projection, days } = project({
      pricing: { mode: 'quota', quota: 150, rate: 1 },
      isCapped: true,
    })

    expect(soFar.cost).toBe(0)
    expect(projection?.quota_used_up_at).toBe('2026-11-07T00:00:00.000Z')
    expect(projection?.usage.point).toBe(242.5)
    expect(projection?.cost).toEqual({ point: 0, low: 0, high: 0 })
    expect(days.every((day) => day.projectedCost.point === 0)).toBe(true)
  })
})
