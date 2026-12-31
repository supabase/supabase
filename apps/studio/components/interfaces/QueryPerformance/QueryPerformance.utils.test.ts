import { describe, expect, it } from 'vitest'

import { formatDuration } from './QueryPerformance.utils'

describe('formatDuration', () => {
  it('should format seconds', () => {
    expect(formatDuration(1000)).toBe('1.00s')
    expect(formatDuration(30000)).toBe('30.00s')
  })

  it('should format minutes and seconds', () => {
    expect(formatDuration(60000)).toBe('1m')
    expect(formatDuration(125000)).toBe('2m 5s')
  })

  it('should format hours, minutes and seconds', () => {
    expect(formatDuration(3600000)).toBe('1h')
    expect(formatDuration(3661000)).toBe('1h 1m 1s')
  })

  it('should format days, hours, minutes and seconds', () => {
    expect(formatDuration(86400000)).toBe('1d')
    expect(formatDuration(90061000)).toBe('1d 1h 1m 1s')
  })

  it.each([
    [31 * 86_400_000, '31d'],
    [31 * 86_400_000 + 3_661_000, '31d 1h 1m 1s'],
  ])('keeps the elapsed time after a month for %i ms', (milliseconds, expected) => {
    expect(formatDuration(milliseconds)).toBe(expected)
  })
})
