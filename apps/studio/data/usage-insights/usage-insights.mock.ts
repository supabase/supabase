// Mocked handlers for the usage insights revamp (feature flag `usageInsightsRevamped`).
//
// TODO(usage-insights): delete this file once the platform API serves
//   - invoice line items with their `(meter, sku)` mapping (resolved server-side from the price book),
//   - the meter catalog (usage API catalog endpoint),
//   - the meter breakdown (`from`/`to`, `interval=day`, `group_by=project`, `limit`).
// The figures follow the "J · Invoice, expandable line items" mock: Team org, period
// 16 Oct – 16 Nov 2026, total $2,254.26.

import type {
  InvoiceDetails,
  MeterBreakdown,
  MeterBreakdownDay,
  MeterBreakdownProject,
  MeterCatalog,
  MeterCatalogEntry,
  UsageLineItem,
} from './usage-insights.types'
import { DOCS_URL } from '@/lib/constants'

const GIB = 1024 ** 3
const USAGE_DOCS = `${DOCS_URL}/guides/platform/manage-your-usage`

type CatalogEntryDefaults =
  | 'cycle_aggregation'
  | 'display_aggregation'
  | 'kind'
  | 'resource_type'
  | 'skus'
  | 'freshness'

const DEFAULT_SKUS = [{ sku: 'default', display_name: 'Default' }]

const COMPUTE_SKUS = [
  ['micro', 'Micro'],
  ['small', 'Small'],
  ['medium', 'Medium'],
  ['large', 'Large'],
  ['xl', 'XL'],
  ['2xl', '2XL'],
  ['4xl', '4XL'],
  ['8xl', '8XL'],
  ['12xl', '12XL'],
  ['16xl', '16XL'],
].map(([sku, display_name]) => ({ sku, display_name }))

const catalogEntry = (
  entry: Omit<MeterCatalogEntry, CatalogEntryDefaults> &
    Partial<Pick<MeterCatalogEntry, CatalogEntryDefaults>>
): MeterCatalogEntry => ({
  kind: 'counter',
  cycle_aggregation: 'sum',
  display_aggregation: 'sum',
  resource_type: 'project',
  skus: DEFAULT_SKUS,
  freshness: 'Hourly · up to 90 min delay',
  ...entry,
})

