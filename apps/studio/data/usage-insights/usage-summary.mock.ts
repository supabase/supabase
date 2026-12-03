// Mocked usage summary for the org usage page.
//
// TODO(usage-insights): delete this file once the usage API serves
//   - GET /v1/organizations/{slug}/usage/cycles
//   - GET /v1/organizations/{slug}/usage/summary
//   - GET /v1/organizations/{slug}/usage/costs
//   - GET /v1/organizations/{slug}/usage/fair-use
// The real endpoints read org-level values from `usage_org_hourly`, project splits from
// `usage_hourly`, and costs from the price book through the cost layer. The mock can't know the
// organization's plan, so callers pass it as a hint (`MockOrganizationHint`).
//
// Figures follow the spec's mock data:
//   - Paid: `acme-corp` on Pro, cycle 16 Nov – 16 Dec 2026, day 16, total $177.57 after credits.
//   - Free: `maya-side-projects`, cycle 22 Nov – 22 Dec 2026, day 10, in a grace period since
//     29 Nov after egress went over its 5 GB quota.
// Both are read up to the same watermark, 1 Dec 2026 13:00 UTC.

import { getServiceGroup } from './meter-catalog.utils'
import type {
  FairUseStatus,
  MeterCatalog,
  UsageCostSeries,
  UsageCostSeriesGroup,
  UsageCostSeriesRequest,
  UsageCycle,
  UsageCycles,
  UsagePlanId,
  UsageProject,
  UsageSummary,
  UsageSummaryLine,
  UsageSummaryProject,
  UsageSummaryRequest,
} from './usage-insights.types'
import { EGRESS_DAILY_GB, getMockProjectByName, MOCK_USAGE_DATA_THROUGH } from './usage-series.mock'
import {
  DAY_MS,
  getCycleDays,
  getDailyCosts,
  getQuotaUsedUpAt,
  roundCents,
  sum,
  type CycleDay,
  type LinePricing,
} from './usage-summary.aggregate'

const GB = 1_000_000_000
const MB = 1_000_000
const MILLION = 1_000_000

/** What the real endpoints know about the organization, and the mock has to be told. */
export interface MockOrganizationHint {
  planId: UsagePlanId
  planName: string
  isSpendCapEnabled: boolean
}

// ---------------------------------------------------------------------------
// Deterministic randomness
// ---------------------------------------------------------------------------

function hash(...parts: Array<string | number>) {
  let value = 2166136261
  for (const char of parts.join('|')) {
    value ^= char.charCodeAt(0)
    value = Math.imul(value, 16777619)
  }
  return (value >>> 0) / 4294967296
}

// ---------------------------------------------------------------------------
// Cycles
// ---------------------------------------------------------------------------

const PAID_CYCLE_START = '2026-11-16T00:00:00.000Z'
const FREE_CYCLE_START = '2026-11-22T00:00:00.000Z'
const CYCLE_COUNT = 6

const addMonths = (iso: string, months: number) => {
  const date = new Date(iso)
  date.setUTCMonth(date.getUTCMonth() + months)
  return date.toISOString()
}

function getCycles(planId: UsagePlanId): UsageCycle[] {
  const currentStart = planId === 'free' ? FREE_CYCLE_START : PAID_CYCLE_START
  return Array.from({ length: CYCLE_COUNT }, (_, idx) => ({
    start: addMonths(currentStart, -idx),
    end: addMonths(currentStart, 1 - idx),
    is_current: idx === 0,
  }))
}

function resolveCycle(planId: UsagePlanId, cycleStart: string | undefined) {
  const cycles = getCycles(planId)
  if (!cycleStart) return cycles[0]
  const start = Date.parse(cycleStart)
  return cycles.find((cycle) => Date.parse(cycle.start) === start) ?? cycles[0]
}

// ---------------------------------------------------------------------------
// Line specs
// ---------------------------------------------------------------------------

interface MockLineSpec {
  meter: string
  sku: string | null
  skus_in_use?: string[]
  /** Value at the watermark in the current cycle, in the base unit. */
  value: number
  /** Explicit daily values for the current cycle (see `UsageSummaryLine.daily`). */
  daily?: number[]
  /** The day the quota was used up in the current cycle, which shapes the running total. */
  usedUpOn?: string
  quota?: number
  /** Each project has its own quota. `projectValues` then lists each project's value. */
  isProjectQuota?: boolean
  pricing?: LinePricing
  /** `usage` pricing: the cost at the watermark, which sets the rate. */
  cost?: number
  quotaNote?: string
  /** `[project name, share]`, largest first. */
  projects: Array<[string, number]>
  projectValues?: Array<[string, number]>
  projectCount?: number
  topBreakdown?: { key: string; share: number }
}

