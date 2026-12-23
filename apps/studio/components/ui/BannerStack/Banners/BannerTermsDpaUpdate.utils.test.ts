import { describe, expect, it } from 'vitest'

import { shouldShowTermsDpaUpdateBanner } from './BannerTermsDpaUpdate.utils'

const eligibleState = {
  isPlatform: true,
  isDismissalLoaded: true,
  isDismissed: false,
  now: Date.parse('2026-12-08T00:00:00Z'),
}

describe('shouldShowTermsDpaUpdateBanner', () => {
  it('shows the notice on hosted Studio through the last day of 2026', () => {
    expect(shouldShowTermsDpaUpdateBanner(eligibleState)).toBe(true)
    expect(
      shouldShowTermsDpaUpdateBanner({
        ...eligibleState,
        now: Date.parse('2026-12-31T23:59:59Z'),
      })
    ).toBe(true)
  })

  it.each([
    { isPlatform: false },
    { isDismissalLoaded: false },
    { isDismissed: true },
    { now: Date.parse('2027-01-01T00:00:00Z') },
  ])('hides the notice for ineligible state %o', (state) => {
    expect(shouldShowTermsDpaUpdateBanner({ ...eligibleState, ...state })).toBe(false)
  })
})
