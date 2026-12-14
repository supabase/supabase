import { describe, expect, it } from 'vitest'

import { nextAvailableStart, overlapsBackup, isInWeeklyWindow } from './update-window.utils'

describe('maintenance and daily backup overlap', () => {
  it.each([
    ['23:00', false],
    ['23:30', true],
    ['00:00', true],
    ['01:30', true],
    ['02:00', true],
    ['02:30', false],
    ['03:00', false],
  ])('checks the full three hours from %s, including across midnight', (time, expected) => {
    expect(overlapsBackup(time)).toBe(expected)
  })
  it('finds a valid start after a conflict', () => {
    expect(nextAvailableStart('00:00')).toBe('02:30')
  })
})

it('recognises an announced update in a weekly window across the week boundary', () => {
  const schedule = { day: 6, start: '23:00' }
  expect(isInWeeklyWindow(0, '01:00', schedule)).toBe(true)
  expect(isInWeeklyWindow(0, '02:00', schedule)).toBe(false)
  expect(isInWeeklyWindow(1, '01:00', schedule)).toBe(false)
})
