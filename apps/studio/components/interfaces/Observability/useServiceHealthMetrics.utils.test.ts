import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { LogsBarChartDatum } from '../ProjectHome/ProjectUsage.metrics'
import {
  aggregateSixHourBuckets,
  calculateAggregatedMetrics,
  calculateDateRange,
  calculateHealthMetrics,
  getSixHourBucketStart,
  transformToBarChartData,
} from './useServiceHealthMetrics.utils'

describe('calculateDateRange', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  it.each([
    ['1hr', '2024-01-15T11:00:00.000Z'],
    ['1day', '2024-01-14T12:00:00.000Z'],
    ['7day', '2024-01-08T12:00:00.000Z'],
  ] as const)('calculates the date range for the %s interval', (interval, startDate) => {
    expect(calculateDateRange(interval)).toEqual({
      startDate,
      endDate: '2024-01-15T12:00:00.000Z',
    })
  })

  it.each([
    ['7day after fall back', '7day', '2026-11-03T17:41:39.274Z', '2026-10-27T17:41:39.274Z'],
    ['7day after spring forward', '7day', '2026-03-10T16:30:00.000Z', '2026-03-03T16:30:00.000Z'],
    ['1day across fall back', '1day', '2026-11-01T07:30:00.000Z', '2026-10-31T07:30:00.000Z'],
    ['1day across spring forward', '1day', '2026-03-08T07:30:00.000Z', '2026-03-07T07:30:00.000Z'],
  ] as const)(
    'uses the elapsed duration for %s in America/New_York',
    (_, interval, now, startDate) => {
      vi.stubEnv('TZ', 'America/New_York')
      vi.setSystemTime(new Date(now))

      expect(calculateDateRange(interval)).toEqual({ startDate, endDate: now })
    }
  )
})

describe('transformToBarChartData', () => {
  it('transforms raw data to LogsBarChartDatum format', () => {
    const rawData = [
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 10, warning_count: 2, error_count: 1 },
      { timestamp: '2024-01-15T12:01:00Z', ok_count: 15, warning_count: 0, error_count: 0 },
    ]

    const result = transformToBarChartData(rawData)

    expect(result).toEqual([
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 10, warning_count: 2, error_count: 1 },
      { timestamp: '2024-01-15T12:01:00Z', ok_count: 15, warning_count: 0, error_count: 0 },
    ])
  })

  it('handles missing count fields by setting them to 0', () => {
    const rawData = [
      { timestamp: '2024-01-15T12:00:00Z' },
      { timestamp: '2024-01-15T12:01:00Z', ok_count: 5 },
    ]

    const result = transformToBarChartData(rawData)

    expect(result).toEqual([
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 0, warning_count: 0, error_count: 0 },
      { timestamp: '2024-01-15T12:01:00Z', ok_count: 5, warning_count: 0, error_count: 0 },
    ])
  })

  it('handles null values by converting to 0', () => {
    const rawData = [
      {
        timestamp: '2024-01-15T12:00:00Z',
        ok_count: null,
        warning_count: null,
        error_count: null,
      },
    ]

    const result = transformToBarChartData(rawData)

    expect(result).toEqual([
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 0, warning_count: 0, error_count: 0 },
    ])
  })

  it('handles empty array', () => {
    const result = transformToBarChartData([])

    expect(result).toEqual([])
  })
})

describe('calculateHealthMetrics', () => {
  it('calculates metrics correctly with only ok requests', () => {
    const eventChartData: LogsBarChartDatum[] = [
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 100, warning_count: 0, error_count: 0 },
      { timestamp: '2024-01-15T12:01:00Z', ok_count: 50, warning_count: 0, error_count: 0 },
    ]

    const result = calculateHealthMetrics(eventChartData)

    expect(result).toEqual({
      total: 150,
      errorRate: 0,
      successRate: 100,
      errorCount: 0,
      warningCount: 0,
      okCount: 150,
    })
  })

  it('calculates metrics correctly with errors', () => {
    const eventChartData: LogsBarChartDatum[] = [
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 80, warning_count: 10, error_count: 10 },
    ]

    const result = calculateHealthMetrics(eventChartData)

    expect(result).toEqual({
      total: 100,
      errorRate: 10,
      successRate: 80,
      errorCount: 10,
      warningCount: 10,
      okCount: 80,
    })
  })

  it('calculates metrics correctly with warnings', () => {
    const eventChartData: LogsBarChartDatum[] = [
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 70, warning_count: 30, error_count: 0 },
    ]

    const result = calculateHealthMetrics(eventChartData)

    expect(result).toEqual({
      total: 100,
      errorRate: 0,
      successRate: 70,
      errorCount: 0,
      warningCount: 30,
      okCount: 70,
    })
  })

  it.each([
    [
      'zero total',
      [{ timestamp: '2024-01-15T12:00:00Z', ok_count: 0, warning_count: 0, error_count: 0 }],
    ],
    ['an empty array', []],
  ])('returns zeroed metrics for %s', (_, eventChartData: LogsBarChartDatum[]) => {
    expect(calculateHealthMetrics(eventChartData)).toEqual({
      total: 0,
      errorRate: 0,
      successRate: 0,
      errorCount: 0,
      warningCount: 0,
      okCount: 0,
    })
  })

  it('aggregates metrics across multiple time periods', () => {
    const eventChartData: LogsBarChartDatum[] = [
      { timestamp: '2024-01-15T12:00:00Z', ok_count: 50, warning_count: 5, error_count: 5 },
      { timestamp: '2024-01-15T12:01:00Z', ok_count: 30, warning_count: 5, error_count: 5 },
      { timestamp: '2024-01-15T12:02:00Z', ok_count: 20, warning_count: 0, error_count: 0 },
    ]

    const result = calculateHealthMetrics(eventChartData)

    expect(result).toEqual({
      total: 120,
      errorRate: (10 / 120) * 100,
      successRate: (100 / 120) * 100,
      errorCount: 10,
      warningCount: 10,
      okCount: 100,
    })
  })
})

