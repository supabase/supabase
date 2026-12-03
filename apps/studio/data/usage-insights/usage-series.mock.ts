// Mocked usage records for the single-meter page ("Meter · usage only").
//
// TODO(usage-insights): delete this file once the usage API serves
//   - GET /v1/organizations/{slug}/usage/series
//   - GET /v1/organizations/{slug}/usage/projects
// The records follow the spec's mock data:
//   1. Egress (uncached), 16 Nov – 1 Dec 2026, 412.6 GB, with the storage spike on 27–28 Nov.
//   2. Compute hours across 1,312 projects (top 20 plus "Others (1,292)"), the three compute
//      meters, instance sizes Micro to 4XL.
//   3. Monthly active users (`gauge_last`), cumulative within each month.
// Every other catalog meter gets generic records shaped by its kind.

import type {
  MeterCatalog,
  UsageProject,
  UsageProjectsPage,
  UsageSeries,
  UsageSeriesRequest,
} from './usage-insights.types'
import {
  buildUsageSeries,
  DAY_MS,
  HOUR_MS,
  type UsageHourlyRecord,
  type UsageResource,
} from './usage-series.aggregate'

export const MOCK_USAGE_DATA_THROUGH = '2026-12-01T13:00:00.000Z'
/** Records exist from here on, so the 90-day preset has data. */
const HISTORY_START = Date.parse('2026-08-01T00:00:00.000Z')
const GB = 1_000_000_000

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

/** Busier during the (UTC) day, between 0.5 and 1.5. */
const diurnal = (hour: number) =>
  1 + 0.5 * Math.sin(((new Date(hour).getUTCHours() - 8) / 24) * 2 * Math.PI)

const startOfDay = (time: number) => Math.floor(time / DAY_MS) * DAY_MS

// ---------------------------------------------------------------------------
// Projects and databases
// ---------------------------------------------------------------------------

const toRef = (idx: number) => `mockprj${String(idx).padStart(13, '0')}`

const NAMED_PROJECTS = [
  'storefront-prod',
  'marketing-site',
  'analytics-worker',
  'storefront-staging',
  'checkout-api',
  'search-indexer',
  'payments-core',
  'mobile-backend',
  'admin-portal',
  'inventory-sync',
  'data-pipeline',
  'notifications',
  'auth-gateway',
  'reporting',
  'docs-site',
  'partner-api',
  'ml-features',
  'support-desk',
  'image-service',
  'loyalty-program',
]
const BULK_PROJECT_COUNT = 1_292

const projectList: UsageProject[] = [
  ...NAMED_PROJECTS.map((name, idx) => ({ ref: toRef(idx + 1), name })),
  ...Array.from({ length: BULK_PROJECT_COUNT }, (_, idx) => ({
    ref: toRef(NAMED_PROJECTS.length + idx + 1),
    name: `project-${String(idx + 1).padStart(4, '0')}`,
  })),
]
const projectsByName = new Map(projectList.map((project) => [project.name, project]))
const projectRef = (name: string) => projectsByName.get(name)!.ref

const branch = (name: string, parentName: string, idx: number): UsageProject => ({
  ref: toRef(9_000 + idx),
  name,
  parent: { ref: projectRef(parentName), name: parentName },
})

const BRANCHES = [
  branch('feat-checkout', 'storefront-prod', 1),
  branch('fix-search-ranking', 'search-indexer', 2),
  branch('preview-landing', 'marketing-site', 3),
  branch('feat-refunds', 'payments-core', 4),
]

const MOCK_PROJECTS = new Map(
  [...projectList, ...BRANCHES].map((project) => [project.ref, project] as const)
)

/** Projects (and branches) by name, so other mocks attribute usage to the same projects. */
export function getMockProjectByName(name: string) {
  const project = [...MOCK_PROJECTS.values()].find((candidate) => candidate.name === name)
  if (!project) throw new Error(`Unknown mock project: ${name}`)
  return project
}

