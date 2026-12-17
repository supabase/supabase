/** Route patterns the banner is promoted on, matched as prefixes against the current pattern. */
export const LOG_VOLUME_CONTROL_BANNER_ROUTE_PREFIXES = ['/project/$ref/logs']

interface ShouldShowLogVolumeControlBannerParams {
  routePattern: string
  isProjectActive: boolean
  /** The log settings query has resolved, so `debugMode` is the project's real value */
  isLogSettingsLoaded: boolean
  debugMode: string | null | undefined
  isDismissed: boolean
}

export const shouldShowLogVolumeControlBanner = ({
  routePattern,
  isProjectActive,
  isLogSettingsLoaded,
  debugMode,
  isDismissed,
}: ShouldShowLogVolumeControlBannerParams) => {
  if (isDismissed || !isProjectActive || !isLogSettingsLoaded) return false
  // Nothing to promote once the project already filters what it ingests
  if (debugMode === 'errors_only') return false
  return LOG_VOLUME_CONTROL_BANNER_ROUTE_PREFIXES.some((prefix) => routePattern.startsWith(prefix))
}

/**
 * Colors the whole row, not just the status code: errors and warnings read at a glance,
 * successes stay muted as the noise the control removes.
 */
export const getPreviewLogStatusClassName = (status: number) => {
  if (status >= 500) return 'text-destructive'
  if (status >= 400) return 'text-warning'
  return 'text-foreground-lighter'
}