/** Placeholder rate for `usage` pricing, replaced by one that hits the spec's cost. */
const CALIBRATED = 1

const PAID_LINES: MockLineSpec[] = [
  {
    meter: 'compute_hours',
    sku: null,
    skus_in_use: ['micro', 'small', 'large'],
    value: 1_492,
    pricing: { mode: 'usage', rate: CALIBRATED },
    cost: 74.29,
    quotaNote: 'Billed hourly by instance size',
    projects: [
      ['storefront-prod', 0.25],
      ['checkout-api', 0.25],
      ['marketing-site', 0.25],
      ['analytics-worker', 0.25],
    ],
  },
  {
    meter: 'replica_compute_hours',
    sku: null,
    skus_in_use: ['medium'],
    value: 373,
    pricing: { mode: 'usage', rate: CALIBRATED },
    cost: 30.66,
    quotaNote: 'Billed hourly by instance size',
    projects: [['storefront-prod', 1]],
  },
  {
    meter: 'branching_compute_hours',
    sku: null,
    skus_in_use: ['micro'],
    value: 214,
    pricing: { mode: 'usage', rate: CALIBRATED },
    cost: 2.88,
    quotaNote: 'Billed hourly by instance size',
    projects: [
      ['feat-checkout', 0.6],
      ['preview-landing', 0.4],
    ],
  },
  {
    meter: 'pitr_hours',
    sku: 'pitr_7',
    value: 373,
    pricing: { mode: 'usage', rate: CALIBRATED },
    cost: 51.1,
    quotaNote: 'Billed hourly',
    projects: [['storefront-prod', 1]],
  },
  {
    meter: 'custom_domain_hours',
    sku: 'default',
    value: 373,
    pricing: { mode: 'usage', rate: CALIBRATED },
    cost: 5.11,
    quotaNote: 'Billed hourly',
    projects: [['storefront-prod', 1]],
  },
  {
    meter: 'egress',
    sku: 'uncached',
    value: sum(EGRESS_DAILY_GB) * GB,
    daily: EGRESS_DAILY_GB.map((_, idx) => sum(EGRESS_DAILY_GB.slice(0, idx + 1)) * GB),
    quota: 250 * GB,
    pricing: { mode: 'quota', quota: 250 * GB, rate: 0.09 / GB },
    projects: [
      ['storefront-prod', 0.46],
      ['marketing-site', 0.22],
      ['analytics-worker', 0.14],
      ['storefront-staging', 0.1],
      ['feat-checkout', 0.08],
    ],
    topBreakdown: { key: 'storage', share: 0.54 },
  },
  {
    meter: 'egress',
    sku: 'cached',
    value: 118.4 * GB,
    quota: 250 * GB,
    pricing: { mode: 'quota', quota: 250 * GB, rate: 0.03 / GB },
    projects: [
      ['storefront-prod', 0.71],
      ['marketing-site', 0.29],
    ],
    topBreakdown: { key: 'storage', share: 0.93 },
  },
  {
    meter: 'logs_ingested',
    sku: 'default',
    value: 26.4 * GB,
    usedUpOn: '2026-11-22',
    quota: 20 * GB,
    pricing: { mode: 'quota', quota: 20 * GB, rate: 0.5 / GB },
    projects: [
      ['storefront-prod', 0.48],
      ['checkout-api', 0.31],
      ['analytics-worker', 0.21],
    ],
    projectCount: 6,
  },
  {
    meter: 'function_invocations',
    sku: 'default',
    value: 3.41 * MILLION,
    usedUpOn: '2026-11-25',
    quota: 2 * MILLION,
    pricing: { mode: 'quota', quota: 2 * MILLION, rate: 2 / MILLION },
    projects: [
      ['checkout-api', 0.64],
      ['storefront-prod', 0.36],
    ],
  },
  {
    meter: 'disk_size',
    sku: 'gp3_extra',
    value: 42,
    pricing: { mode: 'usage', rate: CALIBRATED },
    cost: 2.68,
    quotaNote: '8 GB included per database',
    projects: [
      ['storefront-prod', 0.76],
      ['analytics-worker', 0.24],
    ],
  },
  {
    meter: 'storage_size',
    sku: 'default',
    value: 84.2 * GB,
    quota: 100 * GB,
    pricing: { mode: 'quota', quota: 100 * GB, rate: 0.021 / GB / 730 },
    projects: [
      ['storefront-prod', 0.82],
      ['marketing-site', 0.18],
    ],
  },
  {
    meter: 'image_transformations',
    sku: 'default',
    value: 140,
    usedUpOn: '2026-11-29',
    quota: 100,
    pricing: { mode: 'quota', quota: 100, rate: 0.005 },
    projects: [['storefront-prod', 1]],
  },
  {
    meter: 'realtime_peak_connections',
    sku: 'default',
    value: 312,
    quota: 500,
    pricing: { mode: 'quota', quota: 500, rate: 10 / 1000 },
    projects: [
      ['storefront-prod', 0.71],
      ['checkout-api', 0.29],
    ],
  },
  {
    meter: 'realtime_messages',
    sku: 'default',
    value: 1.2 * MILLION,
    quota: 5 * MILLION,
    pricing: { mode: 'quota', quota: 5 * MILLION, rate: 2.5 / MILLION },
    projects: [
      ['storefront-prod', 0.66],
      ['checkout-api', 0.34],
    ],
  },
  {
    meter: 'auth_mau',
    sku: 'default',
    value: 38_214,
    quota: 100_000,
    pricing: { mode: 'quota', quota: 100_000, rate: 0.00325 },
    projects: [
      ['storefront-prod', 0.88],
      ['checkout-api', 0.12],
    ],
  },
]