/** Instance sizes of the named projects. Bulk projects run on Micro, every 9th on Small. */
const PROJECT_SIZES: Record<string, string> = {
  'storefront-prod': '4xlarge',
  'checkout-api': '2xlarge',
  'payments-core': 'xlarge',
  'analytics-worker': 'xlarge',
  'search-indexer': 'large',
  'mobile-backend': 'large',
  'data-pipeline': 'large',
  'marketing-site': 'medium',
  'admin-portal': 'medium',
  'storefront-staging': 'small',
}

const REPLICAS: Record<string, { count: number; size: string }> = {
  'storefront-prod': { count: 2, size: 'xlarge' },
  'checkout-api': { count: 1, size: 'large' },
  'payments-core': { count: 1, size: 'large' },
  'search-indexer': { count: 1, size: 'medium' },
}

function getProjectSize(project: UsageProject, idx: number) {
  return PROJECT_SIZES[project.name] ?? (idx % 9 === 0 ? 'small' : 'micro')
}

const SIZE_LABELS: Record<string, string> = {
  micro: 'Micro',
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  xlarge: 'XLarge',
}

const getSizeLabel = (sku: string) => SIZE_LABELS[sku] ?? sku

const MOCK_RESOURCES = new Map<string, UsageResource>()
projectList.forEach((project, idx) => {
  MOCK_RESOURCES.set(`db-${project.ref}`, {
    label: project.name,
    sub_label: `Primary · ${getSizeLabel(getProjectSize(project, idx))}`,
  })
  const replicas = REPLICAS[project.name]
  for (let replica = 1; replica <= (replicas?.count ?? 0); replica++) {
    MOCK_RESOURCES.set(`db-${project.ref}-rr${replica}`, {
      label: `${project.name} replica ${replica}`,
      sub_label: `Read replica · ${getSizeLabel(replicas.size)}`,
    })
  }
})
BRANCHES.forEach((project) => {
  MOCK_RESOURCES.set(`db-${project.ref}`, {
    label: project.name,
    sub_label: `Branch · ${getSizeLabel('micro')}`,
  })
})

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

type Range = { from: number; to: number }

function* eachHour({ from, to }: Range) {
  for (let hour = Math.max(from, HISTORY_START); hour < to; hour += HOUR_MS) yield hour
}

/**
 * Daily uncached egress in GB from 16 Nov 2026 (the last day is partial, up to 13:00). The 15
 * complete days have a median of 23 GB and quartiles of 19 and 28 GB, which the upcoming invoice
 * projects from.
 */
export const EGRESS_DAILY_GB = [
  22.1, 20.8, 23.0, 24.3, 19.4, 17.9, 15.2, 25.7, 28.6, 27.4, 33.6, 52.4, 58.9, 18.6, 16.4, 8.3,
]
const EGRESS_SPEC_START = Date.parse('2026-11-16T00:00:00.000Z')
const EGRESS_STORAGE_SHARE: Record<string, number> = { '2026-11-27': 0.62, '2026-11-28': 0.66 }
const EGRESS_OTHER_SOURCES: Record<string, number> = {
  rest: 0.733,
  realtime: 0.107,
  supavisor: 0.08,
  functions: 0.067,
  auth: 0.008,
  graphql: 0.005,
}
const EGRESS_PROJECTS: Array<[string, number]> = [
  ['storefront-prod', 0.46],
  ['marketing-site', 0.22],
  ['analytics-worker', 0.14],
  ['storefront-staging', 0.1],
]
const EGRESS_BRANCH_WEIGHT = 0.08

function getEgressDailyGb(day: number, sku: string) {
  const dayIdx = Math.round((day - EGRESS_SPEC_START) / DAY_MS)
  const uncached =
    dayIdx >= 0 && dayIdx < EGRESS_DAILY_GB.length
      ? EGRESS_DAILY_GB[dayIdx]
      : 18 + 7 * hash('egress', day)
  // Cached egress is mostly Storage served from the CDN
  return sku === 'cached' ? uncached * (0.45 + 0.2 * hash('cached', day)) : uncached
}

