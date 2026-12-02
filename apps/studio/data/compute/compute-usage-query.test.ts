import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { beforeAll, describe, expect, it } from 'vitest'

import { computeOrgUsageQueryOptions } from './compute-usage-query'
import {
  COMPUTE_BURST_FLOOR_RATIO,
  COMPUTE_MEMORY_FLOOR_GB,
  sumBy,
} from '@/components/interfaces/Compute/ComputeUsage.utils'

beforeAll(() => dayjs.extend(utc))

const orgUsage = async (projects: { ref: string; name: string }[] = []) => {
  const options = computeOrgUsageQueryOptions({ orgSlug: 'acme', projects, days: 30 })
  if (typeof options.queryFn !== 'function') throw new Error('expected a queryFn')
  return options.queryFn({} as never)
}

/**
 * The figures are mock, but they still have to agree with each other: a reader who divides
 * vCPU-hours by runtime should land on a plausible average, the three running states should
 * add up to runtime, and anyone adding up the project table should reach the org total. These
 * guard the mock against drifting into numbers that don't reconcile.
 */
describe('computeOrgUsageQueryOptions', () => {
  it('averages vCPU between the idle floor and the largest size', async () => {
    const usage = await orgUsage()
    const runtime = sumBy(usage.points, (point) => point.runningHours)
    const vcpuHours = sumBy(usage.points, (point) => point.vcpuHours)

    // Sizes are 1 and 2 vCPU, so the floor is at least a quarter of 1 and the ceiling 2.
    expect(vcpuHours / runtime).toBeGreaterThanOrEqual(COMPUTE_BURST_FLOOR_RATIO)
    expect(vcpuHours / runtime).toBeLessThanOrEqual(2)
  })

  it('counts memory on its own, never below the per-instance minimum', async () => {
    const usage = await orgUsage()
    const runtime = sumBy(usage.points, (point) => point.runningHours)
    const gbHours = sumBy(usage.points, (point) => point.gbHours)

    expect(gbHours).toBeGreaterThanOrEqual(runtime * COMPUTE_MEMORY_FLOOR_GB)
  })

  it('splits running hours into active, waiting and idle with nothing left over', async () => {
    const usage = await orgUsage()

    usage.points.forEach((point) => {
      expect(point.activeHours + point.waitingHours + point.idleHours).toBeCloseTo(
        point.runningHours,
        1
      )
    })
  })

  it('adds the project rows up to the org totals', async () => {
    const usage = await orgUsage()

    expect(sumBy(usage.byProject, (row) => row.vcpuHours)).toBeCloseTo(
      sumBy(usage.points, (point) => point.vcpuHours),
      6
    )
    expect(sumBy(usage.byProject, (row) => row.gbHours)).toBeCloseTo(
      sumBy(usage.points, (point) => point.gbHours),
      6
    )
  })

  it('generates against the projects it is given, not a fixed set', async () => {
    const usage = await orgUsage([
      { ref: 'alpha', name: 'Alpha' },
      { ref: 'beta', name: 'Beta' },
    ])

    expect(usage.byProject.map((row) => row.projectName).sort()).toEqual(['Alpha', 'Beta'])
  })

  it('returns the same figures for the same projects, so a re-render does not move them', async () => {
    const projects = [{ ref: 'alpha', name: 'Alpha' }]
    const [first, second] = await Promise.all([orgUsage(projects), orgUsage(projects)])

    expect(sumBy(second.points, (point) => point.vcpuHours)).toBe(
      sumBy(first.points, (point) => point.vcpuHours)
    )
  })
})
