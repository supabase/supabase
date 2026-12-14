import { expect, it } from 'vitest'

import { getDefaultDeferredTime } from './defer-update.utils'

it.each([
  ['2026-12-20T06:00:00Z', '2026-12-20T09:30:00.000Z'],
  ['2026-12-20T06:10:00Z', '2026-12-20T10:00:00.000Z'],
  ['2026-12-20T06:00:01Z', '2026-12-20T10:00:00.000Z'],
  ['2026-12-20T20:30:00Z', '2026-12-21T02:30:00.000Z'],
  ['2026-12-19T23:10:00Z', '2026-12-20T03:00:00.000Z'],
])(
  'defers %s by at least three and a half hours, rounding forward and avoiding backups',
  (scheduled, expected) => {
    expect(getDefaultDeferredTime(scheduled)).toBe(expected)
  }
)
