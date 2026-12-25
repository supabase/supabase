import { describe, expect, it } from 'vitest'

import { formatOtpExpiry } from './UserOverview.utils'

describe('formatOtpExpiry', () => {
  it('formats an expiry of exactly one minute', () => {
    expect(formatOtpExpiry(60)).toBe('1 minute')
  })

  it('formats an expiry under one minute', () => {
    expect(formatOtpExpiry(1)).toBe('1 second')
    expect(formatOtpExpiry(45)).toBe('45 seconds')
  })

  it('formats minutes and seconds', () => {
    expect(formatOtpExpiry(90)).toBe('1 minute and 30 seconds')
    expect(formatOtpExpiry(121)).toBe('2 minutes and 1 second')
  })

  it('omits the seconds for whole minutes', () => {
    expect(formatOtpExpiry(3600)).toBe('60 minutes')
  })
})