export const MOCK_METER_CATALOG: MeterCatalog = {
  compute_hours: catalogEntry({
    billed_while_running: true,
    meter: 'compute_hours',
    display_name: 'Compute hours',
    description: 'Hours your primary databases run, split by instance size.',
    resource_type: 'database',
    hour_value: 1,
    skus: COMPUTE_SKUS,
    skus_ordinal: true,
    reduce_hint:
      'Downsize instances that run well below capacity, and pause projects you no longer use.',
    service: 'compute',
    unit: 'hour',
    display_unit: 'hours',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/compute`,
  }),
  replica_compute_hours: catalogEntry({
    billed_while_running: true,
    meter: 'replica_compute_hours',
    display_name: 'Read replica compute hours',
    description: 'Hours your read replicas run, split by instance size.',
    resource_type: 'database',
    hour_value: 1,
    skus: COMPUTE_SKUS,
    skus_ordinal: true,
    reduce_hint: 'Remove read replicas that serve little traffic, or downsize them.',
    service: 'compute',
    unit: 'hour',
    display_unit: 'hours',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/read-replicas`,
  }),
  branching_compute_hours: catalogEntry({
    meter: 'branching_compute_hours',
    display_name: 'Branching compute hours',
    description: 'Hours your branch databases run, split by instance size.',
    resource_type: 'database',
    hour_value: 1,
    skus: COMPUTE_SKUS,
    skus_ordinal: true,
    reduce_hint: 'Delete branches you no longer need. Branches keep running until you delete them.',
    service: 'compute',
    unit: 'hour',
    display_unit: 'hours',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/branching`,
  }),
  auth_mau: catalogEntry({
    meter: 'auth_mau',
    display_name: 'Monthly active users',
    description: 'Users who signed in or refreshed a session, counted once per project per month.',
    reduce_hint: 'Clean up test users and avoid creating anonymous sessions you don’t use.',
    service: 'auth',
    kind: 'gauge_last',
    unit: 'user',
    display_unit: 'users',
    display_divisor: 1,
    cycle_aggregation: 'last',
    display_aggregation: 'last',
    docs_url: `${USAGE_DOCS}/monthly-active-users`,
  }),
  auth_sso_mau: catalogEntry({
    meter: 'auth_sso_mau',
    display_name: 'Monthly active SSO users',
    description: 'Users who signed in with SSO, counted once per project per month.',
    service: 'auth',
    kind: 'gauge_last',
    unit: 'user',
    display_unit: 'users',
    display_divisor: 1,
    cycle_aggregation: 'last',
    display_aggregation: 'last',
    docs_url: `${USAGE_DOCS}/monthly-active-users-sso`,
  }),
  egress: catalogEntry({
    meter: 'egress',
    display_name: 'Egress',
    description: 'Data sent from your projects to clients, across all services.',
    skus: [
      { sku: 'uncached', display_name: 'Uncached' },
      { sku: 'cached', display_name: 'Cached' },
    ],
    breakdown: {
      name: 'egress_source',
      keys: ['rest', 'storage', 'realtime', 'functions', 'supavisor', 'auth', 'graphql'],
      description: 'The service that served the data.',
      key_display_names: { rest: 'REST', graphql: 'GraphQL' },
    },
    reduce_hint:
      'Serve Storage objects through the CDN cache and select only the columns you need.',
    service: 'networking',
    unit: 'byte',
    display_unit: 'GB',
    display_divisor: GIB,
    docs_url: `${USAGE_DOCS}/egress`,
  }),
  pitr_hours: catalogEntry({
    billed_while_running: true,
    meter: 'pitr_hours',
    display_name: 'Point-in-time recovery',
    description: 'Hours point-in-time recovery is enabled, split by retention period.',
    skus: [
      { sku: 'pitr_7', display_name: '7-day retention' },
      { sku: 'pitr_14', display_name: '14-day retention' },
      { sku: 'pitr_28', display_name: '28-day retention' },
    ],
    service: 'backups',
    addon: true,
    unit: 'hour',
    display_unit: 'hours',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/point-in-time-recovery`,
  }),
  custom_domain_hours: catalogEntry({
    billed_while_running: true,
    meter: 'custom_domain_hours',
    display_name: 'Custom domain',
    description: 'Hours a custom domain is active on a project.',
    service: 'networking',
    addon: true,
    unit: 'hour',
    display_unit: 'hours',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/custom-domains`,
  }),
  database_size: catalogEntry({
    meter: 'database_size',
    display_name: 'Database size',
    description: "Size of the data stored in each project's database.",
    reduce_hint: 'Delete rows you no longer need, and run VACUUM to reclaim space.',
    service: 'database',
    unit: 'byte',
    display_unit: 'MB',
    display_divisor: 1024 ** 2,
    cycle_aggregation: 'max',
    display_aggregation: 'last',
    docs_url: `${DOCS_URL}/guides/platform/database-size`,
  }),
  disk_size: catalogEntry({
    billed_while_running: true,
    meter: 'disk_size',
    display_name: 'Disk size',
    description: 'Provisioned disk size of your databases.',
    resource_type: 'database',
    skus: [
      { sku: 'gp3_included', display_name: 'gp3 base' },
      { sku: 'gp3_extra', display_name: 'gp3 additional' },
      { sku: 'io2', display_name: 'io2' },
    ],
    reduce_hint:
      'Disk grows automatically and doesn’t shrink. Reclaim space by removing unused data.',
    service: 'database',
    unit: 'gigabyte',
    display_unit: 'GB',
    display_divisor: 1,
    cycle_display_unit: 'GB-hours',
    display_aggregation: 'last',
    docs_url: `${USAGE_DOCS}/disk-size`,
  }),
  function_invocations: catalogEntry({
    meter: 'function_invocations',
    display_name: 'Edge Function invocations',
    description: 'Edge Function calls, whatever their response.',
    service: 'functions',
    unit: 'invocation',
    display_unit: 'invocations',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/edge-function-invocations`,
  }),
  logs_ingested: catalogEntry({
    meter: 'logs_ingested',
    display_name: 'Log ingestion',
    description: 'Log data ingested from your projects.',
    service: 'logs',
    unit: 'byte',
    display_unit: 'GB',
    display_divisor: GIB,
    docs_url: `${DOCS_URL}/guides/telemetry/logs`,
  }),
  logs_queried: catalogEntry({
    meter: 'logs_queried',
    display_name: 'Log query',
    description: 'Log data scanned by queries in the Logs Explorer and log drains.',
    service: 'logs',
    unit: 'byte',
    display_unit: 'GB',
    display_divisor: GIB,
    docs_url: `${DOCS_URL}/guides/telemetry/logs`,
  }),
  storage_size: catalogEntry({
    meter: 'storage_size',
    display_name: 'Storage size',
    description: 'Total size of the objects stored in your Storage buckets.',
    reduce_hint: 'Remove objects you no longer need, and set lifecycle rules on buckets that grow.',
    service: 'storage',
    unit: 'byte',
    display_unit: 'GB',
    display_divisor: GIB,
    cycle_display_unit: 'GB-hours',
    display_aggregation: 'last',
    docs_url: `${USAGE_DOCS}/storage-size`,
  }),
  realtime_messages: catalogEntry({
    meter: 'realtime_messages',
    display_name: 'Realtime messages',
    description: 'Messages sent and received through Realtime.',
    service: 'realtime',
    unit: 'message',
    display_unit: 'messages',
    display_divisor: 1,
    docs_url: `${USAGE_DOCS}/realtime-messages`,
  }),
  realtime_peak_connections: catalogEntry({
    meter: 'realtime_peak_connections',
    display_name: 'Realtime peak connections',
    description: 'Highest number of concurrent Realtime connections.',
    service: 'realtime',
    kind: 'gauge_max',
    unit: 'connection',
    display_unit: 'connections',
    display_divisor: 1,
    cycle_aggregation: 'max',
    display_aggregation: 'max',
    docs_url: `${USAGE_DOCS}/realtime-peak-connections`,
  }),
  image_transformations: catalogEntry({
    meter: 'image_transformations',
    display_name: 'Image transformations',
    description: 'Distinct images transformed this month.',
    service: 'storage',
    kind: 'gauge_last',
    unit: 'image',
    display_unit: 'images',
    display_divisor: 1,
    cycle_aggregation: 'last',
    display_aggregation: 'last',
    docs_url: `${USAGE_DOCS}/storage-image-transformations`,
  }),
}

