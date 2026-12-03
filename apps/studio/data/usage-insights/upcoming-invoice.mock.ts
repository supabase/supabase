// Mocked upcoming invoice with projections.
//
// TODO(usage-insights): delete this file once the platform serves
//   - GET /v1/organizations/{slug}/usage/upcoming: the billing provider's upcoming invoice (fixed
//     lines, credits, invoice date and period) merged with the usage API's so-far and projected
//     values per line, read from `usage_org_hourly` (cheap) and priced through the price book.
//   - GET /v1/organizations/{slug}/usage/upcoming/lines/{line_id}: the daily running total and the
//     per-project split, read from `usage_hourly` (expensive), top 20 plus others.
// Spec: "Task: Build the Upcoming invoice page" (Usage Insights Revamp, "L · Upcoming invoice with
// projections").
//
// Figures follow the spec's mock data: Pro org `acme-corp`, period 16 Nov – 16 Dec 2026, data
// through 1 Dec 13:00 UTC (day 16 of 30). So far $202.57, projected ≈ $398.12 (likely
// $389.73–$408.71). The daily values below are shaped so the projection model reproduces them,
// e.g. uncached egress has a median day of 23 GB, with quartiles of 19 and 28 GB.

import {
  fixedRange,
  mapRange,
  MIN_COMPLETE_DAYS,
  projectLineItem,
  sumRanges,
  type ProjectedLine,
} from './upcoming-invoice.projection'
import type {
  CreditLineItem,
  FixedLineItem,
  MeterCatalog,
  ProjectedRange,
  UpcomingBreakdownValues,
  UpcomingInvoice,
  UpcomingLineBreakdown,
  UpcomingUsageLineItem,
  UsageLineItem,
  UsagePlanId,
} from './usage-insights.types'
import { getMockProjectByName, EGRESS_DAILY_GB, MOCK_USAGE_DATA_THROUGH } from './usage-series.mock'
import {
  getCycleDays,
  roundCents,
  sum,
  type CycleDay,
  type LinePricing,
} from './usage-summary.aggregate'
import type { MockOrganizationHint } from './usage-summary.mock'
import { DOCS_URL } from '@/lib/constants'

const GB = 1_000_000_000
const MILLION = 1_000_000

const PERIOD = { start: '2026-11-16T00:00:00.000Z', end: '2026-12-16T00:00:00.000Z' }

function hash(...parts: Array<string | number>) {
  let value = 2166136261
  for (const char of parts.join('|')) {
    value ^= char.charCodeAt(0)
    value = Math.imul(value, 16777619)
  }
  return (value >>> 0) / 4294967296
}

// ---------------------------------------------------------------------------
// Price book
// ---------------------------------------------------------------------------

/** Placeholder hourly rates per instance size, tuned to the design mock's figures. */
const INSTANCE_RATES = { micro: 0.01344, small: 0.0206, medium: 0.0822, large: 0.151686 }
/** The primary databases running at the watermark. */
const PRIMARY_INSTANCES = [
  INSTANCE_RATES.micro,
  INSTANCE_RATES.micro,
  INSTANCE_RATES.small,
  INSTANCE_RATES.large,
]
const PRIMARY_COST_PER_HOUR = sum(PRIMARY_INSTANCES)
const DISK_GB_ABOVE_INCLUDED = 42
const DISK_RATE = 0.000171

// ---------------------------------------------------------------------------
// Line specs
// ---------------------------------------------------------------------------

interface UpcomingLineSpec extends Pick<
  UsageLineItem,
  | 'id'
  | 'name'
  | 'meter'
  | 'sku'
  | 'unit_price'
  | 'price_unit_quantity'
  | 'included_quantity'
  | 'allowance_note'
  | 'pricing_note'
  | 'priced_by'
  | 'quantity_basis'
  | 'project'
