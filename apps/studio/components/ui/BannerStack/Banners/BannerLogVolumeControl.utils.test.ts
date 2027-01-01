import { describe, expect, it } from 'vitest'

import { shouldShowLogVolumeControlBanner } from './BannerLogVolumeControl.utils'

const base = {
  routePattern: '/project/$ref/logs/edge-logs',
  isProjectActive: true,
  isLogSettingsLoaded: true,
  debugMode: 'all',
  isDismissed: false,
}

describe('shouldShowLogVolumeControlBanner', () => {
  it('shows on a logs route for a project that ingests every log', () => {
    expect(shouldShowLogVolumeControlBanner(base)).toBe(true)
  })

  it.each([
    ['dismissed', { isDismissed: true }],
    ['the project is not active', { isProjectActive: false }],
    ['the log settings have not resolved', { isLogSettingsLoaded: false }],
    ['the project already filters its logs', { debugMode: 'errors_only' }],
    ['the route is outside the logs section', { routePattern: '/project/$ref/editor' }],
  ])('hides when %s', (_, override) => {
    expect(shouldShowLogVolumeControlBanner({ ...base, ...override })).toBe(false)
  })
})
