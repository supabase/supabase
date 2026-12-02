/**
 * Shared seasonal easter eggs for Studio, www and docs.
 *
 * Everything here is decoration, so the date window is evaluated against the
 * viewer's own clock. Nothing of value is gated on it: a user who changes
 * their system clock gets snow out of season, which is the entire consequence.
 */

type SeasonBoundary = { month: number; day: number }

/**
 * Inclusive start of the seasonal window (local time).
 *
 * Opened early so the prototype can be reviewed on staging out of season.
 * Narrow this to the real start date (around the 15th) before shipping.
 */
export const HOLIDAY_SEASON_START: SeasonBoundary = { month: 12, day: 1 }

/** Inclusive end of the seasonal window (local time). */
export const HOLIDAY_SEASON_END: SeasonBoundary = { month: 1, day: 2 }

const isOnOrAfter = (month: number, day: number, boundary: SeasonBoundary) =>
  month > boundary.month || (month === boundary.month && day >= boundary.day)

const isOnOrBefore = (month: number, day: number, boundary: SeasonBoundary) =>
  month < boundary.month || (month === boundary.month && day <= boundary.day)

/**
 * Whether `now` falls inside the seasonal window. Handles a window that wraps
 * the new year, so the boundaries above can be moved without touching this.
 */
export function isHolidaySeason(now: Date = new Date()): boolean {
  const month = now.getMonth() + 1
  const day = now.getDate()

  const afterStart = isOnOrAfter(month, day, HOLIDAY_SEASON_START)
  const beforeEnd = isOnOrBefore(month, day, HOLIDAY_SEASON_END)

  const wrapsNewYear =
    HOLIDAY_SEASON_START.month > HOLIDAY_SEASON_END.month ||
    (HOLIDAY_SEASON_START.month === HOLIDAY_SEASON_END.month &&
      HOLIDAY_SEASON_START.day > HOLIDAY_SEASON_END.day)

  return wrapsNewYear ? afterStart || beforeEnd : afterStart && beforeEnd
}

/**
 * ASCII tree. Kept free of `--` so it stays valid inside an HTML comment.
 */
export const HOLIDAY_ASCII_TREE = String.raw`
                   *
                  /|\
                 /*|o\
                /*/|\o\
               /o/*|*\|\
              /*/o/|\o\*\
             /o/*/*|*\|\o\
            ^^^^^^[_]^^^^^^
`

/**
 * Hidden in the page source for anyone who opens View Source. Never rendered,
 * so it costs nothing beyond its own bytes.
 */
export const HOLIDAY_SOURCE_COMMENT_HTML = `<!--${HOLIDAY_ASCII_TREE}
      Happy holidays from everyone at Supabase.
      You found the page source, so you are exactly the kind of person we hire:
      https://supabase.com/careers
-->`

let hasLoggedGreeting = false

/**
 * Prints the seasonal console greeting once per page load.
 *
 * Deliberately inert: it writes to the console and touches nothing else, so
 * there is nothing here worth socially engineering someone into running.
 */
export function logHolidayGreeting(): void {
  if (typeof window === 'undefined' || hasLoggedGreeting) return
  if (!isHolidaySeason()) return

  hasLoggedGreeting = true

  // eslint-disable-next-line no-console -- Seasonal easter egg, once per page load.
  console.log(
    `%c${HOLIDAY_ASCII_TREE}%c\nHappy holidays from Supabase 🎄\n%cWe are hiring: https://supabase.com/careers\n`,
    'color:#3ECF8E;font-family:monospace;line-height:1.1;',
    'color:inherit;font-weight:bold;',
    'color:inherit;font-weight:normal;'
  )
}
