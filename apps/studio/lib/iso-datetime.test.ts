import { describe, expect, it } from 'vitest'

import { isoDateTimeString } from './iso-datetime'

describe('isoDateTimeString', () => {
  it('accepts a valid ISO datetime', () => {
    const raw = '2025-01-01T12:00:00.000Z'
    expect(isoDateTimeString(raw)).toBe(raw)
  })

  it('preserves a leap day whose offset puts the UTC instant on the previous date', () => {
    const raw = '2024-02-29T00:00:00.123456+05:30'
    expect(isoDateTimeString(raw)).toBe(raw)
  })

  it('rejects an invalid day even when the UTC instant would fall on a valid date', () => {
    expect(isoDateTimeString('2025-04-31T00:00:00+05:30')).toBeNull()
  })

  it('rejects an empty string', () => {
    expect(isoDateTimeString('')).toBeNull()
  })

  it('rejects junk', () => {
    expect(isoDateTimeString('not-a-date')).toBeNull()
    expect(isoDateTimeString('2025-13-45T99:99:99Z')).toBeNull()
  })
})
