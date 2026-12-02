import { describe, expect, it } from 'vitest'

import { COMPUTE_OVERAGE_RATES, estimateComputeOverage } from './Compute.pricing'

const INCLUDED = { vcpuHours: 8, gbHours: 16 }

describe('estimateComputeOverage', () => {
  it('reports nothing while both dimensions are inside their allowance', () => {
    expect(estimateComputeOverage({ vcpuHours: 7, gbHours: 15 }, INCLUDED)).toBeNull()
    expect(estimateComputeOverage({ vcpuHours: 8, gbHours: 16 }, INCLUDED)).toBeNull()
  })

  it('reports nothing when the plan sets no quota to exceed', () => {
    expect(
      estimateComputeOverage({ vcpuHours: 120, gbHours: 240 }, { vcpuHours: null, gbHours: null })
    ).toBeNull()
  })

  it('bills only the hours past each allowance, not the whole period', () => {
    const overage = estimateComputeOverage({ vcpuHours: 10, gbHours: 20 }, INCLUDED)

    expect(overage?.vcpu.hours).toBeCloseTo(2, 10)
    expect(overage?.memory.hours).toBeCloseTo(4, 10)
  })

  it('measures memory against its own allowance rather than deriving it from vCPU', () => {
    // An idling instance keeps a memory minimum while its vCPU drops, so memory can be over
    // while vCPU is not. A fixed ratio would have reported no memory overage here.
    const overage = estimateComputeOverage({ vcpuHours: 6, gbHours: 19 }, INCLUDED)

    expect(overage?.vcpu.hours).toBe(0)
    expect(overage?.vcpu.cost).toBe(0)
    expect(overage?.memory.hours).toBeCloseTo(3, 10)
  })

  it('prices each dimension at its own rate and totals them', () => {
    const overage = estimateComputeOverage({ vcpuHours: 10, gbHours: 20 }, INCLUDED)

    expect(overage?.vcpu.cost).toBeCloseTo(2 * COMPUTE_OVERAGE_RATES.perVcpuHour, 10)
    expect(overage?.memory.cost).toBeCloseTo(4 * COMPUTE_OVERAGE_RATES.perGbHour, 10)
    expect(overage?.total).toBeCloseTo((overage?.vcpu.cost ?? 0) + (overage?.memory.cost ?? 0), 10)
  })
})
