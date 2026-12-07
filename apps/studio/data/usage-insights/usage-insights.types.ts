// Types for the usage insights revamp (feature flag `usageInsightsRevamped`).
//
// TODO(usage-insights): replace with the generated `api-types` once the invoice line items,
// meter breakdown, series, summary and upcoming invoice endpoints exist in the platform API.
// Until then, the shapes below are the contract the mocked handlers in `usage-insights.mock.ts`
// implement. The meter catalog is served by `GET /v2/usage/catalog`.

export type MeterKind = 'counter' | 'gauge_max' | 'gauge_last'
export type MeterAggregation = 'sum' | 'max' | 'last'
export type MeterService =
  | 'compute'
  | 'database'
  | 'storage'
  | 'realtime'
  | 'functions'
  | 'auth'
  | 'networking'
  | 'etl'
  | 'logs'
  | 'backups'
export type MeterUnit =
  | 'hour'
  | 'byte'
  | 'gigabyte'
  | 'iops'
  | 'mbps'
  | 'connection'
  | 'message'
  | 'invocation'
  | 'minute'
  | 'user'
  | 'image'

/** What the resource identifier of a usage record refers to. */
export type MeterResourceType = 'database' | 'none'

/** How the value of an hour is reduced for meters that record a level. */
export type MeterHourValue = 'max_in_hour' | 'last_in_hour'

// ---------------------------------------------------------------------------
// `GET /v2/usage/catalog`
// ---------------------------------------------------------------------------

// TODO(usage-insights): replace with the generated `api-types` schema once `/v2/usage/catalog` is
// served in production (`pnpm api:codegen:prod`), and drop the path override in `data/api.d.ts`.
/** One meter of `GET /v2/usage/catalog`. */
export interface UsageCatalogMeter {
  type: 'usage_meter'
  /** Stable meter identifier. Never renamed or reused. */
  id: string
  attributes: {
    display_name: string
    description: string
    service: MeterService
    addon: boolean
    kind: MeterKind
    unit: MeterUnit
    display_unit: string
    display_divisor: number
    cycle_display_unit: string | null
    hour_value: MeterHourValue | null
    cycle_aggregation: MeterAggregation
    display_aggregation: MeterAggregation
    resource_type: MeterResourceType
    billable: boolean
    skus: {
      id: string
      display_name: string
      billable: boolean
      status: 'active' | 'deprecated'
      since: string
      /** Set on the SKUs of an allowance: the part included in the plan or the part billed on top. */
      tranche?: 'included' | 'extra'
      allowance_scope?: string
    }[]
    breakdown: {
      name: string
      description: string
      keys: { key: string; display_name: string }[]
    } | null
    /** Plans (and `platform`) the meter is billed on. Empty when it isn't billed. */
    billed_on: string[] | null
    /** Unit the price is quoted in, when it differs from `display_unit`. */
    price_unit: { unit: string; conversion: string } | null
    replaced_by: string | null
    docs_url: string | null
    reduce_hint: string | null
    status: 'active' | 'deprecated'
    /** Catalog version in which the meter was introduced. */
    since: string
  }
}

/** Response of `GET /v2/usage/catalog`. */
export interface UsageCatalogResponse {
  data: UsageCatalogMeter[]
  /** Catalog version, as a date. Changes whenever the catalog changes. */
  meta: {
    version: string
    /** Invoice lines that aren't usage, so no meter represents them. */
    coverage: { not_represented: { id: string; display_name: string; description: string }[] }
  }
}

// ---------------------------------------------------------------------------
// Meter catalog (Studio model, built from the catalog response)
// ---------------------------------------------------------------------------

/** A priced variant of a meter. Every meter has at least one (`default` when it has none). */
export interface MeterSku {
  sku: string
  display_name: string
  /** Non-billable SKUs, such as the included tranche of a disk allowance, still count towards the meter total. */
  billable: boolean
}

/** An optional split of a meter's quantity that doesn't affect price. Only `counter` meters have one. */
export interface MeterBreakdownDefinition {
  /** e.g. `egress_source`. */
  name: string
  keys: string[]
  description: string
  key_display_names: Record<string, string>
}

