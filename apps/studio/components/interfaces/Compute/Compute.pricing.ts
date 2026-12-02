/**
 * Overage rates, rounded from the pricing RFC so the arithmetic on screen is legible and the
 * totals land in a realistic range. Experimental: nothing here is agreed, and the UI says so
 * wherever it shows a figure derived from them. Replace with the approved rates and drop
 * `isIllustrative` when pricing is signed off.
 */
export const COMPUTE_OVERAGE_RATES = {
  perVcpuHour: 0.15,
  perGbHour: 0.02,
  isIllustrative: true,
} as const

export interface ComputeOverageLine {
  /** Usage past this dimension's own allowance. Zero when it is within it. */
  hours: number
  cost: number
}

export interface ComputeOverageEstimate {
  vcpu: ComputeOverageLine
  memory: ComputeOverageLine
  total: number
}

const overageLine = (used: number, included: number | null, rate: number) => {
  const hours = included === null ? 0 : Math.max(0, used - included)
  return { hours, cost: hours * rate }
}

/**
 * What the usage past the quota would cost. vCPU and memory are priced separately and each is
 * measured against its own allowance, from what was actually provisioned: memory does not
 * follow vCPU at a fixed ratio, so one cannot be derived from the other, and either can be over
 * while the other is not.
 *
 * `null` when nothing is over, or when the plan sets no quota to exceed.
 */
export const estimateComputeOverage = (
  usage: { vcpuHours: number; gbHours: number },
  included: { vcpuHours: number | null; gbHours: number | null }
): ComputeOverageEstimate | null => {
  if (included.vcpuHours === null && included.gbHours === null) return null

  const vcpu = overageLine(usage.vcpuHours, included.vcpuHours, COMPUTE_OVERAGE_RATES.perVcpuHour)
  const memory = overageLine(usage.gbHours, included.gbHours, COMPUTE_OVERAGE_RATES.perGbHour)
  if (vcpu.hours <= 0 && memory.hours <= 0) return null

  return { vcpu, memory, total: vcpu.cost + memory.cost }
}
