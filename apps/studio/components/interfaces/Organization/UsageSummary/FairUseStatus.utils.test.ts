import { describe, expect, it } from 'vitest'

import { FAIR_USE_TONES, getFairUseCopy, getFairUseSteps } from './FairUseStatus.utils'
import { MOCK_METER_CATALOG as catalog } from '@/data/usage-insights/usage-insights.mock'
import type { FairUseStatus } from '@/data/usage-insights/usage-insights.types'

const GIB = 1024 ** 3
const NOW = Date.parse('2026-12-01T13:00:00.000Z')

const GRACE: FairUseStatus = {
  state: 'grace_period',
  trigger: {
    meter: 'egress',
    sku: 'uncached',
    quota: 5 * GIB,
    exceeded_at: '2026-11-29T00:00:00.000Z',
  },
  grace_period: { start: '2026-11-29T00:00:00.000Z', end: '2026-12-30T00:00:00.000Z' },
  watch_period: { start: '2026-12-30T00:00:00.000Z', end: '2027-03-30T00:00:00.000Z' },
  restriction: null,
  check_cadence: 'daily',
}
const WATCH: FairUseStatus = { ...GRACE, state: 'watch_period' }
const RESTRICTED: FairUseStatus = {
  ...GRACE,
  state: 'restricted',
  restriction: { start: '2027-01-12T00:00:00.000Z', end: '2027-01-22T00:00:00.000Z' },
}

const currentStep = (status: FairUseStatus) =>
  getFairUseSteps(status, { now: NOW }).find((step) => step.status === 'current')?.label

describe('fair-use stepper', () => {
  it('marks the current step for each state', () => {
    expect(currentStep({ ...GRACE, state: 'within_quota' })).toBe('Within quota')
    expect(currentStep(GRACE)).toBe('Grace period')
    expect(currentStep(WATCH)).toBe('Watch period')
    expect(currentStep(RESTRICTED)).toBe('Restricted')
  })

  it('dates each step, with the days left in the grace period', () => {
    const steps = getFairUseSteps(GRACE, { now: NOW })
    expect(steps.map((step) => step.dates)).toEqual([
      'Until 29 Nov',
      '29 Nov – 30 Dec · 29 days left',
      '30 Dec – 30 Mar',
      '',
    ])
    expect(steps.map((step) => step.status)).toEqual([
      'complete',
      'current',
      'upcoming',
      'upcoming',
    ])
    expect(steps[3].condition).toBe('Only if exceeded again')
  })

  it('drops the condition once projects are restricted', () => {
    const [, , , restricted] = getFairUseSteps(RESTRICTED, { now: NOW })
    expect(restricted).toMatchObject({ dates: 'Since 12 Jan', condition: undefined })
  })

  it('styles grace periods amber, watch periods with a red marker and restrictions red', () => {
    expect(FAIR_USE_TONES).toEqual({
      within_quota: 'neutral',
      grace_period: 'warning',
      watch_period: 'watch',
      restricted: 'destructive',
    })
  })
})

describe('fair-use copy', () => {
  it('says what happened and what happens next, with dates', () => {
    expect(getFairUseCopy(GRACE, { catalog })).toEqual({
      heading: 'Your organization is in a grace period until 30 Dec',
      body: 'Egress went over the 5 GB quota on 29 Nov. Nothing is restricted now. If any quota is exceeded again between 30 Dec and 30 Mar, your projects will be restricted and API requests will fail.',
    })
  })

  it('warns that the watch period restricts on the next breach', () => {
    expect(getFairUseCopy(WATCH, { catalog }).heading).toBe(
      'Your organization is in a watch period until 30 Mar'
    )
  })

  it('explains restrictions and when they lift', () => {
    expect(getFairUseCopy(RESTRICTED, { catalog })).toEqual({
      heading: "Your organization's projects are restricted",
      body: 'A quota was exceeded again during the watch period. API requests return 402 until the next cycle starts on 22 Jan, or until you upgrade.',
    })
  })

  it('adds that over-quota usage is free with the spend cap on', () => {
    expect(getFairUseCopy(GRACE, { catalog, isSpendCapOn: true }).body).toContain(
      "Usage over quota isn't charged while the spend cap is on."
    )
  })
})
