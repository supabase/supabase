import { LOCAL_STORAGE_KEYS } from 'common'

import { useLocalStorageQuery } from '@/hooks/misc/useLocalStorage'

export type HolidayEffect = 'snow' | 'aurora'

export const HOLIDAY_EFFECTS: { value: HolidayEffect; label: string; description: string }[] = [
  { value: 'snow', label: 'Snow', description: 'Snowfall that settles on the UI.' },
  {
    value: 'aurora',
    label: 'Northern lights',
    description: 'A shader-drawn aurora under the top nav. Reads best in dark mode.',
  },
]

export const DEFAULT_HOLIDAY_EFFECT: HolidayEffect = 'snow'

export function isHolidayEffect(value: unknown): value is HolidayEffect {
  return value === 'snow' || value === 'aurora'
}

/**
 * Which seasonal effect the homepage renders.
 *
 * Backed by React Query, so the dev toolbar and the homepage stay in step
 * without a reload. Anything unrecognised in storage falls back to the
 * default rather than rendering nothing.
 */
export function useHolidayEffect() {
  const [stored, setStored] = useLocalStorageQuery<HolidayEffect>(
    LOCAL_STORAGE_KEYS.HOLIDAY_EFFECT,
    DEFAULT_HOLIDAY_EFFECT
  )

  return {
    effect: isHolidayEffect(stored) ? stored : DEFAULT_HOLIDAY_EFFECT,
    setEffect: setStored,
  }
}