> {
  meter: string
  skus_in_use?: string[]
  /**
   * From the period start up to the watermark (the last day partial): what each day added for
   * summed meters and distinct counts, the day's level for levels, the day's peak for `gauge_max`.
   */
  values: (days: CycleDay[]) => number[]
  pricing: LinePricing
  running?: { usagePerHour: number; costPerHour: number }
  /** `[project name, share]`, largest first. */
  projects: Array<[string, number]>
}

const given = (values: number[]) => () => values
const perHour = (usage: number) => (days: CycleDay[]) => days.map((day) => usage * day.hours)
const level = (value: number) => (days: CycleDay[]) => days.map(() => value)

/** Spreads `total` over the days with a little day-to-day noise. Partial days get their share. */
const spread = (total: number, seed: string) => (days: CycleDay[]) => {
  const weights = days.map((day, idx) => (day.hours / 24) * (0.85 + 0.3 * hash(seed, idx)))
  const weightSum = sum(weights)
  return weights.map((weight) => (total * weight) / weightSum)
}

/** Levels that start at `start` and change by `changes` each day. */
const levels = (start: number, changes: number[]) => () => {
  let value = start
  return [start, ...changes.map((change) => (value += change))]
}

const ACME_LINES: UpcomingLineSpec[] = [
  {
    id: 'up_compute_primary',
    name: 'Compute hours · primary',
    meter: 'compute_hours',
    sku: null,
    skus_in_use: ['micro', 'small', 'large'],
    values: perHour(PRIMARY_INSTANCES.length),
    pricing: { mode: 'usage', rate: PRIMARY_COST_PER_HOUR / PRIMARY_INSTANCES.length },
    running: { usagePerHour: PRIMARY_INSTANCES.length, costPerHour: PRIMARY_COST_PER_HOUR },
    unit_price: INSTANCE_RATES.micro,
    priced_by: { resource_count: 4, resource_label: 'databases', sku_label: 'instance size' },
    projects: [
      ['storefront-prod', 0.25],
      ['checkout-api', 0.25],
      ['marketing-site', 0.25],
      ['analytics-worker', 0.25],
    ],
  },
  {
    id: 'up_pitr',
    name: 'Point-in-time recovery',
    meter: 'pitr_hours',
    sku: 'pitr_7',
    values: perHour(1),
    pricing: { mode: 'usage', rate: 0.137 },
    running: { usagePerHour: 1, costPerHour: 0.137 },
    unit_price: 0.137,
    pricing_note: '7-day retention',
    project: { ref: getMockProjectByName('storefront-prod').ref, name: 'storefront-prod' },
    projects: [['storefront-prod', 1]],
  },
  {
    id: 'up_compute_replicas',
    name: 'Compute hours · read replicas',
    meter: 'replica_compute_hours',
    sku: null,
    skus_in_use: ['medium'],
    values: perHour(1),
    pricing: { mode: 'usage', rate: INSTANCE_RATES.medium },
    running: { usagePerHour: 1, costPerHour: INSTANCE_RATES.medium },
    unit_price: INSTANCE_RATES.medium,
    priced_by: { resource_count: 1, resource_label: 'replica', sku_label: 'instance size' },
    projects: [['storefront-prod', 1]],
  },
  {
    id: 'up_egress_uncached',
    name: 'Egress (uncached)',
    meter: 'egress',
    sku: 'uncached',
    values: given(EGRESS_DAILY_GB.map((value) => value * GB)),
    pricing: { mode: 'quota', quota: 250 * GB, rate: 0.09 / GB },
    unit_price: 0.09,
    included_quantity: 250 * GB,
    projects: [
      ['storefront-prod', 0.79],
      ['marketing-site', 0.15],
      ['analytics-worker', 0.04],
      ['feat-checkout', 0.02],
    ],
  },
  {
    id: 'up_custom_domain',
    name: 'Custom domain',
    meter: 'custom_domain_hours',
    sku: 'default',
    values: perHour(1),
    pricing: { mode: 'usage', rate: 0.0137 },
    running: { usagePerHour: 1, costPerHour: 0.0137 },
    unit_price: 0.0137,
    project: { ref: getMockProjectByName('storefront-prod').ref, name: 'storefront-prod' },
    projects: [['storefront-prod', 1]],
  },
  {
    id: 'up_function_invocations',
    name: 'Edge Function invocations',
    meter: 'function_invocations',
    sku: 'default',
    // Median day 200k, quartiles 160k and 250k. Included 2M used up on 25 Nov.
    values: given(
      [120, 155, 165, 178, 200, 190, 215, 230, 245, 310, 255, 396, 360, 148, 135, 108].map(
        (thousands) => thousands * 1_000
      )
    ),
    pricing: { mode: 'quota', quota: 2 * MILLION, rate: 2 / MILLION },
    unit_price: 2,
    price_unit_quantity: MILLION,
    included_quantity: 2 * MILLION,
    projects: [
      ['checkout-api', 0.64],
      ['storefront-prod', 0.36],
    ],
  },
  {
    id: 'up_logs_ingested',
    name: 'Log ingestion',
    meter: 'logs_ingested',
    sku: 'default',
    // Three backfill days, otherwise a median of 0.6 GB. Included 20 GB used up on 22 Nov.
    values: given(
      [
        7.1, 0.46, 0.51, 6.5, 0.42, 0.55, 5.719, 0.38, 0.49, 0.58, 0.6, 0.64, 0.68, 0.711, 0.73,
        0.33,
      ].map((value) => value * GB)
    ),
    pricing: { mode: 'quota', quota: 20 * GB, rate: 0.5 / GB },
    unit_price: 0.5,
    included_quantity: 20 * GB,
    projects: [
      ['storefront-prod', 0.48],
      ['checkout-api', 0.31],
      ['analytics-worker', 0.21],
    ],
  },
  {
    id: 'up_compute_branches',
    name: 'Compute hours · branches',
    meter: 'branching_compute_hours',
    sku: null,
    skus_in_use: ['micro'],
    // Preview branches come and go: median day 14 h, quartiles 8 h and 22 h
    values: given([12, 7, 0, 2, 15, 23, 21, 14, 9, 17, 23, 10, 5, 23, 23, 10]),
    pricing: { mode: 'usage', rate: INSTANCE_RATES.micro },
    unit_price: INSTANCE_RATES.micro,
    priced_by: { resource_count: 3, resource_label: 'branches', sku_label: 'instance size' },
    projects: [
      ['feat-checkout', 0.5],
      ['preview-landing', 0.3],
      ['fix-search-ranking', 0.2],
    ],
  },
  {
    id: 'up_disk_size',
    name: 'Disk size',
    meter: 'disk_size',
    sku: 'gp3_extra',
    values: level(DISK_GB_ABOVE_INCLUDED),
    pricing: { mode: 'usage', rate: DISK_RATE },
    running: {
      usagePerHour: DISK_GB_ABOVE_INCLUDED,
      costPerHour: DISK_GB_ABOVE_INCLUDED * DISK_RATE,
    },
    unit_price: DISK_RATE,
    allowance_note: '8 GB included per database',
    quantity_basis: 'unit_hours',
    project: { ref: getMockProjectByName('storefront-prod').ref, name: 'storefront-prod' },
    projects: [['storefront-prod', 1]],
  },
  {
    id: 'up_image_transformations',
    name: 'Image transformations',
    meter: 'image_transformations',
    sku: 'default',
    // New distinct images per day: median 5, quartiles 3 and 8. Included 100 used up on 29 Nov.
    values: given([2, 3, 1, 4, 3, 2, 5, 7, 6, 9, 7, 18, 30, 36, 4, 3]),
    pricing: { mode: 'quota', quota: 100, rate: 0.005 },
    unit_price: 5,
    price_unit_quantity: 1_000,
    included_quantity: 100,
    projects: [['storefront-prod', 1]],
  },
  {
    id: 'up_storage_size',
    name: 'Storage size',
    meter: 'storage_size',
    sku: 'default',
    // Grows by a median 0.47 GB a day, to ≈ 91 GB by the end of the period
    values: levels(
      77.4 * GB,
      [0.41, 0.52, 0.47, 0.39, 0.55, 0.47, 0.44, 0.5, 0.47, 0.43, 0.58, 0.47, 0.36, 0.49, 0.25].map(
        (change) => change * GB
      )
    ),
    pricing: { mode: 'quota', quota: 100 * GB, rate: 0.021 / 730 / GB },
    unit_price: 0.021 / 730,
    included_quantity: 100 * GB,
    projects: [
      ['storefront-prod', 0.82],
      ['marketing-site', 0.18],
    ],
  },
  {
    id: 'up_auth_mau',
    name: 'Monthly active users',
    meter: 'auth_mau',
    sku: 'default',
    values: given([
      5_600, 4_200, 3_350, 2_900, 2_600, 2_380, 2_200, 2_060, 1_950, 1_840, 1_780, 1_720, 1_680,
      1_620, 1_580, 754,
    ]),
    pricing: { mode: 'quota', quota: 100_000, rate: 0.00325 },
    unit_price: 0.00325,
    price_unit_quantity: 1,
    included_quantity: 100_000,
    projects: [
      ['storefront-prod', 0.88],
      ['checkout-api', 0.12],
    ],
  },
  {
    id: 'up_egress_cached',
    name: 'Egress (cached)',
    meter: 'egress',
    sku: 'cached',
    values: spread(118.4 * GB, 'egress-cached'),
    pricing: { mode: 'quota', quota: 250 * GB, rate: 0.03 / GB },
    unit_price: 0.03,
    included_quantity: 250 * GB,
    projects: [
      ['storefront-prod', 0.71],
      ['marketing-site', 0.29],
    ],
  },
  {
    id: 'up_realtime_messages',
    name: 'Realtime messages',
    meter: 'realtime_messages',
    sku: 'default',
    values: spread(1.2 * MILLION, 'realtime-messages'),
    pricing: { mode: 'quota', quota: 5 * MILLION, rate: 2.5 / MILLION },
    unit_price: 2.5,
    price_unit_quantity: MILLION,
    included_quantity: 5 * MILLION,
    projects: [
      ['storefront-prod', 0.66],
      ['checkout-api', 0.34],
    ],
  },
  {
    id: 'up_realtime_peak_connections',
    name: 'Realtime peak connections',
    meter: 'realtime_peak_connections',
    sku: 'default',
    values: (days) =>
      days.map((_, idx) => (idx === 9 ? 312 : Math.round(312 * (0.6 + 0.3 * hash('peak', idx))))),
    pricing: { mode: 'quota', quota: 500, rate: 10 / 1_000 },
    unit_price: 10,
    price_unit_quantity: 1_000,
    included_quantity: 500,
    projects: [
      ['storefront-prod', 0.71],
      ['checkout-api', 0.29],
    ],
  },
]