const FREE_EGRESS_GB = [0.21, 0.4, 0.64, 0.86, 1.21, 2.11, 4.21, 5.81, 6.41, 6.8]
const FREE_DATABASE_MB = [380, 384, 389, 395, 401, 405, 412, 418, 425, 431]
const FREE_SPLIT: Array<[string, number]> = [
  ['habit-tracker', 0.8],
  ['recipe-box', 0.2],
]

const FREE_LINES: MockLineSpec[] = [
  {
    meter: 'egress',
    sku: 'uncached',
    value: 6.8 * GB,
    daily: FREE_EGRESS_GB.map((value) => value * GB),
    quota: 5 * GB,
    projects: [
      ['habit-tracker', 0.91],
      ['recipe-box', 0.09],
    ],
  },
  {
    meter: 'db_size',
    sku: 'default',
    value: 431 * MB,
    daily: FREE_DATABASE_MB.map((value) => value * MB),
    quota: 500 * MB,
    isProjectQuota: true,
    projects: [
      ['habit-tracker', 0.79],
      ['recipe-box', 0.21],
    ],
    projectValues: [
      ['habit-tracker', 431 * MB],
      ['recipe-box', 114 * MB],
    ],
  },
  {
    meter: 'function_invocations',
    sku: 'default',
    value: 212_480,
    quota: 500_000,
    projects: FREE_SPLIT,
  },
  {
    meter: 'logs_queried',
    sku: 'default',
    value: 31.2 * GB,
    quota: 100 * GB,
    projects: FREE_SPLIT,
  },
  { meter: 'storage_size', sku: 'default', value: 0.31 * GB, quota: GB, projects: FREE_SPLIT },
  {
    meter: 'egress',
    sku: 'cached',
    value: 1.1 * GB,
    quota: 5 * GB,
    projects: FREE_SPLIT,
    topBreakdown: { key: 'storage', share: 0.97 },
  },
  {
    meter: 'realtime_messages',
    sku: 'default',
    value: 0.41 * MILLION,
    quota: 2 * MILLION,
    projects: FREE_SPLIT,
  },
  {
    meter: 'realtime_peak_connections',
    sku: 'default',
    value: 38,
    quota: 200,
    projects: FREE_SPLIT,
  },
  { meter: 'auth_mau', sku: 'default', value: 1_204, quota: 50_000, projects: FREE_SPLIT },
]

const FREE_PROJECTS: UsageProject[] = [
  { ref: 'mockfree000000000001', name: 'habit-tracker' },
  { ref: 'mockfree000000000002', name: 'recipe-box' },
]

