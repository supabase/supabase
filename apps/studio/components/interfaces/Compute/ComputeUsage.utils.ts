/**
 * runningHours — wall-clock hours instances were up. This is what billing is based on: an idle
 *                instance bills exactly like a busy one, because the VM is still running.
 * activeHours  — of those, hours spent computing
 * waitingHours — idle but waiting on something else (a database, an LLM, a warehouse load)
 * idleHours    — idle and waiting on nothing; the time a user could reclaim by stopping it
 * vcpuHours    — vCPU actually provisioned, summed over time. Instances burst between a floor
 *                and their size, so this sits below "runningHours x size" whenever they idle.
 * gbHours      — memory actually provisioned, summed over time. Not a fixed multiple of
 *                vcpuHours: at the floor, memory has a minimum of its own.
 */
export interface ComputeUsagePoint {
  timestamp: string
  runningHours: number
  activeHours: number
  waitingHours: number
  idleHours: number
  vcpuHours: number
  gbHours: number
  /** Mean number of instances live during the bucket. */
  instances: number
  requests: number
}

export interface ComputeUsageBySize {
  size: string
  runningHours: number
}

export interface ComputeUsageByProject {
  projectRef: string
  projectName: string
  deployments: number
  instances: number
  runningHours: number
  activeHours: number
  waitingHours: number
  idleHours: number
  vcpuHours: number
  gbHours: number
  requests: number
}

export const sumBy = <T>(items: T[], select: (item: T) => number): number =>
  items.reduce((total, item) => total + select(item), 0)

/* ------------------------------------------------------------------ *
 * Consumption model                                                   *
 * ------------------------------------------------------------------ */

/**
 * How AWS microVMs provision a worker, as described by Pricing & Billing: the size a customer
 * picks is the ceiling, the VM idles at a quarter of it, and bursts up when it has work. These
 * are assumptions for the prototype, not measurements, and hold only if Compute ships on AWS
 * microVMs rather than self-hosted infrastructure.
 */
export const COMPUTE_BURST_FLOOR_RATIO = 0.25

/**
 * Memory follows vCPU at 2 GB per vCPU down to a minimum of 0.5 GB. Below 0.25 vCPU that
 * minimum takes over — 0.125 vCPU still has 0.5 GB (1:4), 0.0625 vCPU too (1:8) — which is why
 * GB-hours can grow faster than vCPU-hours and is never derived from it.
 */
export const COMPUTE_MEMORY_FLOOR_GB = 0.5
const GB_PER_VCPU_ABOVE_FLOOR = 2

export const getProvisionedMemoryGb = (vcpu: number) =>
  Math.max(COMPUTE_MEMORY_FLOOR_GB, vcpu * GB_PER_VCPU_ABOVE_FLOOR)

/**
 * Time-weighted vCPU while running: what an instance actually averaged, between its floor and
 * its size. `null` when nothing ran, rather than a misleading zero.
 */
export const getAverageVcpu = (vcpuHours: number, runningHours: number) =>
  runningHours > 0 ? vcpuHours / runningHours : null

/** Share of running time spent idle and waiting on nothing. */
export const getIdleShare = (idleHours: number, runningHours: number) =>
  runningHours > 0 ? idleHours / runningHours : null

/* ------------------------------------------------------------------ *
 * Burn-down                                                           *
 * ------------------------------------------------------------------ */

export type ComputeAllowanceStatus = 'healthy' | 'warning' | 'exhausted' | 'unlimited'

export interface ComputeBurndownPoint {
  timestamp: string
  used: number
}

export interface ComputeBurndown {
  points: ComputeBurndownPoint[]
  used: number
  /** `null` when there is no fixed allowance. */
  allowance: number | null
  remaining: number | null
  usedRatio: number | null
  warningAt: number | null
  status: ComputeAllowanceStatus
}

export const buildComputeBurndown = (
  points: ComputeUsagePoint[],
  select: (point: ComputeUsagePoint) => number,
  allowance: number | null,
  warningThreshold: number
): ComputeBurndown => {
  let running = 0
  const burndownPoints = points.map((point) => {
    running += select(point)
    return { timestamp: point.timestamp, used: Number(running.toFixed(2)) }
  })

  const used = Number(running.toFixed(2))

  if (allowance === null || allowance <= 0) {
    return {
      points: burndownPoints,
      used,
      allowance: null,
      remaining: null,
      usedRatio: null,
      warningAt: null,
      status: 'unlimited',
    }
  }

  const usedRatio = used / allowance
  const status: ComputeAllowanceStatus =
    usedRatio >= 1 ? 'exhausted' : usedRatio >= warningThreshold ? 'warning' : 'healthy'

  return {
    points: burndownPoints,
    used,
    allowance,
    remaining: Number(Math.max(0, allowance - used).toFixed(2)),
    usedRatio,
    warningAt: allowance * warningThreshold,
    status,
  }
}