// ---------------------------------------------------------------------------
// Lines
// ---------------------------------------------------------------------------

/** Summed meters and distinct counts are given per day. The projection reads running totals. */
function toDailyValues(catalog: MeterCatalog, spec: UpcomingLineSpec, days: CycleDay[]) {
  const meter = catalog[spec.meter]
  const values = spec.values(days).slice(0, days.length)
  const isGivenAsIs =
    meter.kind === 'gauge_max' || (meter.kind === 'counter' && meter.display_aggregation === 'last')
  if (isGivenAsIs) return values
  let running = 0
  return values.map((value) => (running += value))
}

interface MockLine {
  spec: UpcomingLineSpec
  projected: ProjectedLine
  isCapped: boolean
}

function buildLines(
  catalog: MeterCatalog,
  hint: MockOrganizationHint,
  dataThrough: string
): MockLine[] {
  const days = getCycleDays(PERIOD, dataThrough)
  return ACME_LINES.map((spec) => {
    const isCapped = hint.isSpendCapEnabled && spec.pricing.mode === 'quota'
    const projected = projectLineItem({
      meter: catalog[spec.meter],
      pricing: spec.pricing,
      period: PERIOD,
      dataThrough,
      daily: toDailyValues(catalog, spec, days),
      running: spec.running,
      isCapped,
    })
    return { spec, projected, isCapped }
  })
}