/** One meter of the catalog, with the Studio-side fields the catalog endpoint doesn't serve. */
export interface MeterCatalogEntry {
  meter: string
  display_name: string
  description: string
  service: MeterService
  addon: boolean
  kind: MeterKind
  /** Base unit of `quantity`. */
  unit: MeterUnit
  display_unit: string
  display_divisor: number
  /** Unit of a cycle-to-date total for meters billed in unit-hours, e.g. `GB-hours`. */
  cycle_display_unit?: string
  cycle_aggregation: MeterAggregation
  display_aggregation: MeterAggregation
  hour_value: MeterHourValue | null
  resource_type: MeterResourceType
  billable: boolean
  status: 'active' | 'deprecated'
  skus: MeterSku[]
  breakdown?: MeterBreakdownDefinition
  /**
   * How the invoice quantity of the meter converts: invoices bill in the price unit, which
   * `conversion` relates to the cycle quantity. `null` when the catalog doesn't say.
   */
  price_unit: { unit: string; conversion: string } | null
  /**
   * TODO(usage-insights): Studio-side, not served by the catalog. `true` when the SKUs form an
   * ordered scale, listed smallest first (e.g. compute instance sizes), so charts order and color
   * them by size.
   */
  skus_ordinal: boolean
  /**
   * TODO(usage-insights): Studio-side, not served by the catalog. `true` for resources billed for
   * every hour they exist (compute, add-ons, disk size), which the upcoming invoice projects at the
   * rate running at the watermark. Only the mocked projections read it.
   */
  billed_while_running: boolean
  /** TODO(usage-insights): Studio-side, not served by the catalog. e.g. "Hourly · up to 90 min delay". */
  freshness: string
  /** TODO(usage-insights): Studio-side, not served by the catalog. */
  docs_url: string
}

export type MeterCatalog = Record<string, MeterCatalogEntry>

export type InvoiceDetailsStatus = 'paid' | 'open' | 'issued' | 'uncollectible' | 'void'

export interface FixedLineItem {
  id: string
  type: 'fixed'
  name: string
  description: string
  /** `plan` is the subscription itself, `org_addon` a fixed organization add-on (e.g. HIPAA). */
  fixed_kind: 'plan' | 'org_addon'
  quantity: number
  unit_price: number
  amount: number
  docs_url: string
}

export interface UsageLineItem {
  id: string
  type: 'usage'
  name: string
  /** `(meter, sku)` mapping from the price book. `null` when the line has no meter mapping. */
  meter: string | null
  sku: string | null
  /** In the meter's base unit (see the catalog `unit`). */
  quantity: number
  unit_price: number
  /**
   * How many base units `unit_price` applies to, e.g. `1_000_000` for "$2 per 1M invocations".
   * Defaults to the catalog `display_divisor` (one display unit, e.g. $0.09 per GB).
   */
  price_unit_quantity?: number
  /** Organization-level included quantity in the meter's base unit, if the line has one. */
  included_quantity?: number
  /** Per-resource allowance that was already resolved upstream, e.g. "8 GB per database included". */
  allowance_note?: string
  /** Extra pricing context for the calculation line, e.g. "7-day retention". */
  pricing_note?: string
  /** Set when the line is priced per SKU (e.g. compute by instance size) instead of a single rate. */
  priced_by?: { resource_count: number; resource_label: string; sku_label: string }
  /** `average`: billed on the average level over the period. `unit_hours`: billed in unit-hours. */
  quantity_basis?: 'total' | 'average' | 'unit_hours'
  /** Set for add-on lines that belong to one project. */
  project?: { ref: string; name: string }
  /** Number of projects with usage for this line in the period. Not served by the invoice API. */
  project_count?: number
  amount: number
}

export interface CreditLineItem {
  id: string
  type: 'credit'
  name: string
  description: string
  /** Negative amount. Credits stay at organization level and are never allocated to projects. */
  amount: number
}

export type InvoiceLineItem = FixedLineItem | UsageLineItem | CreditLineItem

export interface InvoiceDetails {
  id: string
  number: string
  status: InvoiceDetailsStatus
  payment_attempted: boolean
  payment_is_processing: boolean
  /** ISO timestamps. `period_end` is exclusive. */
  period_start: string
  period_end: string
  issued_at: string
  paid_at: string | null
  payment_method: { brand: string; last4: string } | null
  plan: { id: string; name: string }
  invoice_pdf: string | null
  totals: {
    fixed: number
    usage: number
    credits: number
    tax: number
    total: number
  }
  /** Whether a usage CSV export exists for this invoice. */
  usage_export_url: string | null
  line_items: InvoiceLineItem[]
}

