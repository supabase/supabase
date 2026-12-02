import { queryOptions } from '@tanstack/react-query'
import dayjs from 'dayjs'

import { computeKeys } from './keys'
import { parseComputeSize } from '@/components/interfaces/Compute/Compute.utils'
import type {
  ComputeUsageByProject,
  ComputeUsagePoint,
} from '@/components/interfaces/Compute/ComputeUsage.utils'
import {
  COMPUTE_BURST_FLOOR_RATIO,
  getProvisionedMemoryGb,
  sumBy,
} from '@/components/interfaces/Compute/ComputeUsage.utils'
import { IS_PLATFORM } from '@/lib/constants'

/**
 * Compute does not emit usage telemetry yet — there is no metering rollup behind
 * `/v2/projects/{ref}/compute`. These surfaces run on generated figures so the shape of the
 * usage story can be reviewed ahead of the backend.
 *
 * The generator is seeded off the identifiers it is given, so a given instance or project
 * always renders the same numbers. Swapping in the real endpoint means replacing the two
 * `queryFn`s below; nothing in the components changes.
 */

/** Deterministic hash, so the same name always produces the same series. */
const hashSeed = (...parts: (string | number)[]): number => {
  let hash = 2166136261
  for (const part of parts) {
    const value = String(part)
    for (let index = 0; index < value.length; index++) {
      hash ^= value.charCodeAt(index)
      hash = Math.imul(hash, 16777619)
    }
  }
  return hash >>> 0
}

