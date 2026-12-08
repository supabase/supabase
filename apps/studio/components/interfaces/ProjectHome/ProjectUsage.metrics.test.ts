import { describe, expect, it } from 'vitest'

import {
  buildServiceCards,
  computeSuccessAndNonSuccessRates,
  getBucketLogRange,
  getServiceHealthDateTimeFormat,
  isServiceDisabled,
  sumErrors,
  sumTotal,
  sumWarnings,
} from './ProjectUsage.metrics'

describe('ProjectUsage.metrics', () => {
  const data = [
    { timestamp: '2025-10-22T13:00:00Z', ok_count: 90, warning_count: 5, error_count: 5 },
    { timestamp: '2025-10-22T13:01:00Z', ok_count: 50, warning_count: 10, error_count: 0 },
  ]

  it('sum helpers compute totals correctly', () => {
    expect(sumTotal(data)).toBe(160)
    expect(sumWarnings(data)).toBe(15)
    expect(sumErrors(data)).toBe(5)
  })

  it('computeSuccessAndNonSuccessRates returns expected percentages', () => {
    const total = sumTotal(data)
    const warns = sumWarnings(data)
    const errs = sumErrors(data)
    const { successRate, nonSuccessRate } = computeSuccessAndNonSuccessRates(total, warns, errs)

    // success = 160 - (15 + 5) = 140 -> 87.5%
    expect(successRate).toBeCloseTo(87.5)
    expect(nonSuccessRate).toBeCloseTo(12.5)
  })

  it('computeSuccessAndNonSuccessRates returns zeroes when there are no requests', () => {
    expect(computeSuccessAndNonSuccessRates(0, 0, 0)).toEqual({ successRate: 0, nonSuccessRate: 0 })
  })

  describe('isServiceDisabled', () => {
    it('is not disabled while loading', () => {
      expect(isServiceDisabled(0, true)).toBe(false)
    })

    it('is disabled when settled with no traffic', () => {
      expect(isServiceDisabled(0, false)).toBe(true)
    })

    it('is not disabled when there is traffic', () => {
      expect(isServiceDisabled(42, false)).toBe(false)
    })
  })

  describe('getBucketLogRange', () => {
    const timestamp = '2024-01-15T12:00:00.000Z'

    it('returns the bucket start unchanged and a one-minute window for 1hr', () => {
      expect(getBucketLogRange(timestamp, '1hr')).toEqual({
        start: timestamp,
        end: '2024-01-15T12:01:00.000Z',
      })
    })

    it('returns a one-hour window for 1day', () => {
      expect(getBucketLogRange(timestamp, '1day')).toEqual({
        start: timestamp,
        end: '2024-01-15T13:00:00.000Z',
      })
    })

    it('returns a six-hour window for 7day', () => {
      expect(getBucketLogRange(timestamp, '7day')).toEqual({
        start: timestamp,
        end: '2024-01-15T18:00:00.000Z',
      })
    })

    it('parses a timestamp without a timezone designator as UTC', () => {
      expect(getBucketLogRange('2024-01-15T12:00:00', '1hr').end).toBe('2024-01-15T12:01:00.000Z')
    })
  })

  describe('getServiceHealthDateTimeFormat', () => {
    it('includes the hour in 7day service health labels', () => {
      expect(getServiceHealthDateTimeFormat('7day', 'MMM D')).toBe('MMM D, ha')
    })

    it.each([
      ['1hr', 'MMM D, h:mma'],
      ['1day', 'MMM D, ha'],
    ] as const)('preserves the %s service health label format', (interval, format) => {
      expect(getServiceHealthDateTimeFormat(interval, format)).toBe(format)
    })
  })

  describe('buildServiceCards', () => {
    const stats = (total: number, warningCount = 0, errorCount = 0) => ({
      eventChartData: [],
      total,
      warningCount,
      errorCount,
    })

    it('drops disabled services, maps stats, and keeps the input order', () => {
      const cards = buildServiceCards(
        [
          { key: 'a', enabled: true },
          { key: 'b', enabled: false },
          { key: 'c', enabled: true },
        ],
        { a: stats(10, 1, 2), b: stats(999), c: stats(50) }
      )

      expect(cards.map((c) => c.key)).toEqual(['a', 'c'])
      expect(cards[0]).toMatchObject({ key: 'a', total: 10, warn: 1, err: 2, data: [] })
    })

    it('keeps the same order when the totals change', () => {
      const services: { key: 'a' | 'b' | 'c'; enabled: boolean }[] = [
        { key: 'a', enabled: true },
        { key: 'b', enabled: true },
        { key: 'c', enabled: true },
      ]
      const first = buildServiceCards(services, { a: stats(1), b: stats(50), c: stats(10) })
      const second = buildServiceCards(services, { a: stats(100), b: stats(0), c: stats(5) })

      expect(first.map((c) => c.key)).toEqual(['a', 'b', 'c'])
      expect(second.map((c) => c.key)).toEqual(['a', 'b', 'c'])
    })
  })
})
