// Reference implementation of the usage summary's cost layer, run by the mock in
// `usage-summary.mock.ts`. It documents what the usage API must return: the client never prices or
// aggregates usage itself.
//
// TODO(usage-insights): delete with the mock once the usage API serves
//   - GET /v1/organizations/{slug}/usage/summary
//   - GET /v1/organizations/{slug}/usage/costs

import { getBucketAggregation } from './meter-catalog.utils'
import type { MeterCatalogEntry, UsageCycle } from './usage-insights.types'

export const HOUR_MS = 60 * 60 * 1000
export const DAY_MS = 24 * HOUR_MS

export interface CycleDay {
  /** Day start, ISO timestamp. */
  t: string
  /** Hours of the day up to the watermark: 24, except for the partial last day. */
  hours: number
}

/** The cycle's days up to the watermark. The last one is partial when the watermark falls inside it. */
export function getCycleDays(cycle: Pick<UsageCycle, 'start' | 'end'>, dataThrough: string) {
  const start = Date.parse(cycle.start)
  const end = Math.min(Date.parse(cycle.end), Date.parse(dataThrough))
  const days: CycleDay[] = []
  for (let day = start; day < end; day += DAY_MS) {
    days.push({
      t: new Date(day).toISOString(),
      hours: Math.min(DAY_MS, end - day) / HOUR_MS,
    })
  }
  return days
}

/**
 * - `quota`: usage beyond the included `quota` (base unit) costs `rate` per base unit. Levels are
 *   billed per unit-hour over the quota.
 * - `usage`: all usage costs `rate` per base unit (compute and add-ons, billed hourly). Levels are
 *   billed per unit-hour (e.g. disk size in GB-hours).
 */
export type LinePricing =
  | { mode: 'quota'; quota: number; rate: number }
  | { mode: 'usage'; rate: number }

type MeterFields = Pick<MeterCatalogEntry, 'kind' | 'display_aggregation'>

/**
 * Turns a line's daily values into a running value that only grows:
 * - summed meters and `gauge_last`: already the running total (cumulative), returned as is,
 * - `gauge_max`: the running peak.
 * Levels are returned as is: they're billed per hour, not on a running total.
 */
function toRunningValues(meter: MeterFields, values: number[]) {
  if (getBucketAggregation(meter) !== 'max') return values
  let peak = 0
  return values.map((value) => (peak = Math.max(peak, value)))
}

/**
 * Cost added by a quota meter on each day: `max(0, cum_end − max(cum_start, quota)) × rate`.
 * Nothing is charged until the running total passes the quota, and the day it does only the part
 * above the quota is.
 */
export function getQuotaDailyCosts(cumulative: number[], quota: number, rate: number) {
  return cumulative.map((end, idx) => {
    const start = idx === 0 ? 0 : cumulative[idx - 1]
    return Math.max(0, end - Math.max(start, quota)) * rate
  })
}

/** Cost added on each day by a meter whose every unit is billed: `(cum_end − cum_start) × rate`. */
export const getUsageDailyCosts = (cumulative: number[], rate: number) =>
  cumulative.map((end, idx) => (end - (idx === 0 ? 0 : cumulative[idx - 1])) * rate)

/**
 * Estimated cost added on each day of the cycle.
 * @param values one per day, read the way the summary reports `daily` (running total, level, peak
 *   or cumulative value, following the meter's kind)
 */
export function getDailyCosts(
  meter: MeterFields,
  days: CycleDay[],
  values: number[],
  pricing: LinePricing
) {
  if (getBucketAggregation(meter) === 'last' && meter.kind === 'counter') {
    // Levels (storage size, disk size) are billed per unit-hour
    const quota = pricing.mode === 'quota' ? pricing.quota : 0
    return values.map((level, idx) => Math.max(0, level - quota) * days[idx].hours * pricing.rate)
  }

  const running = toRunningValues(meter, values)
  if (pricing.mode === 'quota') return getQuotaDailyCosts(running, pricing.quota, pricing.rate)
  return getUsageDailyCosts(running, pricing.rate)
}

/**
 * The day the quota was used up: the first day whose value reached it. The real endpoint reports
 * the hour, from `usage_org_hourly`.
 */
export function getQuotaUsedUpAt(
  meter: MeterFields,
  days: CycleDay[],
  values: number[],
  quota: number
) {
  const running = toRunningValues(meter, values)
  const idx = running.findIndex((value) => value >= quota)
  return idx === -1 ? null : days[idx].t
}

export const roundCents = (amount: number) => Math.round(amount * 100) / 100

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
