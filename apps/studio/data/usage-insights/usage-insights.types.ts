// Types for the usage insights revamp (feature flag `usageInsightsRevamped`).
//
// TODO(usage-insights): replace with the generated `api-types` once the invoice line items,
// meter catalog and meter breakdown endpoints exist in the platform API. Until then, the
// shapes below are the contract the mocked handlers in `usage-insights.mock.ts` implement.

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

/** One entry of the Meter Catalog, as served by the usage API catalog endpoint. */
export interface MeterCatalogEntry {
  meter: string
  display_name: string
  service: MeterService
  addon?: boolean
  kind: MeterKind
  /** Base unit of `quantity`, e.g. `hour`, `byte`, `gigabyte`, `user`, `invocation`. */
  unit: string
  display_unit: string
  display_divisor: number
  /** Unit of a cycle-to-date total for meters billed in unit-hours, e.g. `GB-hours`. */
  cycle_display_unit?: string
  cycle_aggregation: MeterAggregation
  display_aggregation: MeterAggregation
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
  /** Number of projects with usage for this line in the period (sizes the breakdown request). */
  project_count: number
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
  /** Cost allocated to this project. */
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
  others: { count: number; usage: number; cost: number } | null
  /** Organization-level included quantity in base units, if the line has one. */
  included_quantity?: number
  unit_price?: number
  price_unit_quantity?: number
}
