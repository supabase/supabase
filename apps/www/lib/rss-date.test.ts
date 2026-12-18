import { describe, expect, it } from 'vitest'

import { formatRssDate } from './rss-date.mjs'

describe('formatRssDate', () => {
  it('formats date-only values as UTC midnight', () => {
    expect(formatRssDate('2026-11-23')).toBe('Mon, 23 Nov 2026 00:00:00 +0000')
  })

  it('converts timestamps with an offset to UTC', () => {
    expect(formatRssDate('2026-11-23T10:30:00-08:00')).toBe('Mon, 23 Nov 2026 18:30:00 +0000')
  })

  it('can floor the value to the start of the UTC day', () => {
    expect(formatRssDate('2026-11-23T18:30:00Z', { startOfDay: true })).toBe(
      'Mon, 23 Nov 2026 00:00:00 +0000'
    )
  })
})
