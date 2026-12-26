import { describe, expect, it } from 'vitest'

import { getOtpExpiryMessage } from './UserOverview.utils'

describe('getOtpExpiryMessage', () => {
  it.each([
    [1, '1 second'],
    [45, '45 seconds'],
    [60, '1 minute'],
    [90, '1 minute and 30 seconds'],
    [121, '2 minutes and 1 second'],
    [3600, '60 minutes'],
  ])('formats an expiry of %i seconds', (seconds, duration) => {
    expect(getOtpExpiryMessage('The link', seconds)).toBe(`The link is valid for ${duration}`)
  })

  it.each([undefined, 0])('returns no message for an expiry of %s', (seconds) => {
    expect(getOtpExpiryMessage('The link', seconds)).toBeUndefined()
  })
})
