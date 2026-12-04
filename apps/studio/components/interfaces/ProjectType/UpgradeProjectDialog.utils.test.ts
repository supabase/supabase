import { describe, expect, it } from 'vitest'

import { getDedicatedUpgradeQuote, getUpgradeStepIndex } from './UpgradeProjectDialog.utils'

describe('getDedicatedUpgradeQuote', () => {
  it('stops a Free Plan organization at its Dedicated project limit, so the plan must change first', () => {
    const quote = getDedicatedUpgradeQuote({
      isFreePlan: true,
      sparkProjectCount: 3,
      dedicatedProjectCount: 2,
      microComputePrice: 10,
    })
    expect(quote).toEqual({ status: 'plan-limit', limit: 2 })
  })

  it('keeps the upgrade free while a Free Plan organization has room for another project', () => {
    const quote = getDedicatedUpgradeQuote({
      isFreePlan: true,
      sparkProjectCount: 3,
      dedicatedProjectCount: 1,
      microComputePrice: 10,
    })
    expect(quote).toMatchObject({ status: 'ready', before: 0, after: 0 })
  })

  it("lets the plan's compute credit pay for a paid organization's first Dedicated project", () => {
    const quote = getDedicatedUpgradeQuote({
      isFreePlan: false,
      sparkProjectCount: 3,
      dedicatedProjectCount: 0,
      microComputePrice: 10,
    })
    expect(quote).toEqual({ status: 'ready', before: 0, after: 0 })
  })

  it('charges Micro compute once the credit is used by another Dedicated project', () => {
    const quote = getDedicatedUpgradeQuote({
      isFreePlan: false,
      sparkProjectCount: 3,
      dedicatedProjectCount: 1,
      microComputePrice: 10,
    })
    expect(quote).toEqual({ status: 'ready', before: 0, after: 10 })
  })

  it('takes the $1 Spark charge off the bill when the organization is past its free Spark projects', () => {
    const quote = getDedicatedUpgradeQuote({
      isFreePlan: false,
      sparkProjectCount: 101,
      dedicatedProjectCount: 1,
      microComputePrice: 10,
    })
    expect(quote).toMatchObject({ status: 'ready', before: 1, after: 10 })
  })
})

describe('getUpgradeStepIndex', () => {
  it('moves through the steps as the upgrade runs, and holds the last one until it finishes', () => {
    const step = (elapsedMs: number) =>
      getUpgradeStepIndex({ elapsedMs, durationMs: 12000, stepCount: 4 })
    expect(step(0)).toBe(0)
    expect(step(3000)).toBe(1)
    expect(step(11999)).toBe(3)
    expect(step(20000)).toBe(3)
  })
})