const usageLine = (line: Omit<UsageLineItem, 'type'>): UsageLineItem => ({ type: 'usage', ...line })

const MOCK_USAGE_LINES: UsageLineItem[] = [
  usageLine({
    id: 'li_compute_primary',
    name: 'Compute hours · primary',
    meter: 'compute_hours',
    sku: null,
    quantity: 4_380,
    unit_price: 0.1344,
    priced_by: { resource_count: 6, resource_label: 'databases', sku_label: 'instance size' },
    project_count: 5,
    amount: 612.4,
  }),
  usageLine({
    id: 'li_compute_replicas',
    name: 'Compute hours · read replicas',
    meter: 'replica_compute_hours',
    sku: null,
    quantity: 1_460,
    unit_price: 0.1644,
    priced_by: { resource_count: 2, resource_label: 'replicas', sku_label: 'instance size' },
    project_count: 2,
    amount: 239.8,
  }),
  usageLine({
    id: 'li_auth_mau',
    name: 'Monthly active users',
    meter: 'auth_mau',
    sku: 'default',
    quantity: 148_200,
    unit_price: 0.00325,
    price_unit_quantity: 1,
    included_quantity: 100_000,
    project_count: 3,
    amount: 156.65,
  }),
  usageLine({
    id: 'li_egress_uncached',
    name: 'Egress (uncached)',
    meter: 'egress',
    sku: 'uncached',
    quantity: 1_412 * GIB,
    unit_price: 0.09,
    included_quantity: 250 * GIB,
    project_count: 5,
    amount: 104.58,
  }),
  usageLine({
    id: 'li_pitr',
    name: 'Point-in-time recovery',
    meter: 'pitr_hours',
    sku: 'pitr_7',
    quantity: 730,
    unit_price: 0.137,
    pricing_note: '7-day retention',
    project: { ref: 'chkoutapiref0001', name: 'checkout-api' },
    project_count: 1,
    amount: 100,
  }),
  usageLine({
    id: 'li_disk_size',
    name: 'Disk size',
    meter: 'disk_size',
    sku: 'gp3_extra',
    quantity: 350_400,
    unit_price: 0.125 / 730,
    allowance_note: '8 GB per database included',
    quantity_basis: 'unit_hours',
    project_count: 3,
    amount: 60,
  }),
  usageLine({
    id: 'li_compute_branches',
    name: 'Compute hours · branches',
    meter: 'branching_compute_hours',
    sku: null,
    quantity: 1_122,
    unit_price: 0.01344,
    project_count: 3,
    amount: 15.08,
  }),
  usageLine({
    id: 'li_egress_cached',
    name: 'Egress (cached)',
    meter: 'egress',
    sku: 'cached',
    quantity: 640 * GIB,
    unit_price: 0.03,
    included_quantity: 250 * GIB,
    project_count: 4,
    amount: 11.7,
  }),
  usageLine({
    id: 'li_function_invocations',
    name: 'Edge Function invocations',
    meter: 'function_invocations',
    sku: 'default',
    quantity: 5_800_000,
    unit_price: 2,
    price_unit_quantity: 1_000_000,
    included_quantity: 2_000_000,
    project_count: 24,
    amount: 7.6,
  }),
  usageLine({
    id: 'li_logs_ingested',
    name: 'Log ingestion',
    meter: 'logs_ingested',
    sku: 'default',
    quantity: Math.round(31.4 * GIB),
    unit_price: 0.5,
    included_quantity: 20 * GIB,
    project_count: 5,
    amount: 5.7,
  }),
  usageLine({
    id: 'li_storage_size',
    name: 'Storage size',
    meter: 'storage_size',
    sku: 'default',
    quantity: 182 * GIB,
    unit_price: 0.0213,
    included_quantity: 100 * GIB,
    quantity_basis: 'average',
    project_count: 4,
    amount: 1.75,
  }),
  usageLine({
    id: 'li_realtime_messages',
    name: 'Realtime messages',
    meter: 'realtime_messages',
    sku: 'default',
    quantity: 1_240_000,
    unit_price: 2.5,
    price_unit_quantity: 1_000_000,
    included_quantity: 5_000_000,
    project_count: 2,
    amount: 0,
  }),
  usageLine({
    id: 'li_realtime_peak_connections',
    name: 'Realtime peak connections',
    meter: 'realtime_peak_connections',
    sku: 'default',
    quantity: 182,
    unit_price: 10,
    price_unit_quantity: 1_000,
    included_quantity: 500,
    project_count: 2,
    amount: 0,
  }),
  usageLine({
    id: 'li_auth_sso_mau',
    name: 'Monthly active SSO users',
    meter: 'auth_sso_mau',
    sku: 'default',
    quantity: 12,
    unit_price: 0.015,
    price_unit_quantity: 1,
    included_quantity: 50,
    project_count: 1,
    amount: 0,
  }),
  usageLine({
    id: 'li_image_transformations',
    name: 'Image transformations',
    meter: 'image_transformations',
    sku: 'default',
    quantity: 41,
    unit_price: 5,
    price_unit_quantity: 1_000,
    included_quantity: 100,
    project_count: 1,
    amount: 0,
  }),
]

