import { isHolidaySeason } from 'common'

/**
 * Whether the seasonal easter eggs should be showing.
 *
 * While this is an experiment there is no feature flag: the date window is the
 * only gate, so the surfaces work as soon as the code ships. Users can still
 * turn the snow off individually through Feature previews.
 *
 * This stays a hook so that re-introducing a remote kill switch later is a
 * change to this one function rather than to every call site.
 *
 * The date is read off the viewer's clock, which is fine for decoration —
 * nothing of value is gated on it.
 */
export function useIsHolidaySeason(): boolean {
  return isHolidaySeason()
}

/** Filename suffix for the snow-capped logo variants in `public/img`. */
export function getHolidayLogoSuffix(isSeason: boolean): string {
  return isSeason ? '-holiday' : ''
}
