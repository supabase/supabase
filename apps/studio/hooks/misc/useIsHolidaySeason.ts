import { isHolidaySeason, useFlag } from 'common'

/**
 * ConfigCat flag: seasonal easter eggs (snow, holiday logo, 404 game).
 *
 * Doubles as the remote kill switch — turning it off in ConfigCat removes
 * every seasonal surface without a deploy.
 */
export const HOLIDAY_SEASON_FLAG = 'holidaySeasonEasterEggs'

/**
 * Whether the seasonal easter eggs should be showing: inside the date window
 * *and* not killed remotely.
 *
 * The date is read off the viewer's clock, which is fine for decoration —
 * nothing of value is gated on it.
 */
export function useIsHolidaySeason(): boolean {
  const isFlagEnabled = useFlag(HOLIDAY_SEASON_FLAG)
  return isFlagEnabled && isHolidaySeason()
}

/**
 * Filename suffix for the snow-capped logo variants in `public/img`.
 *
 * Pass the date-only `isHolidaySeason()` on pre-auth screens (sign in, forgot
 * password): the ConfigCat store is not populated there, so `useIsHolidaySeason`
 * would always be false and the seasonal logo would never show.
 */
export function getHolidayLogoSuffix(isSeason: boolean): string {
  return isSeason ? '-holiday' : ''
}