export const MOCK_INVOICE_DETAILS: Omit<InvoiceDetails, 'id'> = {
  number: 'INV-2026-11-0042',
  status: 'paid',
  payment_attempted: true,
  payment_is_processing: false,
  period_start: '2026-10-16T00:00:00Z',
  period_end: '2026-11-16T00:00:00Z',
  issued_at: '2026-11-16T00:00:00Z',
  paid_at: '2026-11-16T00:00:00Z',
  payment_method: { brand: 'Visa', last4: '4242' },
  plan: { id: 'team', name: 'Team' },
  invoice_pdf: null,
  totals: { fixed: 949, usage: 1_315.26, credits: -10, tax: 0, total: 2_254.26 },
  // TODO(usage-insights): no usage export endpoint exists yet.
  usage_export_url: null,
  line_items: [
    {
      id: 'li_plan',
      type: 'fixed',
      name: 'Team plan',
      description: 'Organization subscription, charged in advance for 16 Nov – 16 Dec',
      fixed_kind: 'plan',
      quantity: 1,
      unit_price: 599,
      amount: 599,
      docs_url: `${DOCS_URL}/guides/platform/billing-on-supabase`,
    },
    {
      id: 'li_hipaa',
      type: 'fixed',
      name: 'HIPAA',
      description: 'Organization add-on, charged in advance',
      fixed_kind: 'org_addon',
      quantity: 1,
      // Placeholder price
      unit_price: 350,
      amount: 350,
      docs_url: `${DOCS_URL}/guides/security/hipaa-compliance`,
    },
    ...MOCK_USAGE_LINES,
    {
      id: 'li_compute_credits',
      type: 'credit',
      name: 'Compute credits',
      description: 'Included with Team, applied to the organization',
      amount: -10,
    },
  ],
}