export interface MeterBreakdownDay {
  /** ISO date (UTC), `YYYY-MM-DD`. */
  date: string
  /** Usage for the day in the meter's base unit. For current-level meters, the day's average level. */
  usage: number
  /** Cycle-to-date usage at the end of the day. Not meaningful for current-level meters. */
  cumulative_usage: number
  /** Charges for the day. Omitted when the backend can't price it. */
  cost?: number
  cumulative_cost?: number
}

export interface MeterBreakdownProject {
  ref: string
  name: string
  /** Set for branches. Branches are always listed separately from their parent. */
  parent?: { ref: string; name: string }
  usage: number
  /** Cost allocated to this project. The usage API doesn't serve it: the UI splits the line's amount. */
  cost: number
}

export interface MeterBreakdown {
  meter: string
  sku: string | null
  from: string
  to: string
  interval: 'day'
  days: MeterBreakdownDay[]
  projects: MeterBreakdownProject[]
  /** Aggregate of the projects beyond `limit`. `null` when every project is listed. */
  others: { count: number | null; usage: number; cost: number } | null
  /** Organization-level included quantity in base units, if the line has one. */
  included_quantity?: number
  unit_price?: number
  price_unit_quantity?: number
}

// ---------------------------------------------------------------------------
// Usage series (single-meter page)
// ---------------------------------------------------------------------------

export type UsageGroupBy = 'project' | 'sku' | 'breakdown' | 'meter' | 'resource'
export type UsageInterval = 'hour' | 'day'

/**
 * What table values and shares are measured against:
 * - `range_total`: the total over the range (`counter` summed meters),
 * - `latest`: the latest value in the range (levels and `gauge_last`),
 * - `peak_hour`: the value at the org's peak hour (`gauge_max`).
 */
export type UsageShareBasis = 'range_total' | 'latest' | 'peak_hour'

export interface UsageSeriesPoint {
  /** Bucket start, ISO timestamp (UTC). */
  t: string
  /** In the meter's base unit. */
  value: number
}

export interface UsageSeriesGroup {
  /** Projects: ref. SKUs: `{meter}:{sku}`. Breakdown: key. Meters: meter. Databases: resource id. */
  key: string
  label: string
  sub_label: string
  points: UsageSeriesPoint[]
}

export interface UsageTableRow {
  key: string
  label: string
  sub_label: string
  /** In the meter's base unit, measured on the response's `share_basis`. */
  value: number
  /** 0–1. */
  share: number
}

export interface UsageSeriesSummary {
  /** Sum over the range. Only meaningful for `counter` meters summed over time. */
  total: number
  /**
   * Summed meters: average per bucket. Levels: average hourly level. `gauge_max`: average daily
   * peak. Not meaningful for `gauge_last`.
   */
  average: number
  /** Peak bucket. For levels and `gauge_max`, the peak hour. */
  peak: UsageSeriesPoint | null
  /** Latest hour with data. */
  latest: UsageSeriesPoint | null
  /** Hours in the (watermark-clamped) range. */
  hours_in_range: number
}

/**
 * What the meter page asks of `GET /v2/organizations/{slug}/usage/meters/{meter}`. It shows one
 * meter, grouped by project, variant (SKU) or breakdown key.
 */
export interface UsageMeterSeriesRequest {
  meter: string
  /** `{meter}:{sku}`. Empty means every variant. */
  skus?: string[]
  /** Empty means the whole quantity. Otherwise `sum(breakdown[key])` over the keys. */
  breakdown_keys?: string[]
  /** Project refs. Empty means every project. */
  project_ids?: string[]
  /** ISO timestamps. Default: the 30 days up to the watermark. `to` is exclusive. */
  from?: string
  to?: string
  interval: UsageInterval
  group_by: 'project' | 'sku' | 'breakdown'
  /** Table rows when grouped by project. Default: 20. */
  limit?: number
  /** Chart series. Default: 8. */
  series_limit?: number
}

/** Parameters of `GET /v1/organizations/{slug}/usage/series`. */
export interface UsageSeriesRequest {
  meters: string[]
  /** `{meter}:{sku}`. Empty means every SKU. */
  skus?: string[]
  /** Empty means the whole quantity. Otherwise `sum(breakdown[key])` over the keys. */
  breakdown_keys?: string[]
  /** Project refs. Empty means every project. */
  project_ids?: string[]
  /** ISO timestamps. Default: the 30 days up to the watermark. `to` is exclusive. */
  from?: string
  to?: string
  interval: UsageInterval
  group_by: UsageGroupBy
  /** Table rows. Default: every group. */
  limit?: number
  /** Chart series. Default: 8. */
  series_limit?: number
}