/** Spreads a day's total over the day's hours up to the watermark, weighted by time of day. */
function getHourShare(hour: number, dataThrough: number) {
  const day = startOfDay(hour)
  let weightSum = 0
  for (let h = day; h < Math.min(day + DAY_MS, dataThrough); h += HOUR_MS) weightSum += diurnal(h)
  return diurnal(hour) / weightSum
}

function* egressRecords(range: Range): Generator<UsageHourlyRecord> {
  const dataThrough = Date.parse(MOCK_USAGE_DATA_THROUGH)
  const projects: Array<[string, number]> = [
    ...EGRESS_PROJECTS.map(([name, weight]): [string, number] => [projectRef(name), weight]),
    [BRANCHES[0].ref, EGRESS_BRANCH_WEIGHT],
  ]
  for (const hour of eachHour(range)) {
    const day = startOfDay(hour)
    const dateKey = new Date(day).toISOString().slice(0, 10)
    const hourShare = getHourShare(hour, dataThrough)
    for (const sku of ['uncached', 'cached']) {
      const hourBytes = getEgressDailyGb(day, sku) * GB * hourShare
      const storageShare = sku === 'cached' ? 0.8 : (EGRESS_STORAGE_SHARE[dateKey] ?? 0.25)
      for (const [ref, weight] of projects) {
        const quantity = hourBytes * weight
        const breakdown: Record<string, number> = { storage: quantity * storageShare }
        for (const [key, share] of Object.entries(EGRESS_OTHER_SOURCES)) {
          breakdown[key] = quantity * (1 - storageShare) * share
        }
        yield {
          hour,
          project_ref: ref,
          resource_id: ref,
          meter: 'egress',
          sku,
          quantity,
          breakdown,
        }
      }
    }
  }
}

/** Every database records 1 compute hour per hour it runs, under its instance size. */
function* computeRecords(meter: string, range: Range): Generator<UsageHourlyRecord> {
  const marketingResize = Date.parse('2026-11-20T00:00:00.000Z')

  for (const hour of eachHour(range)) {
    const day = startOfDay(hour)

    if (meter === 'compute_hours') {
      for (let idx = 0; idx < projectList.length; idx++) {
        const project = projectList[idx]
        const isNamed = idx < NAMED_PROJECTS.length
        // Bulk projects are paused on some days, but run at least every fifth day
        const isRunDay = (day / DAY_MS + idx) % 5 === 0
        const isPaused = hash(project.ref, day) > 0.35 + 0.6 * hash(project.ref)
        if (!isNamed && !isRunDay && isPaused) continue
        let sku = getProjectSize(project, idx)
        if (project.name === 'marketing-site' && hour < marketingResize) sku = 'small'
        yield {
          hour,
          project_ref: project.ref,
          resource_id: `db-${project.ref}`,
          meter,
          sku,
          quantity: 1,
        }
      }
    }

    if (meter === 'replica_compute_hours') {
      for (const [name, { count, size }] of Object.entries(REPLICAS)) {
        const ref = projectRef(name)
        for (let replica = 1; replica <= count; replica++) {
          yield {
            hour,
            project_ref: ref,
            resource_id: `db-${ref}-rr${replica}`,
            meter,
            sku: size,
            quantity: 1,
          }
        }
      }
    }

    if (meter === 'branching_compute_hours') {
      for (const project of BRANCHES) {
        // Branches mostly run during working hours
        if (hash(project.ref, hour) > 0.25 + 0.5 * diurnal(hour) * 0.66) continue
        yield {
          hour,
          project_ref: project.ref,
          resource_id: `db-${project.ref}`,
          meter,
          sku: 'micro',
          quantity: 1,
        }
      }
    }
  }
}

const GENERIC_PROJECTS = [
  'storefront-prod',
  'marketing-site',
  'analytics-worker',
  'checkout-api',
  'mobile-backend',
  'storefront-staging',
]

/** Hourly volume of the largest project, in the meter's base unit. */
const GENERIC_SCALE: Record<string, number> = {
  auth_mau: 52_000,
  auth_sso_mau: 1_800,
  disk_size: 120,
  function_invocations: 90_000,
  logs_ingested: 0.4 * GB,
  storage_size: 310 * GB,
  realtime_messages: 240_000,
  realtime_peak_connections: 900,
  image_transformations: 2_400,
  pitr_hours: 1,
}