// ---------------------------------------------------------------------------
// Breakdown generator
// ---------------------------------------------------------------------------

type MockProject = { ref: string; name: string; parent?: { ref: string; name: string } }

const PROJECTS = {
  webApp: { ref: 'webappref0000001', name: 'web-app' },
  mobileBackend: { ref: 'mobilebackend001', name: 'mobile-backend' },
  adminPortal: { ref: 'adminportalref01', name: 'admin-portal' },
  checkoutApi: { ref: 'chkoutapiref0001', name: 'checkout-api' },
  analytics: { ref: 'analyticsref0001', name: 'analytics-worker' },
} satisfies Record<string, MockProject>

const branchOf = (parent: MockProject, name: string, ref: string): MockProject => ({
  ref,
  name,
  parent: { ref: parent.ref, name: parent.name },
})

type MockBreakdownSpec = {
  /** Relative daily growth of usage over the period. */
  growth: number
  noise: number
  projects: Array<{ project: MockProject; weight: number }>
}

const tenants = Array.from({ length: 24 }, (_, idx) => ({
  project: { ref: `tenantref${String(idx + 1).padStart(7, '0')}`, name: `tenant-${idx + 1}` },
  weight: 24 - idx,
}))

const BREAKDOWN_SPECS: Record<string, MockBreakdownSpec> = {
  li_compute_primary: {
    growth: 0,
    noise: 0,
    projects: [
      { project: PROJECTS.webApp, weight: 2 },
      { project: PROJECTS.mobileBackend, weight: 1 },
      { project: PROJECTS.checkoutApi, weight: 1 },
      { project: PROJECTS.adminPortal, weight: 1 },
      { project: PROJECTS.analytics, weight: 1 },
    ],
  },
  li_compute_replicas: {
    growth: 0,
    noise: 0,
    projects: [
      { project: PROJECTS.webApp, weight: 1 },
      { project: PROJECTS.checkoutApi, weight: 1 },
    ],
  },
  li_compute_branches: {
    growth: 0.01,
    noise: 0.3,
    projects: [
      { project: branchOf(PROJECTS.webApp, 'feature-auth', 'featureauthref01'), weight: 3 },
      { project: branchOf(PROJECTS.webApp, 'feature-search', 'featuresearchre1'), weight: 2 },
      {
        project: branchOf(PROJECTS.checkoutApi, 'preview-checkout', 'previewcheckout1'),
        weight: 1,
      },
    ],
  },
  li_auth_mau: {
    growth: 0.01,
    noise: 0.2,
    projects: [
      { project: PROJECTS.webApp, weight: 90_402 },
      { project: PROJECTS.mobileBackend, weight: 48_906 },
      { project: PROJECTS.adminPortal, weight: 8_892 },
    ],
  },
  li_egress_uncached: {
    growth: 0.02,
    noise: 0,
    projects: [
      { project: PROJECTS.webApp, weight: 610 },
      { project: PROJECTS.mobileBackend, weight: 402 },
      { project: PROJECTS.checkoutApi, weight: 210 },
      { project: branchOf(PROJECTS.webApp, 'feature-auth', 'featureauthref01'), weight: 120 },
      { project: PROJECTS.adminPortal, weight: 70 },
    ],
  },
  li_function_invocations: { growth: 0.03, noise: 0.3, projects: tenants },
}

