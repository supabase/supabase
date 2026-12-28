import { describe, expect, it } from 'vitest'

import { parseDate } from './format-date'

describe('parseDate', () => {
  it('reads a date string as that UTC day', () => {
    expect(parseDate('2026-10-23')?.toISOString()).toBe('2026-10-23T00:00:00.000Z')
  })

  it('accepts a Date', () => {
    const date = new Date('2026-10-23')

    expect(parseDate(date)).toEqual(date)
  })

  it('returns undefined for a missing or invalid value', () => {
    expect(parseDate(undefined)).toBeUndefined()
    expect(parseDate(null)).toBeUndefined()
    expect(parseDate('not a date')).toBeUndefined()
  })
})