function getProject(planId: UsagePlanId, name: string): UsageProject {
  if (planId !== 'free') return getMockProjectByName(name)
  const project = FREE_PROJECTS.find((candidate) => candidate.name === name)
  if (!project) throw new Error(`Unknown mock project: ${name}`)
  return project
}

// ---------------------------------------------------------------------------
// Daily values
// ---------------------------------------------------------------------------

/** Elapsed days at the end of each day, counting the partial last day by its hours. */
const getProgress = (days: CycleDay[]) => {
  let elapsed = 0
  return days.map((day) => (elapsed += day.hours / 24))
}

/** A running total that ends at `value`, crossing `quota` on `usedUpIdx` when given. */
function getRunningTotal(
  spec: MockLineSpec,
  days: CycleDay[],
  value: number,
  usedUpIdx: number | null
) {
  const progress = getProgress(days)
  const elapsed = progress[progress.length - 1] ?? 0
  if (usedUpIdx !== null && spec.quota !== undefined) {
    // Through the quota mid-way through the day it was used up, then on to the final value
    const knot = usedUpIdx + 0.5
    const quota = spec.quota
    return progress.map((at) =>
      at <= knot
        ? (quota * at) / knot
        : quota + ((value - quota) * (at - knot)) / Math.max(elapsed - knot, 0.01)
    )
  }
  const weights = days.map((day, idx) => (day.hours / 24) * (0.8 + 0.4 * hash(spec.meter, idx)))
  const total = sum(weights)
  let running = 0
  return weights.map((weight) => (running += (value * weight) / total))
}

function getDailyValues(
  catalog: MeterCatalog,
  spec: MockLineSpec,
  days: CycleDay[],
  { value, isCurrentCycle }: { value: number; isCurrentCycle: boolean }
) {
  if (isCurrentCycle && spec.daily) return spec.daily.slice(0, days.length)
  const meter = catalog[spec.meter]

  if (meter.kind === 'gauge_max') {
    const peakIdx = Math.floor(days.length * 0.6)
    return days.map((_, idx) =>
      idx === peakIdx ? value : value * (0.55 + 0.4 * hash(spec.meter, 'peak', idx))
    )
  }
  if (meter.kind === 'counter' && meter.display_aggregation === 'last') {
    // Levels grow steadily through the cycle
    const start = value * 0.92
    return days.map((_, idx) => start + ((value - start) * (idx + 1)) / days.length)
  }

  const usedUpIdx =
    isCurrentCycle && spec.usedUpOn
      ? days.findIndex((day) => day.t.startsWith(spec.usedUpOn ?? ''))
      : null
  return getRunningTotal(spec, days, value, usedUpIdx === -1 ? null : usedUpIdx)
}

/** Previous cycles: a full cycle, somewhat lower or higher than the current one. */
function getCycleValue(
  catalog: MeterCatalog,
  spec: MockLineSpec,
  cycle: UsageCycle,
  currentElapsedDays: number
) {
  if (cycle.is_current) return spec.value
  const meter = catalog[spec.meter]
  const factor = 0.75 + 0.3 * hash(spec.meter, spec.sku ?? '', cycle.start)
  const isRunningTotal = meter.kind === 'counter' && meter.display_aggregation === 'sum'
  const cycleDays = (Date.parse(cycle.end) - Date.parse(cycle.start)) / DAY_MS
  return isRunningTotal
    ? (spec.value * cycleDays * factor) / currentElapsedDays
    : spec.value * factor
}

// ---------------------------------------------------------------------------
// Lines
// ---------------------------------------------------------------------------

interface MockLine {
  line: UsageSummaryLine
  /** Cost added each day, before credits. */
  dailyCosts: number[]
}