const DEFAULT_SPEC: MockBreakdownSpec = {
  growth: 0.015,
  noise: 0.25,
  projects: [
    { project: PROJECTS.webApp, weight: 5 },
    { project: PROJECTS.mobileBackend, weight: 3 },
    { project: PROJECTS.checkoutApi, weight: 2 },
    { project: PROJECTS.adminPortal, weight: 1 },
  ],
}

const hashString = (value: string) =>
  [...value].reduce((hash, char) => (Math.imul(31, hash) + char.charCodeAt(0)) | 0, 7)

/** Small deterministic PRNG (mulberry32) so mocked charts look the same on every load. */
const createRandom = (seed: number) => {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const roundCents = (value: number) => Math.round(value * 100) / 100

/** Splits `total` into integer parts proportional to `weights`. The last part absorbs rounding. */
const splitByWeights = (total: number, weights: number[]) => {
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0)
  const parts = weights.map((weight) =>
    weightSum > 0 ? Math.round((total * weight) / weightSum) : Math.round(total / weights.length)
  )
  const drift = total - parts.reduce((sum, part) => sum + part, 0)
  parts[parts.length - 1] += drift
  return parts
}

const splitCents = (total: number, weights: number[]) =>
  splitByWeights(Math.round(total * 100), weights).map((cents) => cents / 100)

const MS_PER_DAY = 24 * 60 * 60 * 1000

function getMockCumulativeCost({
  line,
  cumulativeUsage,
  included,
  rate,
}: {
  line: UsageLineItem
  cumulativeUsage: number
  included: number | undefined
  rate: number
}) {
  if (included !== undefined) return roundCents(Math.max(0, cumulativeUsage - included) * rate)
  return roundCents((line.amount * cumulativeUsage) / line.quantity)
}