/** Response of `GET /v1/organizations/{slug}/usage/series`. */
export interface UsageSeries {
  /** Freshness watermark: data is complete up to (excluding) this hour. ISO timestamp. */
  data_through: string
  /** The resolved range. `to` is exclusive and clamped to `data_through`. */
  from: string
  to: string
  interval: UsageInterval
  group_by: UsageGroupBy
  share_basis: UsageShareBasis
  /** Top groups, largest first. */
  series: UsageSeriesGroup[]
  /** Every group beyond the top series, rolled up and aggregated as one group. */
  /** `count` is `null` when the API doesn't say how many groups were rolled up. */
  other: (UsageSeriesGroup & { count: number | null }) | null
  /** Org total per bucket. For `gauge_max`, the max over hours of the summed hourly value. */
  total: UsageSeriesPoint[]
  /** Up to `limit` groups, largest first. */
  table: UsageTableRow[]
  table_other: { count: number | null; value: number; share: number } | null
  summary: UsageSeriesSummary
}

/** A project (or branch) with usage in the organization, including deleted ones. */
export interface UsageProject {
  ref: string
  name: string
  parent?: { ref: string; name: string }
}

/** Response of `GET /v1/organizations/{slug}/usage/projects`. */
export interface UsageProjectsPage {
  projects: UsageProject[]
  next_cursor: string | null
  /**
   * How many projects match the search, for the filter's "All projects 5" label. `null` when the
   * API doesn't count them.
   */
  total_count: number | null
}

// ---------------------------------------------------------------------------
// Usage summary (org usage page)
// ---------------------------------------------------------------------------

export type UsagePlanId = 'free' | 'pro' | 'team' | 'enterprise' | 'platform'

/** A billing cycle. ISO timestamps, `end` is exclusive. */
export interface UsageCycle {
  start: string
  end: string
  is_current: boolean
}

/** Parameters of `GET /v2/organizations/{slug}/usage/summary`. */
export interface UsageSummaryRequest {
  /** Range start, ISO timestamp. Sent with `end`. Without a range, the current billing cycle is read. */
  start?: string
  /** Range end (exclusive), ISO timestamp. */
  end?: string
}

export interface UsageQuota {
  /** In the meter's base unit. */
  amount: number
  /**
   * `organization`: one quota for the whole organization (egress).
   * `project`: each project has its own quota (Free plan database size). The line then reports
   * the project closest to its quota.
   */
  scope: 'organization' | 'project'
  /** For `project`-scoped quotas, the project `used` refers to. */
  project_ref?: string | null
  /** Share of the quota used, `1` is 100%. Always for the whole organization (or the project). */
  used: number
  /** The hour the quota was used up this cycle, or `null`. ISO timestamp. */
  used_up_at: string | null
}

export interface UsageSummaryProject {
  ref: string
  name: string
  parent?: { ref: string; name: string }
  /** In the meter's base unit, read the same way as the line's `value`. */
  value: number
  /** 0–1 of the line's value. */
  share: number
  /** Share of the project's own quota, for `project`-scoped quotas. */
  quota_used?: number
}

/** One `(meter, sku)` line of the cycle, read the way the catalog says (`cycle_aggregation`). */
export interface UsageSummaryLine {
  meter: string
  /** `null` when the line covers every SKU of the meter (e.g. compute, priced by instance size). */
  sku: string | null
  /** SKUs with usage on this line, smallest first for ordinal SKUs. */
  skus_in_use: string[]
  /**
   * In the meter's base unit: the cycle-to-date total for summed meters, the current level for
   * levels (`display_aggregation: last`), the cycle peak for `gauge_max`, and the latest value
   * for `gauge_last`.
   */
  value: number
  quota: UsageQuota | null
  /** How the line is billed when it has no organization-level quota, e.g. "Billed hourly by instance size". */
  quota_note: string | null
  /** Estimated cost so far, after quotas and the spend cap. `null` on the Free plan. */
  cost: number | null
  /** Set when usage over the quota isn't charged. */
  not_charged_reason: 'spend_cap' | null
  project_count: number
  /** Top projects, largest first. Branches are separate entries. */
  projects: UsageSummaryProject[]
  /** The breakdown key with the largest share, for meters with a breakdown. */
  top_breakdown: { key: string; share: number } | null
  /**
   * One point per day of the cycle up to the watermark, read the same way as `value`: the running
   * total (summed meters), the day's level (levels), the day's peak (`gauge_max`) or the
   * cumulative value (`gauge_last`). For `project`-scoped quotas, the reported project's days.
   */
  daily: UsageSeriesPoint[]
  /** The days of the range, for the usage cards. */
  days: UsageSummaryDay[]
  /** Levels only: average growth per day this cycle, in the base unit. */
  growth_per_day: number | null
}

