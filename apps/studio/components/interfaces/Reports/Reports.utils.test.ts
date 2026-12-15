import { describe, expect, it } from 'vitest'

import { getStatusClassCounts, safeDecodeURIComponent } from './Reports.utils'

describe('safeDecodeURIComponent', () => {
  it('decodes a valid percent-encoded string', () => {
    expect(safeDecodeURIComponent('a%20b')).toBe('a b')
  })

  it('returns the original string when percent-encoding is malformed', () => {
    expect(safeDecodeURIComponent('?discount=100%')).toBe('?discount=100%')
  })

  it('handles an empty string', () => {
    expect(safeDecodeURIComponent('')).toBe('')
  })
})

describe('getStatusClassCounts', () => {
  it('sums 4xx as warnings and 5xx as errors across rows', () => {
    const rows = [
      { timestamp: '2026-07-28T09:00:00.000Z', '200': 10, '404': 2, '500': 1 },
      { timestamp: '2026-07-28T09:01:00.000Z', '200': 5, '400': 3, '502': 4, '520': 1 },
    ]

    expect(getStatusClassCounts(rows)).toEqual({ warnings: 5, errors: 6 })
  })

  it('ignores 1xx, 2xx and 3xx codes, the timestamp, and non-numeric values', () => {
    const rows = [{ timestamp: '2026-07-28T09:00:00.000Z', '200': 7, '301': 2, '404': 'n/a' }]

    expect(getStatusClassCounts(rows)).toEqual({ warnings: 0, errors: 0 })
  })

  it('returns zero counts when there are no rows', () => {
    expect(getStatusClassCounts([])).toEqual({ warnings: 0, errors: 0 })
  })
})
