// Catalog-driven rules shared by the usage API contract (see `usage-series.aggregate.ts`) and the
// UI. Nothing in here is meter-specific: every rule reads catalog fields only.

import type {
  MeterBreakdownDefinition,
  MeterCatalogEntry,
  MeterService,
  UsageShareBasis,
} from './usage-insights.types'

type MeterKindFields = Pick<MeterCatalogEntry, 'kind' | 'display_aggregation'>

/** How hourly values combine into a bucket (and how a range reads as a single value). */
export type BucketAggregation = 'sum' | 'last' | 'max'

/**
 * - `counter` summed meters (egress, invocations, compute hours): sum of the hours.
 * - `counter` levels (storage size, disk size): the last hour's level.
 * - `gauge_max` (peak connections): the max over the hours.
 * - `gauge_last` (MAU): the value at the last hour, as values are already cumulative.
 */
export function getBucketAggregation(meter: MeterKindFields): BucketAggregation {
  if (meter.kind === 'gauge_max') return 'max'
  if (meter.kind === 'gauge_last') return 'last'
  return meter.display_aggregation === 'last' ? 'last' : 'sum'
}

/** Only meters summed over time have a meaningful running total. */
export const isSummedMeter = (meter: MeterKindFields) => getBucketAggregation(meter) === 'sum'

/** A `counter` that reports a current level (e.g. storage size) rather than a flow. */
export const isLevelMeter = (meter: MeterKindFields) =>
  meter.kind === 'counter' && meter.display_aggregation === 'last'

/**
 * Compute meters that record one `hour` per running database per hour, so the total over a range
 * divided by its hours is the average number of running databases.
 */
export const countsRunningDatabases = (
  meter: Pick<MeterCatalogEntry, 'service' | 'unit' | 'resource_type'>
) => meter.service === 'compute' && meter.unit === 'hour' && meter.resource_type === 'database'

export function getShareBasis(meter: MeterKindFields): UsageShareBasis {
  if (meter.kind === 'gauge_max') return 'peak_hour'
  return isSummedMeter(meter) ? 'range_total' : 'latest'
}

/** `egress_source` → `Egress source`. */
export function humanize(id: string) {
  const text = id.replace(/[_-]+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * The breakdown's name without the meter prefix, e.g. `Source` for `egress_source` on `egress`.
 * `undefined` when the meter has no breakdown.
 */
export function getBreakdownLabel(meter: Pick<MeterCatalogEntry, 'meter' | 'breakdown'>) {
  if (!meter.breakdown) return undefined
  const prefix = `${meter.meter}_`
  const name = meter.breakdown.name.startsWith(prefix)
    ? meter.breakdown.name.slice(prefix.length)
    : meter.breakdown.name
  return humanize(name)
}

export const getBreakdownKeyLabel = (breakdown: MeterBreakdownDefinition, key: string) =>
  breakdown.key_display_names?.[key] ?? humanize(key)

export const getSkuLabel = (meter: Pick<MeterCatalogEntry, 'skus'>, sku: string) =>
  meter.skus.find((entry) => entry.sku === sku)?.display_name ?? humanize(sku)

/** Whether the meter is split into priced variants (anything but a lone `default` SKU). */
export const hasVariants = (meter: Pick<MeterCatalogEntry, 'skus'>) =>
  meter.skus.length > 1 || (meter.skus.length === 1 && meter.skus[0].sku !== 'default')

/** Meters can only be shown together when they measure the same thing the same way. */
export const areMetersCompatible = (
  a: Pick<MeterCatalogEntry, 'unit' | 'kind' | 'display_aggregation'>,
  b: Pick<MeterCatalogEntry, 'unit' | 'kind' | 'display_aggregation'>
) => a.unit === b.unit && a.kind === b.kind && a.display_aggregation === b.display_aggregation

const SERVICE_LABELS: Record<MeterService, string> = {
  compute: 'Compute',
  database: 'Database',
  storage: 'Storage',
  realtime: 'Realtime',
  functions: 'Edge Functions',
  auth: 'Auth',
  networking: 'Networking',
  etl: 'ETL',
  logs: 'Logs',
  backups: 'Backups',
}

export const getServiceLabel = (service: MeterService) => SERVICE_LABELS[service]

const ADDONS_GROUP = { key: 'addons', label: 'Add-ons' }

/** The group a meter's costs roll up into: its service, or "Add-ons" for add-on meters. */
export function getServiceGroup(meter: Pick<MeterCatalogEntry, 'service' | 'addon'>) {
  if (meter.addon) return ADDONS_GROUP
  return { key: meter.service, label: getServiceLabel(meter.service) }
}