/** mulberry32 — small, stable, and never calls Math.random(). */
const createRandom = (seed: number) => {
  let state = seed >>> 0 || 1
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Weekends run quieter than weekdays. A daily bucket has no hour-of-day to shape, so this
 * is the only cycle that actually shows up at this granularity.
 */
const WEEKEND_WEIGHT = 0.65
const dayOfWeekWeight = (day: dayjs.Dayjs) =>
  day.day() === 0 || day.day() === 6 ? WEEKEND_WEIGHT : 1

interface GenerateUsageParams {
  seed: string
  days: number
  size: string
  instances: number
  /** Share of the day the instance is running rather than suspended. */
  dutyCycle: number
  requestsPerRunningHour: number
}

/**
 * How a running instance's time divides, per instance and before daily jitter. Active and
 * waiting are drawn from these ranges; whatever is left is truly idle.
 */
const ACTIVE_SHARE_RANGE = [0.15, 0.5] as const
const WAITING_SHARE_RANGE = [0.1, 0.35] as const

const round2 = (value: number) => Number(value.toFixed(2))

const between = (random: () => number, [min, max]: readonly [number, number]) =>
  min + random() * (max - min)

const generateUsagePoints = ({
  seed,
  days,
  size,
  instances,
  dutyCycle,
  requestsPerRunningHour,
}: GenerateUsageParams): ComputeUsagePoint[] => {
  const random = createRandom(hashSeed(seed))
  const baseActive = between(random, ACTIVE_SHARE_RANGE)
  const baseWaiting = between(random, WAITING_SHARE_RANGE)

  // The size is the ceiling an instance bursts to; it idles at a fraction of it.
  const ceilingVcpu = parseComputeSize(size)?.vcpu ?? 0
  const floorVcpu = ceilingVcpu * COMPUTE_BURST_FLOOR_RATIO
  const ceilingGb = getProvisionedMemoryGb(ceilingVcpu)
  const floorGb = getProvisionedMemoryGb(floorVcpu)

  const start = dayjs()
    .utc()
    .subtract(days - 1, 'day')
    .startOf('day')

  return Array.from({ length: days }, (_, index) => {
    const day = start.add(index, 'day')
    const variation = 0.75 + random() * 0.5
    const dailyDuty = Math.min(1, dutyCycle * variation * dayOfWeekWeight(day))
    const runningHours = 24 * dailyDuty * instances
    const liveInstances = instances * Math.min(1, dailyDuty * 1.4)

    const activeShare = Math.min(0.9, baseActive * (0.8 + random() * 0.4))
    const waitingShare = Math.min(1 - activeShare, baseWaiting * (0.8 + random() * 0.4))
    const activeHours = runningHours * activeShare
    const waitingHours = runningHours * waitingShare
    const idleHours = runningHours - activeHours - waitingHours

    // Billing follows what was provisioned, not what was busy: waiting and idle both sit at
    // the floor, and both bill.
    const floorHours = waitingHours + idleHours
    const vcpuHours = activeHours * ceilingVcpu + floorHours * floorVcpu
    const gbHours = activeHours * ceilingGb + floorHours * floorGb

    return {
      timestamp: day.toISOString(),
      runningHours: round2(runningHours),
      activeHours: round2(activeHours),
      waitingHours: round2(waitingHours),
      idleHours: round2(idleHours),
      vcpuHours: round2(vcpuHours),
      gbHours: round2(gbHours),
      instances: round2(liveInstances),
      requests: Math.round(runningHours * requestsPerRunningHour * (0.7 + random() * 0.6)),
    }
  })
}

type ComputeUsageTotals = Omit<ComputeUsagePoint, 'timestamp' | 'instances'>

const sumUsage = (points: ComputeUsagePoint[]): ComputeUsageTotals => ({
  runningHours: round2(sumBy(points, (point) => point.runningHours)),
  activeHours: round2(sumBy(points, (point) => point.activeHours)),
  waitingHours: round2(sumBy(points, (point) => point.waitingHours)),
  idleHours: round2(sumBy(points, (point) => point.idleHours)),
  vcpuHours: round2(sumBy(points, (point) => point.vcpuHours)),
  gbHours: round2(sumBy(points, (point) => point.gbHours)),
  requests: sumBy(points, (point) => point.requests),
})

const mergeSeries = (series: ComputeUsagePoint[][], days: number): ComputeUsagePoint[] =>
  Array.from({ length: days }, (_, index) => {
    const bucket = series.map((points) => points[index]).filter(Boolean)
    return {
      timestamp: bucket[0]?.timestamp ?? dayjs().utc().toISOString(),
      instances: round2(sumBy(bucket, (point) => point.instances)),
      ...sumUsage(bucket),
    }
  })

/* ------------------------------------------------------------------ *
 * Per-instance usage                                                  *
 * ------------------------------------------------------------------ */

export interface ComputeInstanceUsageVariables {
  projectRef?: string
  name?: string
  size?: string
  instances?: number
  days?: number
}

export interface ComputeInstanceUsage {
  points: ComputeUsagePoint[]
  size: string
}

/**
 * Workers here are invocation-shaped: they run for minutes at a time and suspend in between,
 * which is the workload the included vCPU-hour quota and the per-invocation duration cap
 * describe. A steadily-held worker would be two orders of magnitude higher and would put
 * every figure in the product thousands of times over its own allowance.
 */
const INVOCATION_DUTY_CYCLE = 0.005

export const computeInstanceUsageQueryOptions = ({
  projectRef,
  name,
  size = '2gb-1vcpu',
  instances = 1,
  days = 30,
}: ComputeInstanceUsageVariables) =>
  queryOptions({
    queryKey: computeKeys.usage(projectRef, name, { size, instances, days }),
    queryFn: async (): Promise<ComputeInstanceUsage> => ({
      size,
      points: generateUsagePoints({
        seed: `${projectRef}:${name}`,
        days,
        size,
        instances,
        dutyCycle: INVOCATION_DUTY_CYCLE,
        requestsPerRunningHour: 820,
      }),
    }),
    enabled: IS_PLATFORM && projectRef !== undefined && name !== undefined,
    staleTime: Infinity,
  })

/* ------------------------------------------------------------------ *
 * Project-wide usage                                                  *
 * ------------------------------------------------------------------ */

export interface ComputeProjectUsageVariables {
  projectRef?: string
  /** The project's instances, so usage reflects what is actually deployed. */
  instances?: { name: string; size: string; declaredInstances: number }[]
  days?: number
}

export interface ComputeProjectUsage extends ComputeUsageTotals {
  points: ComputeUsagePoint[]
}

/** Sums each instance's generated series into one project-level total. */
export const computeProjectUsageQueryOptions = ({
  projectRef,
  instances = [],
  days = 30,
}: ComputeProjectUsageVariables) =>
  queryOptions({
    queryKey: computeKeys.projectUsage(projectRef, instances, days),
    queryFn: async (): Promise<ComputeProjectUsage> => {
      const perInstance = instances.map((instance) =>
        generateUsagePoints({
          seed: `${projectRef}:${instance.name}`,
          days,
          size: instance.size,
          instances: instance.declaredInstances,
          dutyCycle: INVOCATION_DUTY_CYCLE,
          requestsPerRunningHour: 820,
        })
      )

      const points = mergeSeries(perInstance, days)
      return { points, ...sumUsage(points) }
    },
    enabled: IS_PLATFORM && projectRef !== undefined && instances.length > 0,
    staleTime: Infinity,
  })

/* ------------------------------------------------------------------ *
 * Org-wide usage                                                      *
 * ------------------------------------------------------------------ */

/** The organization's real projects. Only the usage figures draped over them are mock. */
export interface ComputeUsageProject {
  ref: string
  name: string
}

export interface ComputeOrgUsageVariables {
  orgSlug?: string
  projects: ComputeUsageProject[]
  projectRef?: string | null
  days?: number
}

export interface ComputeOrgUsage {
  points: ComputeUsagePoint[]
  byProject: ComputeUsageByProject[]
  instanceRows: { size: string; runningHours: number }[]
  deployments: number
  instances: number
}

/**
 * Usage profiles draped over the organization's real projects, so the table names projects a
 * reader recognises instead of invented ones. Only the figures are mock.
 *
 * Shapes are sized against the RFC's included quota. Instances here are
 * invocation-shaped — running for minutes at a time, not held open — which is the workload
 * the quota and the per-invocation duration cap describe. A handful of projects land the org
 * a few times over the quota so the overage path is visible without the figures reading as
 * absurd. Note the 2 vCPU profiles consume the quota twice as fast as their runtime suggests.
 */
const USAGE_PROFILES = [
  { size: '4gb-2vcpu', deployments: 1, instances: 2, dutyCycle: 0.007 },
  { size: '4gb-2vcpu', deployments: 1, instances: 1, dutyCycle: 0.005 },
  { size: '2gb-1vcpu', deployments: 1, instances: 1, dutyCycle: 0.004 },
  { size: '2gb-1vcpu', deployments: 1, instances: 1, dutyCycle: 0.003 },
  { size: '2gb-1vcpu', deployments: 1, instances: 1, dutyCycle: 0.001 },
] as const

/** Stand-ins for when the real project list has not loaded, or there is none to read. */
const FALLBACK_PROJECTS: ComputeUsageProject[] = [
  { ref: 'prod-api', name: 'Production API' },
  { ref: 'media-jobs', name: 'Media jobs' },
  { ref: 'webhooks', name: 'Webhook relay' },
  { ref: 'staging', name: 'Staging' },
  { ref: 'sandbox', name: 'Sandbox' },
]

/** Stable per project, so a project keeps its shape across renders and timeframes. */
const profileFor = (ref: string) => USAGE_PROFILES[hashSeed(ref) % USAGE_PROFILES.length]

export const computeOrgUsageQueryOptions = ({
  orgSlug,
  projects: orgProjects,
  projectRef,
  days = 30,
}: ComputeOrgUsageVariables) =>
  queryOptions({
    queryKey: computeKeys.orgUsage(orgSlug, orgProjects, projectRef, days),
    queryFn: async (): Promise<ComputeOrgUsage> => {
      const source = orgProjects.length > 0 ? orgProjects : FALLBACK_PROJECTS
      const projects = (projectRef ? source.filter((p) => p.ref === projectRef) : source).map(
        (project) => ({ ...project, ...profileFor(project.ref) })
      )

      const perProject = projects.map((project) => ({
        project,
        points: generateUsagePoints({
          seed: `${orgSlug}:${project.ref}`,
          days,
          size: project.size,
          instances: project.instances,
          dutyCycle: project.dutyCycle,
          requestsPerRunningHour: 640,
        }),
      }))

      const points = mergeSeries(
        perProject.map((entry) => entry.points),
        days
      )

      const projectRows = perProject.map(({ project, points: projectPoints }) => ({
        size: project.size,
        usage: {
          projectRef: project.ref,
          projectName: project.name,
          deployments: project.deployments,
          instances: project.instances,
          ...sumUsage(projectPoints),
        } satisfies ComputeUsageByProject,
      }))

      const byProject = projectRows
        .map((row) => row.usage)
        .sort((a, b) => b.vcpuHours - a.vcpuHours)

      return {
        points,
        byProject,
        deployments: sumBy(byProject, (row) => row.deployments),
        instances: sumBy(byProject, (row) => row.instances),
        instanceRows: projectRows.map((row) => ({
          size: row.size,
          runningHours: row.usage.runningHours,
        })),
      }
    },
    enabled: IS_PLATFORM && orgSlug !== undefined,
    staleTime: Infinity,
  })