const roundRange = (range: ProjectedRange) => mapRange(range, roundCents)

function toLineItem({ spec, projected, isCapped }: MockLine): UpcomingUsageLineItem {
  const { projection } = projected
  const quota = spec.included_quantity
  const isOver =
    quota !== undefined && (projected.soFar.usage > quota || (projection?.usage.point ?? 0) > quota)

  return {
    id: spec.id,
    type: 'usage',
    name: spec.name,
    meter: spec.meter,
    sku: spec.sku,
    skus_in_use: spec.skus_in_use ?? (spec.sku ? [spec.sku] : []),
    quantity: projected.soFar.usage,
    unit_price: spec.unit_price,
    price_unit_quantity: spec.price_unit_quantity,
    included_quantity: spec.included_quantity,
    allowance_note: spec.allowance_note,
    pricing_note: spec.pricing_note,
    priced_by: spec.priced_by,
    quantity_basis: spec.quantity_basis,
    project: spec.project,
    project_count: spec.projects.length,
    amount: roundCents(projected.soFar.cost),
    quota_used_up_at: projected.quotaUsedUpAt,
    projection: projection && {
      ...projection,
      cost: roundRange(projection.cost),
    },
    not_charged_reason: isCapped && isOver ? 'spend_cap' : null,
    daily: projected.days.map((day) => ({
      t: day.t,
      actual: day.actualCost,
      projected: day.projectedCost,
    })),
  }
}