function buildLine(
  catalog: MeterCatalog,
  spec: MockLineSpec,
  {
    hint,
    cycle,
    days,
    currentDays,
  }: { hint: MockOrganizationHint; cycle: UsageCycle; days: CycleDay[]; currentDays: CycleDay[] }
): MockLine {
  const meter = catalog[spec.meter]
  const currentElapsed = sum(currentDays.map((day) => day.hours)) / 24
  const value = getCycleValue(catalog, spec, cycle, currentElapsed)
  const dailyValues = getDailyValues(catalog, spec, days, {
    value,
    isCurrentCycle: cycle.is_current,
  })
  const isPaid = hint.planId !== 'free'

  let pricing = spec.pricing
  if (pricing?.mode === 'usage' && spec.cost !== undefined) {
    // Set the rate so the current cycle costs what the spec says
    const currentValues = getDailyValues(catalog, spec, currentDays, {
      value: spec.value,
      isCurrentCycle: true,
    })
    const unitCost = sum(
      getDailyCosts(meter, currentDays, currentValues, { mode: 'usage', rate: 1 })
    )
    pricing = { mode: 'usage', rate: spec.cost / unitCost }
  }

  const usedUpAt =
    spec.quota !== undefined ? getQuotaUsedUpAt(meter, days, dailyValues, spec.quota) : null
  const isNotCharged = hint.isSpendCapEnabled && pricing?.mode === 'quota'
  const dailyCosts =
    isPaid && pricing && !isNotCharged
      ? getDailyCosts(meter, days, dailyValues, pricing)
      : days.map(() => 0)

  const projectCount = spec.projectCount ?? spec.projects.length
  const projects: UsageSummaryProject[] = spec.isProjectQuota
    ? (spec.projectValues ?? []).map(([name, projectValue]) => ({
        ...getProject(hint.planId, name),
        value: projectValue,
        share: projectValue / sum((spec.projectValues ?? []).map(([, entry]) => entry)),
        quota_used: projectValue / (spec.quota ?? 1),
      }))
    : spec.projects.map(([name, share]) => ({
        ...getProject(hint.planId, name),
        value: value * share,
        share,
      }))

  const isLevel = meter.kind === 'counter' && meter.display_aggregation === 'last'
  const growthPerDay =
    isLevel && dailyValues.length > 1
      ? (dailyValues[dailyValues.length - 1] - dailyValues[0]) / (dailyValues.length - 1)
      : null

  return {
    dailyCosts,
    line: {
      meter: spec.meter,
      sku: spec.sku,
      skus_in_use: spec.skus_in_use ?? (spec.sku ? [spec.sku] : []),
      value,
      quota:
        spec.quota !== undefined
          ? {
              amount: spec.quota,
              scope: spec.isProjectQuota ? 'project' : 'organization',
              used: value / spec.quota,
              used_up_at: usedUpAt,
            }
          : null,
      quota_note: spec.quotaNote ?? null,
      cost: isPaid ? roundCents(sum(dailyCosts)) : null,
      not_charged_reason: isNotCharged && usedUpAt ? 'spend_cap' : null,
      project_count: projectCount,
      projects,
      top_breakdown: spec.topBreakdown ?? null,
      daily: days.map((day, idx) => ({ t: day.t, value: dailyValues[idx] })),
      growth_per_day: growthPerDay,
    },
  }
}

/** Share of a line that comes from the given projects. */
function getProjectsShare(line: UsageSummaryLine, refs: Set<string>) {
  const listed = line.projects.filter((project) => refs.has(project.ref))
  const listedShare = sum(line.projects.map((project) => project.share))
  const unlistedCount = line.project_count - line.projects.length
  // Selected projects beyond the top ones split the rest evenly. A real server reads them.
  const unlistedSelected = [...refs].filter(
    (ref) => !line.projects.some((project) => project.ref === ref)
  ).length
  const unlistedShare =
    unlistedCount > 0
      ? ((1 - listedShare) / unlistedCount) * Math.min(unlistedSelected, unlistedCount)
      : 0
  return sum(listed.map((project) => project.share)) + unlistedShare
}

/** Restricts a line to some projects. Quotas stay organization-wide. */
function filterLineByProjects({ line, dailyCosts }: MockLine, refs: Set<string>): MockLine | null {
  if (line.quota?.scope === 'project') {
    const candidates = line.projects.filter((project) => refs.has(project.ref))
    const closest = candidates.sort((a, b) => (b.quota_used ?? 0) - (a.quota_used ?? 0))[0]
    if (!closest) return null
    const ratio = closest.value / line.value
    return {
      dailyCosts,
      line: {
        ...line,
        value: closest.value,
        quota: { ...line.quota, used: closest.quota_used ?? 0 },
        projects: candidates,
        project_count: candidates.length,
        daily: line.daily.map((point) => ({ ...point, value: point.value * ratio })),
        growth_per_day: line.growth_per_day === null ? null : line.growth_per_day * ratio,
      },
    }
  }

  const share = getProjectsShare(line, refs)
  if (share <= 0) return null
  const projects = line.projects
    .filter((project) => refs.has(project.ref))
    .map((project) => ({ ...project, share: project.share / share }))
  return {
    dailyCosts: dailyCosts.map((cost) => cost * share),
    line: {
      ...line,
      value: line.value * share,
      cost: line.cost === null ? null : roundCents(line.cost * share),
      projects,
      project_count: Math.max(projects.length, Math.min(refs.size, line.project_count)),
      daily: line.daily.map((point) => ({ ...point, value: point.value * share })),
      growth_per_day: line.growth_per_day === null ? null : line.growth_per_day * share,
    },
  }
}

