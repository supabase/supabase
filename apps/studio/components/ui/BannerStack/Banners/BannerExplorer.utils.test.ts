import { describe, expect, it } from 'vitest'

import { isExplorerBannerExposureDue } from './BannerExplorer.utils'

const now = '2026-12-03T12:00:00.000Z'

describe('isExplorerBannerExposureDue', () => {
  it('is due when never tracked', () => {
    expect(isExplorerBannerExposureDue(null, now)).toBe(true)
    expect(isExplorerBannerExposureDue(undefined, now)).toBe(true)
  })

  it('is not due within 7 days of the last event', () => {
    expect(isExplorerBannerExposureDue('2026-12-03T11:00:00.000Z', now)).toBe(false)
    expect(isExplorerBannerExposureDue('2026-11-26T12:00:01.000Z', now)).toBe(false)
  })

  it('is due once 7 days have passed', () => {
    expect(isExplorerBannerExposureDue('2026-11-26T12:00:00.000Z', now)).toBe(true)
    expect(isExplorerBannerExposureDue('2026-10-01T00:00:00.000Z', now)).toBe(true)
  })

  it('is due for invalid or future timestamps', () => {
    expect(isExplorerBannerExposureDue('not-a-date', now)).toBe(true)
    expect(isExplorerBannerExposureDue('2027-01-01T00:00:00.000Z', now)).toBe(true)
  })
})