// ---------------------------------------------------------------------------
// Invoice
// ---------------------------------------------------------------------------

const PLAN_FEES: Partial<Record<UsagePlanId, number>> = { pro: 25, team: 599 }
const COMPUTE_CREDIT = 10

const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

function getFixedLines(hint: MockOrganizationHint): FixedLineItem[] {
  const fee = PLAN_FEES[hint.planId]
  if (fee === undefined) return []
  const nextEnd = new Date(PERIOD.end)
  nextEnd.setUTCMonth(nextEnd.getUTCMonth() + 1)
  return [
    {
      id: 'up_plan',
      type: 'fixed',
      name: `${hint.planName} plan`,
      description: `Charged in advance for ${formatShortDate(PERIOD.end)} – ${formatShortDate(nextEnd.toISOString())}`,
      fixed_kind: 'plan',
      quantity: 1,
      unit_price: fee,
      amount: fee,
      docs_url: `${DOCS_URL}/guides/platform/billing-on-supabase`,
    },
  ]
}

const CREDITS: CreditLineItem[] = [
  {
    id: 'up_compute_credits',
    type: 'credit',
    name: 'Compute credits',
    description: 'applied to the organization',
    amount: -COMPUTE_CREDIT,
  },
]

/** Builds the upcoming invoice as the endpoint would. Exported for tests. */
export function buildMockUpcomingInvoice(
  catalog: MeterCatalog,
  hint: MockOrganizationHint,
  { dataThrough = MOCK_USAGE_DATA_THROUGH }: { dataThrough?: string } = {}
): UpcomingInvoice {
  if (hint.planId === 'free') throw new Error('The Free plan has no usage charges')

  const lines = buildLines(catalog, hint, dataThrough)
  const fixed = getFixedLines(hint)
  const completeDays = getCycleDays(PERIOD, dataThrough).filter((day) => day.hours === 24).length
  const fixedTotal = sum(fixed.map((item) => item.amount))
  const creditsTotal = sum(CREDITS.map((item) => item.amount))
  const usageTotal = sum(lines.map(({ projected }) => projected.soFar.cost))
  const projections = lines.map(({ projected }) => projected.projection)
  const projectedUsage = projections.every((projection) => projection !== null)
    ? sumRanges(projections.map((projection) => projection?.cost ?? fixedRange(0)))
    : null

  return {
    data_through: dataThrough,
    update_cadence: 'hourly',
    period_start: PERIOD.start,
    period_end: PERIOD.end,
    invoice_date: PERIOD.end,
    plan: { id: hint.planId, name: hint.planName },
    spend_cap_enabled: hint.isSpendCapEnabled,
    complete_days: completeDays,
    min_complete_days: MIN_COMPLETE_DAYS,
    line_items: [...fixed, ...lines.map(toLineItem), ...CREDITS],
    totals: {
      fixed: fixedTotal,
      usage: roundCents(usageTotal),
      credits: creditsTotal,
      total: roundCents(fixedTotal + usageTotal + creditsTotal),
      projected: projectedUsage && {
        usage: roundRange(projectedUsage),
        total: roundRange(mapRange(projectedUsage, (value) => fixedTotal + creditsTotal + value)),
      },
    },
  }
}

