import type {
  MeterCatalog,
  MeterCatalogEntry,
  UsageCatalogMeter,
  UsageCatalogResponse,
} from './usage-insights.types'
import { DOCS_URL } from '@/lib/constants'

// TODO(usage-insights): the catalog endpoint doesn't serve freshness, ordinal SKUs or
// whether a meter is billed while running. Until it does, Studio supplies them here by meter id. Docs links come from the catalog once it serves them.

const USAGE_DOCS = `${DOCS_URL}/guides/platform/manage-your-usage`

const DEFAULT_FRESHNESS = 'Hourly · up to 90 min delay'

const DOCS_URLS: Record<string, string> = {
  compute_hours: `${USAGE_DOCS}/compute`,
  replica_compute_hours: `${USAGE_DOCS}/read-replicas`,
  branching_compute_hours: `${USAGE_DOCS}/branching`,
  active_compute_minutes: `${USAGE_DOCS}/compute`,
  disk_size: `${USAGE_DOCS}/disk-size`,
  disk_iops: `${USAGE_DOCS}/disk-iops`,
  disk_throughput: `${USAGE_DOCS}/disk-throughput`,
  db_size: `${DOCS_URL}/guides/platform/database-size`,
  storage_size: `${USAGE_DOCS}/storage-size`,
  image_transformations: `${USAGE_DOCS}/storage-image-transformations`,
  egress: `${USAGE_DOCS}/egress`,
  custom_domain_hours: `${USAGE_DOCS}/custom-domains`,
  ipv4_hours: `${USAGE_DOCS}/ipv4`,
  realtime_peak_connections: `${USAGE_DOCS}/realtime-peak-connections`,
  realtime_messages: `${USAGE_DOCS}/realtime-messages`,
  function_invocations: `${USAGE_DOCS}/edge-function-invocations`,
  auth_mau: `${USAGE_DOCS}/monthly-active-users`,
  auth_sso_mau: `${USAGE_DOCS}/monthly-active-users-sso`,
  auth_third_party_mau: `${USAGE_DOCS}/monthly-active-users-third-party`,
  auth_mfa_phone_hours: `${USAGE_DOCS}/advanced-mfa-phone`,
  pitr_hours: `${USAGE_DOCS}/point-in-time-recovery`,
  log_drain_hours: `${USAGE_DOCS}/log-drains`,
  logs_ingested: `${USAGE_DOCS}/logs-ingest`,
  logs_queried: `${USAGE_DOCS}/logs-query`,
  etl_pipeline_hours: `${USAGE_DOCS}/pipelines`,
  etl_streamed_bytes: `${USAGE_DOCS}/pipelines`,
  etl_initial_copy_bytes: `${USAGE_DOCS}/pipelines`,
}

/** Meters whose SKUs are instance sizes, listed smallest first. */
const ORDINAL_SKU_METERS = new Set([
  'compute_hours',
  'replica_compute_hours',
  'branching_compute_hours',
  'active_compute_minutes',
])

/** Resources billed for every hour they exist. Branches are ephemeral, so they aren't listed. */
const BILLED_WHILE_RUNNING_METERS = new Set([
  'compute_hours',
  'replica_compute_hours',
  'disk_size',
  'disk_iops',
  'disk_throughput',
  'custom_domain_hours',
  'ipv4_hours',
  'pitr_hours',
  'log_drain_hours',
  'auth_mfa_phone_hours',
  'auth_mfa_web_authn_hours',
])

function toMeterCatalogEntry({ id, attributes }: UsageCatalogMeter): MeterCatalogEntry {
  const { breakdown } = attributes

  return {
    meter: id,
    display_name: attributes.display_name,
    description: attributes.description,
    service: attributes.service,
    addon: attributes.addon,
    kind: attributes.kind,
    unit: attributes.unit,
    display_unit: attributes.display_unit,
    display_divisor: attributes.display_divisor,
    cycle_display_unit: attributes.cycle_display_unit ?? undefined,
    cycle_aggregation: attributes.cycle_aggregation,
    display_aggregation: attributes.display_aggregation,
    hour_value: attributes.hour_value,
    resource_type: attributes.resource_type,
    billable: attributes.billable,
    status: attributes.status,
    skus: attributes.skus.map((sku) => ({
      sku: sku.id,
      display_name: sku.display_name,
      billable: sku.billable,
    })),
    breakdown: breakdown
      ? {
          name: breakdown.name,
          description: breakdown.description,
          keys: breakdown.keys.map((entry) => entry.key),
          key_display_names: Object.fromEntries(
            breakdown.keys.map((entry) => [entry.key, entry.display_name])
          ),
        }
      : undefined,
    price_unit: attributes.price_unit,
    skus_ordinal: ORDINAL_SKU_METERS.has(id),
    billed_while_running: BILLED_WHILE_RUNNING_METERS.has(id),
    freshness: DEFAULT_FRESHNESS,
    docs_url: attributes.docs_url ?? DOCS_URLS[id] ?? USAGE_DOCS,
  }
}

/** Builds the meter catalog, keyed by meter id, from `GET /v2/usage/catalog`. */
export function toMeterCatalog(response: UsageCatalogResponse): MeterCatalog {
  return Object.fromEntries(
    response.data.map((meter) => [meter.id, toMeterCatalogEntry(meter)] as const)
  )
}