/** One UTC day of a line. */
export interface UsageSummaryDay {
  /** Day start, ISO timestamp (UTC). */
  t: string
  /** The day's usage, in the meter's base unit, read like the line's `value`. */
  usage: number
  /** Usage of the billing cycle up to the end of the day, restarting at each cycle start. */
  cumulative: number
  /** Estimated cost added that day. `null` when the line isn't priced. */
  cost: number | null
}

export interface UsageSummaryCredit {
  id: string
  /** The service the credit applies to. Credits are never allocated to projects. */
  service: MeterService
  name: string
  /** What the credit covers, e.g. `Covers one Micro instance`. */
  note: string
  /** Negative. */
  amount: number
}

/** The estimated cost a meter adds each day of the cycle, before credits. */
export interface UsageMeterDailyCost {
  meter: string
  service: MeterService
  /** One point per day of the cycle up to the watermark. */
  points: UsageCostPoint[]
}

/** Built from `GET /v2/organizations/{slug}/usage/summary`. */
export interface UsageSummary {
  /** Freshness watermark: data is complete up to (excluding) this hour. ISO timestamp. */
  data_through: string
  /** How often usage data refreshes, e.g. `hourly`. */
  update_cadence: string
  /** The billing cycle shown, or for a custom range, the range itself (`is_current` is then `false`). */
  cycle: UsageCycle
  /** The billing cycles the range overlaps, oldest first. Quotas restart with each one. */
  cycles: Pick<UsageCycle, 'start' | 'end'>[]
  plan: {
    id: UsagePlanId
    name: string
    /** Label only, e.g. `$25`. `null` when the plan fee is custom. */
    fee_label: string | null
  }
  spend_cap_enabled: boolean
  lines: UsageSummaryLine[]
  credits: UsageSummaryCredit[]
  /** `null` on the Free plan. */
  totals: { before_credits: number; credits: number; total: number } | null
  /** Per meter, for the daily cost chart. Empty on the Free plan, which has no costs. */
  daily_costs: UsageMeterDailyCost[]
}

export type UsageCostGroupBy = 'service' | 'project' | 'meter'

export interface UsageCostPoint {
  /** Day start, ISO timestamp (UTC). */
  t: string
  /** Estimated cost added that day, before credits. */
  cost: number
}

export interface UsageCostSeriesGroup {
  /** Service, project ref or meter. */
  key: string
  label: string
  sub_label: string
  /** Cycle total, before credits. */
  total: number
  points: UsageCostPoint[]
}

/** The daily cost chart, grouped from `UsageSummary.daily_costs`. */
export interface UsageCostSeries {
  data_through: string
  cycle: UsageCycle
  group_by: UsageCostGroupBy
  /** Largest first. */
  series: UsageCostSeriesGroup[]
  other: (UsageCostSeriesGroup & { count: number }) | null
}

export type FairUseState = 'within_quota' | 'grace_period' | 'watch_period' | 'restricted'

/** Built from the organization's restriction status. */
export interface FairUseStatus {
  state: FairUseState
  /** The quota that started the grace period. `null` while within quota. */
  trigger: { meter: string; sku: string | null; quota: number; exceeded_at: string } | null
  grace_period: { start: string; end: string } | null
  /** `end` is `null` until the platform reports when the watch period ends. */
  watch_period: { start: string; end: string | null } | null
  /** When projects were restricted, and when the restriction lifts (the next cycle start). */
  restriction: { start: string; end: string } | null
  /** How often quotas are checked, e.g. `daily`. */
  check_cadence: string
}

// ---------------------------------------------------------------------------
// Upcoming invoice (projections)
// ---------------------------------------------------------------------------

/** A projected value: the point estimate and the likely range around it. */
export interface ProjectedRange {
  point: number
  low: number
  high: number
}

