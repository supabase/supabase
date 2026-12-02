import { describe, expect, it } from 'vitest'

import { HOLIDAY_ASCII_TREE, HOLIDAY_SOURCE_COMMENT_HTML, isHolidaySeason } from './holiday'

// Local-time dates, matching what `isHolidaySeason` reads off the clock.
const localDate = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day, 12, 0, 0)

describe('isHolidaySeason', () => {
  it('is true from the first day of the window', () => {
    expect(isHolidaySeason(localDate(2026, 12, 1))).toBe(true)
  })

  it('is true in early December, while the prototype window is open', () => {
    expect(isHolidaySeason(localDate(2026, 12, 2))).toBe(true)
  })

  it('is true through the end of December', () => {
    expect(isHolidaySeason(localDate(2026, 12, 25))).toBe(true)
    expect(isHolidaySeason(localDate(2026, 12, 31))).toBe(true)
  })

  it('wraps across the new year to the last day of the window', () => {
    expect(isHolidaySeason(localDate(2027, 1, 1))).toBe(true)
    expect(isHolidaySeason(localDate(2027, 1, 2))).toBe(true)
  })

  it('is false on the day after the window closes', () => {
    expect(isHolidaySeason(localDate(2027, 1, 3))).toBe(false)
  })

  it('is false on the day before the window opens', () => {
    expect(isHolidaySeason(localDate(2026, 11, 30))).toBe(false)
  })

  it('is false for the rest of the year', () => {
    expect(isHolidaySeason(localDate(2026, 6, 15))).toBe(false)
    expect(isHolidaySeason(localDate(2026, 11, 15))).toBe(false)
  })
})

describe('HOLIDAY_SOURCE_COMMENT_HTML', () => {
  it('is a well-formed HTML comment', () => {
    expect(HOLIDAY_SOURCE_COMMENT_HTML.startsWith('<!--')).toBe(true)
    expect(HOLIDAY_SOURCE_COMMENT_HTML.endsWith('-->')).toBe(true)
  })

  it('contains no nested `--`, which would terminate the comment early', () => {
    const body = HOLIDAY_SOURCE_COMMENT_HTML.slice(4, -3)
    expect(body).not.toContain('--')
  })

  it('embeds the tree', () => {
    expect(HOLIDAY_SOURCE_COMMENT_HTML).toContain(HOLIDAY_ASCII_TREE)
  })
})