/** Records shaped by the meter's kind, for meters without dedicated mock data. */
function* genericRecords(
  catalog: MeterCatalog,
  meter: string,
  range: Range
): Generator<UsageHourlyRecord> {
  const entry = catalog[meter]
  const scale = GENERIC_SCALE[meter] ?? 1_000
  const isLevel = entry.kind === 'counter' && entry.display_aggregation === 'last'
  const projectCount = entry.addon ? 1 : GENERIC_PROJECTS.length

  for (const hour of eachHour(range)) {
    const dayIdx = (startOfDay(hour) - HISTORY_START) / DAY_MS
    for (let idx = 0; idx < projectCount; idx++) {
      const ref = projectRef(GENERIC_PROJECTS[idx])
      const weight = scale / (idx + 1) ** 1.2
      const noise = 0.8 + 0.4 * hash(meter, ref, hour)
      const sku = entry.skus[idx % entry.skus.length].sku
      const resourceId = entry.resource_type === 'database' ? `db-${ref}` : ref
      let quantity: number

      if (isLevel) {
        // Levels grow slowly over time
        quantity = weight * (1 + 0.004 * dayIdx)
      } else if (entry.kind === 'gauge_last') {
        // Monthly counts accumulate through the month, then reset
        const date = new Date(hour)
        const monthStart = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)
        const monthProgress = (hour - monthStart + HOUR_MS) / (30 * DAY_MS)
        quantity = Math.round(weight * Math.min(1, monthProgress) ** 0.7)
      } else if (entry.kind === 'gauge_max') {
        quantity = Math.round(weight * diurnal(hour) * noise)
      } else if (entry.unit === 'hour') {
        quantity = 1
      } else {
        quantity = weight * diurnal(hour) * noise
      }

      yield { hour, project_ref: ref, resource_id: resourceId, meter, sku, quantity }
    }
  }
}

const mockRecords = (catalog: MeterCatalog) =>
  function* ({ from, to, meters }: Range & { meters: string[] }) {
    for (const meter of meters) {
      if (!catalog[meter]) continue
      if (meter === 'egress') yield* egressRecords({ from, to })
      else if (meter.endsWith('compute_hours')) yield* computeRecords(meter, { from, to })
      else yield* genericRecords(catalog, meter, { from, to })
    }
  }

// ---------------------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------------------

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getMockUsageSeries(
  catalog: MeterCatalog,
  request: UsageSeriesRequest
): Promise<UsageSeries> {
  await wait(400)
  return buildUsageSeries(request, {
    catalog,
    data_through: MOCK_USAGE_DATA_THROUGH,
    projects: MOCK_PROJECTS,
    resources: MOCK_RESOURCES,
    records: mockRecords(catalog),
  })
}

/** Parents sorted by name, each followed by its branches. */
const SORTED_PROJECTS: UsageProject[] = projectList
  .slice()
  .sort((a, b) => a.name.localeCompare(b.name))
  .flatMap((project) => [
    project,
    ...BRANCHES.filter((candidate) => candidate.parent?.ref === project.ref),
  ])

export async function getMockUsageProjects({
  search,
  cursor,
  limit,
}: {
  search?: string
  cursor?: string
  limit: number
}): Promise<UsageProjectsPage> {
  await wait(200)
  const query = search?.trim().toLowerCase() ?? ''
  const matches = query
    ? SORTED_PROJECTS.filter(
        (project) =>
          project.name.toLowerCase().includes(query) ||
          project.parent?.name.toLowerCase().includes(query)
      )
    : SORTED_PROJECTS
  const offset = cursor ? Number(cursor) : 0
  const nextOffset = offset + limit
  return {
    projects: matches.slice(offset, nextOffset),
    next_cursor: nextOffset < matches.length ? String(nextOffset) : null,
    total_count: matches.length,
  }
}