// ---------------------------------------------------------------------------
// Breakdown
// ---------------------------------------------------------------------------

const scale = (values: UpcomingBreakdownValues, share: number): UpcomingBreakdownValues => ({
  usage: values.usage * share,
  cost: roundCents(values.cost * share),
})

/** Builds a line's breakdown as the endpoint would. Exported for tests. */
export function buildMockUpcomingLineBreakdown(
  catalog: MeterCatalog,
  hint: MockOrganizationHint,
  { lineId, limit }: { lineId: string; limit: number }
): UpcomingLineBreakdown {
  const line = buildLines(catalog, hint, MOCK_USAGE_DATA_THROUGH).find(
    ({ spec }) => spec.id === lineId
  )
  if (!line) throw new Error(`No usage line ${lineId} on the upcoming invoice`)

  const { spec, projected } = line
  const projectedValues = projected.projection && {
    usage: projected.projection.usage.point,
    cost: projected.projection.cost.point,
  }
  const projects = spec.projects.map(([name, share]) => ({
    ...getMockProjectByName(name),
    so_far: scale(projected.soFar, share),
    projected: projectedValues && scale(projectedValues, share),
  }))
  const rest = projects.slice(limit)

  return {
    line_id: lineId,
    data_through: MOCK_USAGE_DATA_THROUGH,
    days: projected.days.map((day) => ({ t: day.t, actual: day.actual, projected: day.projected })),
    projects: projects.slice(0, limit),
    others:
      rest.length > 0
        ? {
            count: rest.length,
            so_far: {
              usage: sum(rest.map((project) => project.so_far.usage)),
              cost: sum(rest.map((project) => project.so_far.cost)),
            },
            projected: projectedValues && {
              usage: sum(rest.map((project) => project.projected?.usage ?? 0)),
              cost: sum(rest.map((project) => project.projected?.cost ?? 0)),
            },
          }
        : null,
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getMockUpcomingInvoice(
  catalog: MeterCatalog,
  hint: MockOrganizationHint
): Promise<UpcomingInvoice> {
  await wait(300)
  return buildMockUpcomingInvoice(catalog, hint)
}

export async function getMockUpcomingLineBreakdown(
  catalog: MeterCatalog,
  request: { lineId: string; limit: number },
  hint: MockOrganizationHint
): Promise<UpcomingLineBreakdown> {
  await wait(600)
  return buildMockUpcomingLineBreakdown(catalog, hint, request)
}
