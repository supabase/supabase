import { describe, expect, it } from 'vitest'

import {
  nextAvailableStart,
  overlapsBackup,
  isInWeeklyWindow,
  getWeeklyWindowSegments,
  getDayWindowSegments,
  getSharedWindowDay,
} from './update-window.utils'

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

it('splits a Saturday window at the week boundary without changing its duration', () => {
  expect(getWeeklyWindowSegments({ day: 6, start: '23:00' })).toEqual([
    { start: 10020, duration: 60 },
    { start: 0, duration: 120 },
  ])
  expect(getWeeklyWindowSegments({ day: 0, start: '06:00' })).toEqual([
    { start: 360, duration: 180 },
  ])
})

it('clips a weekly window to the selected day, including the Sunday boundary', () => {
  const schedule = { day: 6, start: '23:00' }
  expect(getDayWindowSegments(schedule, 6)).toEqual([{ start: 1380, duration: 60 }])
  expect(getDayWindowSegments(schedule, 0)).toEqual([{ start: 0, duration: 120 }])
  expect(getDayWindowSegments(schedule, 1)).toEqual([])
})

it('only chooses a shared day when every complete window is contained in it', () => {
  expect(
    getSharedWindowDay([
      { day: 0, start: '06:00' },
      { day: 0, start: '09:00' },
    ])
  ).toBe(0)
  expect(
    getSharedWindowDay([
      { day: 0, start: '06:00' },
      { day: 1, start: '06:00' },
    ])
  ).toBeUndefined()
  expect(getSharedWindowDay([{ day: 0, start: '23:00' }])).toBeUndefined()
  expect(getSharedWindowDay([{ day: 0, start: '21:00' }])).toBe(0)
  expect(getSharedWindowDay([])).toBeUndefined()
})
