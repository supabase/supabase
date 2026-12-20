import { describe, expect, it } from 'vitest'

import { fillTimeseriesSorted, hasValidTimestamp, sortByTimestamp } from './useFillTimeseriesSorted'
import type { Datum } from '@/components/ui/Charts/Charts.types'

describe('bounded report series', () => {
  it.each([
    { timestampKey: 'timestamp', interval: '1m', points: 2, step: 60_000 },
    { timestampKey: 'period_start', interval: '1m', points: 30, step: 60_000 },
    { timestampKey: 'period_start', interval: '2m', points: 30, step: 120_000 },
    { timestampKey: 'timestamp', interval: '1m', points: 0, step: 60_000 },
  ])(
    'fills $points $timestampKey points across the selected $interval range',
    ({ timestampKey, interval, points, step }) => {
      const startDate = '2026-12-11T03:17:42.123Z'
      const endDate = '2026-12-11T09:17:42.123Z'
      const firstBucket = Math.floor(Date.parse(startDate) / step) * step
      const lastBucket = Math.floor(Date.parse(endDate) / step) * step
      const data = Array.from({ length: points }, (_, index) => ({
        [timestampKey]: new Date(lastBucket - (index + 1) * step).toISOString(),
        count: index === 0 ? 0 : index + 1,
        extra: `point-${index}`,
      }))
      const original = structuredClone(data)
      const result = fillTimeseriesSorted({
        data,
        timestampKey,
        valueKey: 'count',
        defaultValue: 0,
        startDate,
        endDate,
        interval,
      })

      expect(result.error).toBeNull()
      expect(result.data).toHaveLength(interval === '2m' ? 181 : 361)
      expect(result.data[0]).toEqual({
        [timestampKey]: new Date(firstBucket).toISOString(),
        count: 0,
      })
      expect(result.data.at(-1)).toEqual({
        [timestampKey]: new Date(lastBucket).toISOString(),
        count: 0,
      })
      expect(result.data.filter((point) => 'extra' in point)).toEqual([...original].reverse())
      expect(data).toEqual(original)
    }
  )
})

describe('hasValidTimestamp', () => {
  it.each<[string, Datum[], string, boolean]>([
    ['has the timestamp key', [{ timestamp: '2024-01-01T00:00:00Z', value: 1 }], 'timestamp', true],
    [
      'has a custom timestamp key',
      [{ period_start: '2024-01-01T00:00:00Z' }],
      'period_start',
      true,
    ],
    ['is empty', [], 'timestamp', false],
    ['lacks the timestamp key', [{ value: 1 }], 'timestamp', false],
  ])('when data %s', (_, data, key, expected) => {
    expect(hasValidTimestamp(data, key)).toBe(expected)
  })
})

describe('sortByTimestamp', () => {
  it('sorts data in ascending order by the given timestamp key', () => {
    const data = [
      { period_start: '2024-01-03T00:00:00Z', value: 3 },
      { period_start: '2024-01-01T12:00:00Z', value: 1 },
      { period_start: '2024-01-02T00:00:00Z', value: 2 },
    ]

    expect(sortByTimestamp(data, 'period_start').map((d) => d.value)).toEqual([1, 2, 3])
  })

  it('handles an empty array', () => {
    expect(sortByTimestamp([], 'timestamp')).toEqual([])
  })

  it('keeps the original order for equal timestamps', () => {
    const data = [
      { timestamp: '2024-01-01T00:00:00Z', id: 'a' },
      { timestamp: '2024-01-01T00:00:00Z', id: 'b' },
      { timestamp: '2024-01-01T00:00:00Z', id: 'c' },
    ]

    expect(sortByTimestamp(data, 'timestamp').map((d) => d.id)).toEqual(['a', 'b', 'c'])
  })
})