function buildLines(
  catalog: MeterCatalog,
  request: UsageSummaryRequest,
  hint: MockOrganizationHint
) {
  const cycle = resolveCycle(hint.planId, request.cycle_start)
  const currentCycle = resolveCycle(hint.planId, undefined)
  const days = getCycleDays(cycle, MOCK_USAGE_DATA_THROUGH)
  const currentDays = getCycleDays(currentCycle, MOCK_USAGE_DATA_THROUGH)
  const specs = hint.planId === 'free' ? FREE_LINES : PAID_LINES
  const meters = new Set(request.meters ?? [])
  const refs = new Set(request.project_ids ?? [])

  const lines = specs
    .filter((spec) => meters.size === 0 || meters.has(spec.meter))
    .map((spec) => buildLine(catalog, spec, { hint, cycle, days, currentDays }))
    .map((line) => (refs.size === 0 ? line : filterLineByProjects(line, refs)))
    .filter((line): line is MockLine => line !== null)

  return { cycle, days, lines }
}

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

const PLAN_FEES: Partial<Record<UsagePlanId, string>> = { pro: '$25', team: '$599' }
const COMPUTE_CREDIT = 10

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getMockUsageCycles(hint: MockOrganizationHint): Promise<UsageCycles> {
  await wait(150)
  return { cycles: getCycles(hint.planId) }
}

export async function getMockUsageSummary(
  catalog: MeterCatalog,
  request: UsageSummaryRequest,
  hint: MockOrganizationHint
): Promise<UsageSummary> {
  await wait(400)
  const { cycle, lines } = buildLines(catalog, request, hint)
  const isPaid = hint.planId !== 'free'
  const hasProjectFilter = (request.project_ids ?? []).length > 0
  const hasComputeLines = lines.some(({ line }) => catalog[line.meter].service === 'compute')

  // Credits stay at the organization level, so they're left out of project-filtered views
  const credits =
    isPaid && !hasProjectFilter && hasComputeLines
      ? [
          {
            id: 'compute_credits',
            service: 'compute' as const,
            name: 'Compute credits',
            note: 'Covers one Micro instance',
            amount: -COMPUTE_CREDIT,
          },
        ]
      : []
  const beforeCredits = roundCents(sum(lines.map(({ line }) => line.cost ?? 0)))
  const creditsTotal = sum(credits.map((credit) => credit.amount))

  return {
    data_through: MOCK_USAGE_DATA_THROUGH,
    update_cadence: 'hourly',
    cycle,
    plan: { id: hint.planId, name: hint.planName, fee_label: PLAN_FEES[hint.planId] ?? null },
    spend_cap_enabled: hint.isSpendCapEnabled,
    lines: lines.map(({ line }) => line),
    credits,
    totals: isPaid
      ? {
          before_credits: beforeCredits,
          credits: creditsTotal,
          total: roundCents(Math.max(0, beforeCredits + creditsTotal)),
        }
      : null,
    projects:
      hint.planId === 'free'
        ? { active: FREE_PROJECTS.length, limit: 2, list: FREE_PROJECTS }
        : { active: 1_312, limit: null, list: [] },
  }
}

const SERIES_LIMIT = 8

function addToGroup(
  groups: Map<string, UsageCostSeriesGroup>,
  group: Omit<UsageCostSeriesGroup, 'total' | 'points'>,
  days: CycleDay[],
  costs: number[]
) {
  const existing = groups.get(group.key) ?? {
    ...group,
    total: 0,
    points: days.map((day) => ({ t: day.t, cost: 0 })),
  }
  costs.forEach((cost, idx) => (existing.points[idx].cost += cost))
  existing.total += sum(costs)
  groups.set(group.key, existing)
}

