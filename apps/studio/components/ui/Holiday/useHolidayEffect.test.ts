import { describe, expect, it } from 'vitest'

import {
  DEFAULT_HOLIDAY_EFFECT,
  HOLIDAY_EFFECTS,
  isHolidayEffect,
  type HolidayEffect,
} from './useHolidayEffect'

describe('isHolidayEffect', () => {
  it('accepts the known effects', () => {
    expect(isHolidayEffect('snow')).toBe(true)
    expect(isHolidayEffect('aurora')).toBe(true)
  })

  it('rejects anything else, so a stale or hand-edited key cannot blank the page', () => {
    expect(isHolidayEffect('fireworks')).toBe(false)
    expect(isHolidayEffect('')).toBe(false)
    expect(isHolidayEffect(null)).toBe(false)
    expect(isHolidayEffect(undefined)).toBe(false)
    expect(isHolidayEffect(1)).toBe(false)
    expect(isHolidayEffect({ effect: 'snow' })).toBe(false)
  })
})

describe('HOLIDAY_EFFECTS', () => {
  it('offers every effect the type allows', () => {
    const everyEffect: HolidayEffect[] = ['snow', 'aurora']
    expect(HOLIDAY_EFFECTS.map((option) => option.value).sort()).toEqual(everyEffect.sort())
  })

  it('includes the default, so the picker can always show the current value', () => {
    expect(HOLIDAY_EFFECTS.some((option) => option.value === DEFAULT_HOLIDAY_EFFECT)).toBe(true)
  })

  it('labels and describes each option', () => {
    for (const option of HOLIDAY_EFFECTS) {
      expect(option.label.length).toBeGreaterThan(0)
      expect(option.description.length).toBeGreaterThan(0)
    }
  })
})