function buildDays(
  line: UsageLineItem,
  meter: MeterCatalogEntry,
  spec: MockBreakdownSpec,
  from: string,
  to: string
): MeterBreakdownDay[] {
  const start = new Date(from).getTime()
  const dayCount = Math.max(1, Math.round((new Date(to).getTime() - start) / MS_PER_DAY))
  const random = createRandom(hashString(line.id))
  const dates = Array.from({ length: dayCount }, (_, idx) =>
    new Date(start + idx * MS_PER_DAY).toISOString().slice(0, 10)
  )
  const rate = line.unit_price / (line.price_unit_quantity ?? meter.display_divisor)
  const included = line.included_quantity

  if (meter.display_aggregation === 'last' && meter.kind === 'counter') {
    // Current-level meter: each day is the average level that day.
    const averageLevel =
      line.quantity_basis === 'unit_hours' ? line.quantity / (dayCount * 24) : line.quantity
    const levels = dates.map((_, idx) =>
      Math.round(
        averageLevel *
          (1 + spec.growth * (idx - (dayCount - 1) / 2)) *
          (1 + spec.noise * 0.2 * (random() - 0.5))
      )
    )
    const costs = splitCents(
      line.amount,
      levels.map((level) => Math.max(0, level - (included ?? 0)))
    )
    let cumulativeUsage = 0
    let cumulativeCost = 0
    return dates.map((date, idx) => {
      cumulativeUsage += levels[idx]
      cumulativeCost = roundCents(cumulativeCost + costs[idx])
      return {
        date,
        usage: levels[idx],
        cumulative_usage: cumulativeUsage,
        cost: costs[idx],
        cumulative_cost: cumulativeCost,
      }
    })
  }

  const weights = dates.map(
    (_, idx) => (1 + spec.growth * idx) * (1 + spec.noise * (random() - 0.5))
  )
  const usages = splitByWeights(line.quantity, weights)

  let cumulativeUsage = 0
  let previousCumulativeCost = 0
  return dates.map((date, idx) => {
    cumulativeUsage += usages[idx]
    const isLastDay = idx === dates.length - 1
    // The last day pins the running total to the invoiced amount, as the backend would.
    const cumulativeCost = isLastDay
      ? line.amount
      : getMockCumulativeCost({ line, cumulativeUsage, included, rate })
    const cost = roundCents(cumulativeCost - previousCumulativeCost)
    previousCumulativeCost = cumulativeCost
    return {
      date,
      usage: usages[idx],
      cumulative_usage: cumulativeUsage,
      cost,
      cumulative_cost: cumulativeCost,
    }
  })
}

function buildProjects(
  line: UsageLineItem,
  spec: MockBreakdownSpec,
  limit: number
): Pick<MeterBreakdown, 'projects' | 'others'> {
  const weights = spec.projects.map(({ weight }) => weight)
  const usages = splitByWeights(line.quantity, weights)
  const costs = splitCents(line.amount, weights)
  const projects: MeterBreakdownProject[] = spec.projects
    .map(({ project }, idx) => ({
      ref: project.ref,
      name: project.name,
      ...(project.parent && { parent: project.parent }),
      usage: usages[idx],
      cost: costs[idx],
    }))
    .sort((a, b) => b.usage - a.usage)

  const rest = projects.slice(limit)
  return {
    projects: projects.slice(0, limit),
    others:
      rest.length > 0
        ? {
            count: rest.length,
            usage: rest.reduce((sum, project) => sum + project.usage, 0),
            cost: roundCents(rest.reduce((sum, project) => sum + project.cost, 0)),
          }
        : null,
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getMockInvoiceDetails(invoiceId: string): Promise<InvoiceDetails> {
  await wait(150)
  return { id: invoiceId, ...MOCK_INVOICE_DETAILS }
}

export async function getMockMeterCatalog(): Promise<MeterCatalog> {
  await wait(100)
  return MOCK_METER_CATALOG
}

export async function getMockMeterBreakdown({
  meter,
  sku,
  from,
  to,
  limit,
}: {
  meter: string
  sku: string | null
  from: string
  to: string
  limit: number
}): Promise<MeterBreakdown> {
  await wait(600)

  const line = MOCK_USAGE_LINES.find((item) => item.meter === meter && item.sku === sku)
  const catalogEntry = MOCK_METER_CATALOG[meter]
  if (!line || !catalogEntry) throw new Error(`No usage recorded for meter ${meter}`)

  const spec = BREAKDOWN_SPECS[line.id] ?? DEFAULT_SPEC
  return {
    meter,
    sku,
    from,
    to,
    interval: 'day',
    days: buildDays(line, catalogEntry, spec, from, to),
    ...buildProjects(line, spec, limit),
    included_quantity: line.included_quantity,
    unit_price: line.unit_price,
    price_unit_quantity: line.price_unit_quantity,
  }
}