export async function getMockUsageCosts(
  catalog: MeterCatalog,
  request: UsageCostSeriesRequest,
  hint: MockOrganizationHint
): Promise<UsageCostSeries> {
  await wait(400)
  const { cycle, days, lines } = buildLines(catalog, request, hint)
  const groups = new Map<string, UsageCostSeriesGroup>()
  const unattributed = new Map<string, UsageCostSeriesGroup>()
  let unattributedProjects = 0

  for (const { line, dailyCosts } of lines) {
    const meter = catalog[line.meter]
    if (request.group_by === 'service') {
      addToGroup(groups, { ...getServiceGroup(meter), sub_label: '' }, days, dailyCosts)
    }
    if (request.group_by === 'meter') {
      addToGroup(
        groups,
        { key: meter.meter, label: meter.display_name, sub_label: '' },
        days,
        dailyCosts
      )
    }
    if (request.group_by === 'project') {
      for (const project of line.projects) {
        addToGroup(
          groups,
          {
            key: project.ref,
            label: project.name,
            sub_label: project.parent ? `Branch of ${project.parent.name}` : '',
          },
          days,
          dailyCosts.map((cost) => cost * project.share)
        )
      }
      const restShare = 1 - sum(line.projects.map((project) => project.share))
      if (restShare > 0.0001) {
        addToGroup(
          unattributed,
          { key: 'rest', label: 'Other', sub_label: '' },
          days,
          dailyCosts.map((cost) => cost * restShare)
        )
        unattributedProjects = Math.max(
          unattributedProjects,
          line.project_count - line.projects.length
        )
      }
    }
  }

  const sorted = [...groups.values()]
    .filter((group) => group.total > 0)
    .sort((a, b) => b.total - a.total)
  const limit = request.series_limit ?? SERIES_LIMIT
  const series = sorted.slice(0, limit)
  const rest = [...sorted.slice(limit), ...[...unattributed.values()]]
  const other =
    rest.length > 0
      ? {
          key: 'other',
          label: 'Other',
          sub_label: '',
          count: sorted.slice(limit).length + unattributedProjects,
          total: sum(rest.map((group) => group.total)),
          points: days.map((day, idx) => ({
            t: day.t,
            cost: sum(rest.map((group) => group.points[idx].cost)),
          })),
        }
      : null

  return {
    data_through: MOCK_USAGE_DATA_THROUGH,
    cycle,
    group_by: request.group_by,
    series,
    other: other && other.total > 0 ? other : null,
  }
}

/**
 * The real endpoint extends the organization's `restriction_status` / `restriction_data`
 * (`grace_period` → grace period, `grace_period_over` → watch period, `restricted`), adding the
 * watch period end and the quota that triggered the grace period, which it doesn't carry today.
 */
export async function getMockFairUseStatus(hint: MockOrganizationHint): Promise<FairUseStatus> {
  await wait(200)
  const isSubjectToFairUse = hint.planId === 'free' || hint.isSpendCapEnabled
  if (!isSubjectToFairUse) {
    return {
      state: 'within_quota',
      trigger: null,
      grace_period: null,
      watch_period: null,
      restriction: null,
      check_cadence: 'daily',
    }
  }
  if (hint.planId === 'free') {
    return {
      state: 'grace_period',
      trigger: {
        meter: 'egress',
        sku: 'uncached',
        quota: 5 * GB,
        exceeded_at: '2026-11-29T00:00:00.000Z',
      },
      grace_period: { start: '2026-11-29T00:00:00.000Z', end: '2026-12-30T00:00:00.000Z' },
      watch_period: { start: '2026-12-30T00:00:00.000Z', end: '2027-03-30T00:00:00.000Z' },
      restriction: null,
      check_cadence: 'daily',
    }
  }
  return {
    state: 'grace_period',
    trigger: {
      meter: 'egress',
      sku: 'uncached',
      quota: 250 * GB,
      exceeded_at: '2026-11-26T00:00:00.000Z',
    },
    grace_period: { start: '2026-11-26T00:00:00.000Z', end: '2026-12-27T00:00:00.000Z' },
    watch_period: { start: '2026-12-27T00:00:00.000Z', end: '2027-03-27T00:00:00.000Z' },
    restriction: null,
    check_cadence: 'daily',
  }
}
