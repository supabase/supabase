export const LAUNCH_WEEK_16_DISMISSAL_KEY = 'launch_week_16_banner_dismissed'
export const LAUNCH_WEEK_16_EXPIRES_AT = Date.parse('2026-12-12T08:00:00Z')

export const shouldShowLaunchWeek16Banner = ({
  isPlatform,
  isDismissalLoaded,
  isDismissed,
  now,
}: {
  isPlatform: boolean
  isDismissalLoaded: boolean
  isDismissed: boolean
  now: number
}) => isPlatform && isDismissalLoaded && !isDismissed && now < LAUNCH_WEEK_16_EXPIRES_AT
