import { describe, expect, it } from 'vitest'

import { toLogsTimeRange } from './useOpenLogsQuery.utils'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'

describe('toLogsTimeRange', () => {
  it('keeps a report window, so the opened query shows the same logs as the report', () => {
    expect(toLogsTimeRange('2026-12-01T00:00:00.000Z', '2026-12-02T00:00:00.000Z')).toEqual({
      _tag: 'absolute_time_range',
      start: '2026-12-01T00:00:00.000Z',
      end: '2026-12-02T00:00:00.000Z',
    })
  })

  it.each([
    ['empty strings', '', ''],
    ['equal dates', '2026-12-01T00:00:00Z', '2026-12-01T00:00:00Z'],
    ['reversed dates', '2026-12-02T00:00:00Z', '2026-12-01T00:00:00Z'],
    ['a missing end', '2026-12-01T00:00:00.000Z', undefined],
    ['an unparseable date', 'not a date', '2026-12-02T00:00:00.000Z'],
  ])('opens with the default window instead of failing for %s', (_, from, to) => {
    expect(toLogsTimeRange(from, to)).toEqual(DEFAULT_LOG_TIME_RANGE)
  })
})