describe('calculateAggregatedMetrics', () => {
  it('aggregates metrics from multiple services', () => {
    const services = [
      { total: 100, errorCount: 10, warningCount: 5 },
      { total: 200, errorCount: 20, warningCount: 10 },
      { total: 50, errorCount: 5, warningCount: 2 },
    ]

    const result = calculateAggregatedMetrics(services)

    expect(result).toEqual({
      totalRequests: 350,
      totalErrors: 35,
      totalWarnings: 17,
      overallErrorRate: ((35 + 17) / 350) * 100,
      overallSuccessRate: ((350 - 35 - 17) / 350) * 100,
    })
  })

  it('handles empty services array', () => {
    const result = calculateAggregatedMetrics([])

    expect(result).toEqual({
      totalRequests: 0,
      totalErrors: 0,
      totalWarnings: 0,
      overallErrorRate: 0,
      overallSuccessRate: 0,
    })
  })

  it('handles services with zero metrics', () => {
    const services = [
      { total: 0, errorCount: 0, warningCount: 0 },
      { total: 100, errorCount: 10, warningCount: 5 },
    ]

    const result = calculateAggregatedMetrics(services)

    expect(result).toEqual({
      totalRequests: 100,
      totalErrors: 10,
      totalWarnings: 5,
      overallErrorRate: 15,
      overallSuccessRate: 85,
    })
  })

  it('calculates correct rates when all requests fail', () => {
    const services = [
      { total: 100, errorCount: 100, warningCount: 0 },
      { total: 200, errorCount: 200, warningCount: 0 },
    ]

    const result = calculateAggregatedMetrics(services)

    expect(result).toEqual({
      totalRequests: 300,
      totalErrors: 300,
      totalWarnings: 0,
      overallErrorRate: 100,
      overallSuccessRate: 0,
    })
  })

  it('handles mixed success/warning/error scenarios', () => {
    const services = [
      { total: 100, errorCount: 20, warningCount: 30 }, // 50% success
      { total: 100, errorCount: 10, warningCount: 10 }, // 80% success
      { total: 100, errorCount: 0, warningCount: 0 }, // 100% success
    ]

    const result = calculateAggregatedMetrics(services)

    expect(result.totalRequests).toBe(300)
    expect(result.totalErrors).toBe(30)
    expect(result.totalWarnings).toBe(40)
    // Overall: 230 success, 40 warnings, 30 errors out of 300
    expect(result.overallSuccessRate).toBeCloseTo((230 / 300) * 100, 2)
    expect(result.overallErrorRate).toBeCloseTo((70 / 300) * 100, 2)
  })
})

describe('six-hour service health buckets', () => {
  it('sums counts within UTC buckets across midnight without changing input rows', () => {
    const rows = [
      { timestamp: '2024-01-15T17:00:00Z', ok_count: 7, warning_count: 2, error_count: 1 },
      { timestamp: '2024-01-15T13:00:00', ok_count: 3, warning_count: 1, error_count: 4 },
      { timestamp: '2024-01-16T01:00:00+02:00', ok_count: 2, warning_count: 0, error_count: 1 },
      { timestamp: '2024-01-16T00:00:00Z', ok_count: 9, warning_count: 1, error_count: 0 },
    ]
    const original = structuredClone(rows)
    const buckets = aggregateSixHourBuckets(rows)
    expect(buckets).toEqual([
      { timestamp: '2024-01-15T12:00:00.000Z', ok_count: 10, warning_count: 3, error_count: 5 },
      { timestamp: '2024-01-15T18:00:00.000Z', ok_count: 2, warning_count: 0, error_count: 1 },
      { timestamp: '2024-01-16T00:00:00.000Z', ok_count: 9, warning_count: 1, error_count: 0 },
    ])
    expect(calculateHealthMetrics(buckets)).toEqual(calculateHealthMetrics(rows))
    expect(rows).toEqual(original)
  })

  it.each([
    ['2024-01-15T01:37:12Z', '2024-01-15T00:00:00.000Z'],
    ['2024-01-15T06:00:00Z', '2024-01-15T06:00:00.000Z'],
    ['2024-01-15T13:37:12Z', '2024-01-15T12:00:00.000Z'],
    ['2024-01-15T23:59:59Z', '2024-01-15T18:00:00.000Z'],
  ])('aligns %s to its UTC bucket', (timestamp, expected) => {
    expect(getSixHourBucketStart(timestamp)).toBe(expected)
  })

  it('preserves empty responses', () => {
    expect(aggregateSixHourBuckets([])).toEqual([])
  })
})