/**
 * How a line is projected to the end of the billing period:
 * - `running_rate`: resources billed for every hour they run (compute, add-ons, disk, stored
 *   data). The latest hourly level keeps accruing, with no range.
 * - `daily_average`: activity (egress, invocations, active users). The average daily growth of
 *   the last days, with the spread of those days as the range.
 * - `peak`: `gauge_max`. The peak so far, with no growth and no range.
 */
export type ProjectionMethod = 'running_rate' | 'daily_average' | 'peak'

export interface UsageLineProjection {
  method: ProjectionMethod
  /** What the projection assumes per day, in the base unit: usage added, or the level's change. */
  daily_rate?: ProjectedRange
  /** Usage at the end of the period, read the same way as the line's `quantity`. */
  usage: ProjectedRange
  /** Cost for the whole period, after included quantities and the spend cap. */
  cost: ProjectedRange
  /** When the included quantity is projected to be used up, if it hasn't been already. ISO. */
  quota_used_up_at: string | null
}

export interface UpcomingDailyCost {
  /** Day start, ISO timestamp (UTC). */
  t: string
  /** Cost added that day up to the watermark. */
  actual: number
  /** Cost the projection adds that day after the watermark. Zero before today. */
  projected: ProjectedRange
}

/** A usage line of the upcoming invoice. `quantity` and `amount` are so far, up to the watermark. */
export interface UpcomingUsageLineItem extends UsageLineItem {
  /** SKUs with usage on the line, smallest first for ordinal SKUs. */
  skus_in_use: string[]
  /** When the included quantity was used up, if it has been. ISO timestamp. */
  quota_used_up_at: string | null
  /** `null` when there isn't enough data to project yet. */
  projection: UsageLineProjection | null
  /** Set when usage over the included quantity isn't charged. */
  not_charged_reason: 'spend_cap' | null
  /** One entry per day of the billing period. Empty for lines without a meter mapping. */
  daily: UpcomingDailyCost[]
}

export type UpcomingInvoiceLineItem = FixedLineItem | UpcomingUsageLineItem | CreditLineItem

/** Response of `GET /v1/organizations/{slug}/usage/upcoming`. */
export interface UpcomingInvoice {
  /** Freshness watermark: data is complete up to (excluding) this hour. ISO timestamp. */
  data_through: string
  /** How often usage data refreshes, e.g. `hourly`. */
  update_cadence: string
  /** ISO timestamps. `period_end` is exclusive. */
  period_start: string
  period_end: string
  /** When the invoice is issued. */
  invoice_date: string
  plan: { id: UsagePlanId; name: string }
  spend_cap_enabled: boolean
  /** Complete days recorded in the period. Projections need at least `min_complete_days`. */
  complete_days: number
  min_complete_days: number
  line_items: UpcomingInvoiceLineItem[]
  totals: {
    fixed: number
    usage: number
    /** Negative. Credits stay at organization level. */
    credits: number
    /** Fixed charges, usage and credits so far. Tax is added on the invoice. */
    total: number
    /** `null` without enough data. Fixed charges and credits don't change, so only usage does. */
    projected: { usage: ProjectedRange; total: ProjectedRange } | null
  }
}

export interface UpcomingBreakdownDay {
  /** Day start, ISO timestamp (UTC). */
  t: string
  /**
   * Running total (levels: the level, `gauge_max`: the running peak) and running cost at the end
   * of the day, or at the watermark for today. `null` for later days.
   */
  actual: { usage: number; cost: number } | null
  /** The projected path at the end of the day. `null` for days before today. */
  projected: { usage: ProjectedRange; cost: ProjectedRange } | null
}

export interface UpcomingBreakdownValues {
  usage: number
  cost: number
}

export interface UpcomingBreakdownProject {
  ref: string
  name: string
  /** Set for branches. Branches are always listed separately from their parent. */
  parent?: { ref: string; name: string }
  so_far: UpcomingBreakdownValues
  /** `null` without enough data to project. */
  projected: UpcomingBreakdownValues | null
}

/** Response of `GET /v1/organizations/{slug}/usage/upcoming/lines/{line_id}`. */
export interface UpcomingLineBreakdown {
  line_id: string
  data_through: string
  /** One entry per day of the billing period. */
  days: UpcomingBreakdownDay[]
  /** Top projects by usage so far, largest first. */
  projects: UpcomingBreakdownProject[]
  /** Aggregate of the projects beyond `limit`. `null` when every project is listed. */
  others: {
    count: number | null
    so_far: UpcomingBreakdownValues
    projected: UpcomingBreakdownValues | null
  } | null
}
