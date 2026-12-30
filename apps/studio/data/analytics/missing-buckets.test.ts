import { describe, expect, it } from 'vitest'

import { getMissingBuckets } from './missing-buckets'

describe('getMissingBuckets', () => {
  it('returns the gaps before, between, and after the reported buckets', () => {
    expect(
      getMissingBuckets(['2026-12-30 10:03:00', '2026-12-30 10:05:00'], {
        startDate: '2026-12-30T10:00:30Z',
        endDate: '2026-12-30T10:07:30Z',
        interval: '1m',
      })
    ).toEqual([
      '2026-12-30T10:01:00.000Z',
      '2026-12-30T10:02:00.000Z',
      '2026-12-30T10:04:00.000Z',
      '2026-12-30T10:06:00.000Z',
      '2026-12-30T10:07:00.000Z',
    ])
  })
})