/* ------------------------------------------------------------------ *
 * Aggregation                                                         *
 * ------------------------------------------------------------------ */

export const aggregateUsageBySize = (
  rows: { size: string; runningHours: number }[]
): ComputeUsageBySize[] => {
  const bySize = new Map<string, number>()
  for (const row of rows) {
    bySize.set(row.size, (bySize.get(row.size) ?? 0) + row.runningHours)
  }

  return [...bySize.entries()]
    .map(([size, runningHours]) => ({ size, runningHours: Number(runningHours.toFixed(2)) }))
    .sort((a, b) => b.runningHours - a.runningHours)
}

/* ------------------------------------------------------------------ *
 * Formatting                                                          *
 * ------------------------------------------------------------------ */

/**
 * Compute reads in vCPU-hours everywhere, including below an hour, so the precision has to
 * carry small values rather than rounding them to nothing: 0.04 is a real figure against an
 * 8.33 allowance, and "0.0" is not. One decimal holds up to 100 so a 16.7 GB-hrs allowance
 * does not round to 17 and read as met when it is already exceeded.
 */
export const formatDecimal = (value: number) => {
  const maximumFractionDigits = value < 1 ? 2 : value < 100 ? 1 : 0
  return value.toLocaleString(undefined, { maximumFractionDigits })
}

export const formatComputeHours = (hours: number): string => `${formatDecimal(hours)} hrs`

/**
 * Both sides of a quota comparison have to read in one unit — scaling each number on its own
 * size is how "1,067 vCPU-hrs of 500 vCPU-min" happens, which compares nothing. The unit is
 * written once, after the pair.
 */
export const formatVcpuQuota = (usedVcpuHours: number, includedVcpuHours: number | null) => {
  if (includedVcpuHours === null) return `${formatDecimal(usedVcpuHours)} vCPU-hrs`
  return `${formatDecimal(usedVcpuHours)}/${formatDecimal(includedVcpuHours)} vCPU-hrs`
}

/** Counts carry no unit, so the pair is all there is to say. */
export const formatCapacityQuota = (used: number, limit: number | null) =>
  limit === null ? used.toLocaleString() : `${used.toLocaleString()}/${limit.toLocaleString()}`

export const formatVcpuHours = (hours: number): string => `${formatDecimal(hours)} vCPU-hrs`

export const formatGbHours = (hours: number): string => `${formatDecimal(hours)} GB-hrs`

export const formatPercentage = (ratio: number): string => `${Math.round(ratio * 100)}%`

export const formatComputeRequests = (requests: number): string => {
  if (requests >= 1_000_000) return `${(requests / 1_000_000).toFixed(1)}M`
  if (requests >= 1_000) return `${(requests / 1_000).toFixed(1)}K`
  return requests.toLocaleString()
}

/* ------------------------------------------------------------------ *
 * Capacity headroom                                                   *
 * ------------------------------------------------------------------ */

/**
 * A capacity limit is never "80% used" in any way a developer can act on — what they want to
 * know is whether the next deploy fits. At 50 instances a ratio warning fires with ten slots
 * still free; at 2 it fires with none. So capacity warns on absolute headroom instead, and
 * the number of slots left is the whole message.
 */
export const COMPUTE_CAPACITY_WARNING_SLOTS = 2

export type ComputeCapacityStatus = 'available' | 'low' | 'full' | 'exceeded' | 'unlimited'

export interface ComputeCapacity {
  status: ComputeCapacityStatus
  used: number
  /** `null` when the plan sets no fixed cap. */
  limit: number | null
  /** Slots still free. Negative when more are running than the plan allows. */
  remaining: number | null
  /** Headroom phrased for a meter or a CLI footer. `null` when there is no cap. */
  label: string | null
}

export const getComputeCapacity = (used: number, limit: number | null): ComputeCapacity => {
  if (limit === null) {
    return { status: 'unlimited', used, limit: null, remaining: null, label: null }
  }

  const remaining = limit - used

  if (remaining < 0) {
    return {
      status: 'exceeded',
      used,
      limit,
      remaining,
      label: `${-remaining} over the limit`,
    }
  }

  if (remaining === 0) {
    return { status: 'full', used, limit, remaining, label: 'No room for more' }
  }

  // Headroom is only worth saying when it is nearly gone. "Room for 48 more" is noise next to
  // a counter that already reads 2/50.
  const isLow = remaining <= COMPUTE_CAPACITY_WARNING_SLOTS

  return {
    status: isLow ? 'low' : 'available',
    used,
    limit,
    remaining,
    label: isLow ? `Room for ${remaining} more` : null,
  }
}
