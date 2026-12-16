export const TERMS_DPA_UPDATE_EXPIRES_AT = Date.parse('2027-01-01T00:00:00Z')

export const shouldShowTermsDpaUpdateBanner = ({
  isPlatform,
  isDismissalLoaded,
  isDismissed,
  now,
}: {
  isPlatform: boolean
  isDismissalLoaded: boolean
  isDismissed: boolean
  now: number
}) => isPlatform && isDismissalLoaded && !isDismissed && now < TERMS_DPA_UPDATE_EXPIRES_AT
