// Projection model for the upcoming invoice. It belongs in the usage API, so the dashboard, the API
// and MCP agree on every projected number. Until the API serves
//   GET /v1/organizations/{slug}/usage/upcoming
// the mock in `upcoming-invoice.mock.ts` runs it. Keep it pure so it can move server-side as is.
//
// TODO(usage-insights): move to the usage API with the upcoming endpoint and delete it here.

import type {
  MeterCatalogEntry,
  ProjectedRange,
  ProjectionMethod,
  UsageLineProjection,
} from './usage-insights.types'
import {
  getQuotaUsedUpAt,
  getCycleDays,
  DAY_MS,
  sum,
  type LinePricing,
} from './usage-summary.aggregate'

/** Without this many complete days in the period, nothing is projected. */
export const MIN_COMPLETE_DAYS = 3

type MeterFields = Pick<MeterCatalogEntry, 'kind' | 'display_aggregation' | 'billed_while_running'>

export function getProjectionMethod(meter: MeterFields): ProjectionMethod {
  if (meter.billed_while_running) return 'running_rate'
  if (meter.kind === 'gauge_max') return 'peak'
  if (meter.kind === 'gauge_last') return 'increment_median'
  if (meter.display_aggregation === 'last') return 'level_change'
  return 'daily_median'
}

const isLevel = (meter: MeterFields) =>
  meter.kind === 'counter' && meter.display_aggregation === 'last'

// ---------------------------------------------------------------------------
// Ranges
// ---------------------------------------------------------------------------

export const fixedRange = (value: number): ProjectedRange => ({
  point: value,
  low: value,
  high: value,
})

export const mapRange = (
  range: ProjectedRange,
  fn: (value: number, key: keyof ProjectedRange) => number
): ProjectedRange => ({
  point: fn(range.point, 'point'),
  low: fn(range.low, 'low'),
  high: fn(range.high, 'high'),
})

/** Sums ranges key by key. Summing lows and highs is conservative and keeps totals additive. */
export const sumRanges = (ranges: ProjectedRange[]): ProjectedRange => ({
  point: sum(ranges.map((range) => range.point)),
  low: sum(ranges.map((range) => range.low)),
  high: sum(ranges.map((range) => range.high)),
})

/** Percentile with linear interpolation between closest ranks. `p` is 0–1. */
export function percentile(values: number[], p: number) {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const rank = (sorted.length - 1) * p
  const lower = Math.floor(rank)
  const upper = Math.ceil(rank)
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (rank - lower)
}

/** The median as the point, the 25th and 75th percentiles as the range. */
export const getRateRange = (values: number[]): ProjectedRange => ({
  point: percentile(values, 0.5),
  low: percentile(values, 0.25),
  high: percentile(values, 0.75),
})

// ---------------------------------------------------------------------------
// Projection
// ---------------------------------------------------------------------------

export interface ProjectLineItemInput {
  meter: MeterFields
  /** From the price book. `null` when the line isn't priced. */
  pricing: LinePricing | null
  /** ISO timestamps. `end` is exclusive. */
  period: { start: string; end: string }
  dataThrough: string
  /**
   * One value per day from the period start up to the watermark (the last one partial), read the
   * way the usage summary reports `daily`: the running total (summed meters), the level (levels),
   * the day's peak (`gauge_max`) or the cumulative value (`gauge_last`).
   */
  daily: number[]
  /**
   * `running_rate` lines: usage per hour of the resources running at the watermark, and what they
   * cost per hour (the price book prices each SKU, e.g. each instance size).
   */
  running?: { usagePerHour: number; costPerHour: number }
  /** Usage over the included quantity isn't charged, e.g. with the spend cap on. */
  isCapped?: boolean
}

export interface ProjectedLineDay {
  /** Day start, ISO timestamp. */
  t: string
  /** Cost added that day up to the watermark. */
  actualCost: number
  /** Running total (or level, or peak) and running cost at the end of the day, or the watermark. */
  actual: { usage: number; cost: number } | null
  /** Cost the projection adds that day. Zero before today. */
  projectedCost: ProjectedRange
  /** The projected path at the end of the day. `null` before today. */
  projected: { usage: ProjectedRange; cost: ProjectedRange } | null
}

export interface ProjectedLine {
  /** Usage and cost up to the watermark. Usage is the billed quantity (unit-hours for levels billed hourly). */
  soFar: { usage: number; cost: number }
  /** When the included quantity was used up, actual. */
  quotaUsedUpAt: string | null
  /** `null` with fewer than `MIN_COMPLETE_DAYS` complete days. */
  projection: UsageLineProjection | null
  /** One per day of the billing period. */
  days: ProjectedLineDay[]
}

/** Running values per day: the running peak for `gauge_max`, the values as they are otherwise. */
const toRunning = (meter: MeterFields, values: number[]) => {
  if (meter.kind !== 'gauge_max') return values
  let peak = 0
  return values.map((value) => (peak = Math.max(peak, value)))
}

/**
 * What each complete day added: the change of the running value since the period start, or the
 * change of a level since the previous day (a level's first day has nothing to compare with).
 */
function getDailyChanges(
  values: number[],
  completeDays: number,
  { isLevel }: { isLevel: boolean }
) {
  const changes = values
    .slice(0, completeDays)
    .map((value, idx) => value - (idx === 0 ? 0 : values[idx - 1]))
  return isLevel ? changes.slice(1) : changes
}

/** Cost of a running total `c`, for quota and usage pricing. */
function getCostOf(c: number, pricing: LinePricing | null, isCapped: boolean) {
  if (!pricing) return 0
  if (pricing.mode === 'quota') return isCapped ? 0 : Math.max(0, c - pricing.quota) * pricing.rate
  return c * pricing.rate
}

/** Cost per hour of a level, billed per unit-hour above the included quantity. */
function getLevelCostPerHour(level: number, pricing: LinePricing | null, isCapped: boolean) {
  if (!pricing) return 0
  if (pricing.mode === 'quota') {
    return isCapped ? 0 : Math.max(0, level - pricing.quota) * pricing.rate
  }
  return level * pricing.rate
}

interface ProjectionPath {
  method: ProjectionMethod
  dailyRate: ProjectedRange
  /** Usage at `t` days after the watermark. */
  usageAt: (t: number, rate: number) => number
  /** Cost added between the watermark and `t` days after it. */
  costAddedAt: (t: number, rate: number) => number
}

function getProjectionPath(
  input: ProjectLineItemInput,
  running: number[],
  completeDays: number,
  soFar: { usage: number; cost: number }
): ProjectionPath {
  const { meter, pricing, isCapped = false } = input
  const method = getProjectionMethod(meter)

  if (method === 'running_rate') {
    const usagePerHour = input.running?.usagePerHour ?? 0
    const costPerHour = input.running?.costPerHour ?? 0
    return {
      method,
      dailyRate: fixedRange(usagePerHour * 24),
      usageAt: (t) => soFar.usage + usagePerHour * 24 * t,
      costAddedAt: (t) => costPerHour * 24 * t,
    }
  }

  if (method === 'peak') {
    return {
      method,
      dailyRate: fixedRange(0),
      usageAt: () => soFar.usage,
      costAddedAt: () => 0,
    }
  }

  const dailyRate = getRateRange(
    getDailyChanges(running, completeDays, { isLevel: method === 'level_change' })
  )

  if (method === 'level_change') {
    // Levels are billed per unit-hour, so the cost integrates the level over the remaining time
    const levelNow = soFar.usage
    return {
      method,
      dailyRate,
      usageAt: (t, rate) => levelNow + rate * t,
      costAddedAt: (t, rate) => {
        // Midpoint rule, in quarter-day steps
        const steps = Math.max(1, Math.ceil(t * 4))
        let cost = 0
        for (let step = 0; step < steps; step++) {
          const mid = ((step + 0.5) * t) / steps
          cost += getLevelCostPerHour(levelNow + rate * mid, pricing, isCapped) * ((t / steps) * 24)
        }
        return cost
      },
    }
  }

  // Summed meters and distinct counts: the running total grows by the daily rate
  const costNow = getCostOf(soFar.usage, pricing, isCapped)
  return {
    method,
    dailyRate,
    usageAt: (t, rate) => soFar.usage + rate * t,
    costAddedAt: (t, rate) => getCostOf(soFar.usage + rate * t, pricing, isCapped) - costNow,
  }
}

/**
 * Projects one usage line to the end of the billing period.
 *
 * - Remaining time is the period end minus the watermark, in fractional days.
 * - Projected usage is `usage_now + rate × remaining`, for the point, low and high rates.
 * - Projected cost follows the price book: `max(0, c − quota) × rate` for quota meters, `c × rate`
 *   otherwise, and the hourly cost of the running resources for `running_rate` lines.
 * - The daily projected cost is `cost(c_i) − cost(c_{i−1})` along the projected path, so overage only
 *   appears after the projected quota-crossing day.
 */
export function projectLineItem(input: ProjectLineItemInput): ProjectedLine {
  const { meter, pricing, period, dataThrough, daily, isCapped = false } = input
  const watermark = Math.min(Date.parse(dataThrough), Date.parse(period.end))
  const actualDays = getCycleDays(period, new Date(watermark).toISOString())
  const periodDays = getCycleDays(period, period.end)
  const completeDays = actualDays.filter((day) => day.hours === 24).length
  const running = toRunning(meter, daily)
  const level = isLevel(meter)
  const method = getProjectionMethod(meter)

  // Actual costs per day, from the price book
  const actualCosts = actualDays.map((day, idx) => {
    if (level) return getLevelCostPerHour(running[idx], pricing, isCapped) * day.hours
    const previous = idx === 0 ? 0 : running[idx - 1]
    return getCostOf(running[idx], pricing, isCapped) - getCostOf(previous, pricing, isCapped)
  })
  const cumulativeCosts = actualCosts.map((_, idx) => sum(actualCosts.slice(0, idx + 1)))

  // Levels billed for every hour they run (disk size) are billed in unit-hours
  const isUnitHours = level && method === 'running_rate'
  let unitHours = 0
  const actualUsages = actualDays.map((day, idx) =>
    isUnitHours ? (unitHours += running[idx] * day.hours) : running[idx]
  )
  const soFar = { usage: actualUsages[actualUsages.length - 1] ?? 0, cost: sum(actualCosts) }

  const quota = pricing?.mode === 'quota' ? pricing.quota : undefined
  const quotaUsedUpAt =
    quota !== undefined ? getQuotaUsedUpAt(meter, actualDays, daily, quota) : null

  const hasEnoughData = completeDays >= MIN_COMPLETE_DAYS
  const path = hasEnoughData ? getProjectionPath(input, running, completeDays, soFar) : null
  const rangeAt = (t: number, fn: (t: number, rate: number) => number) =>
    path ? mapRange(path.dailyRate, (rate) => fn(t, rate)) : fixedRange(0)

  const days: ProjectedLineDay[] = periodDays.map((day, idx) => {
    const dayStart = Date.parse(day.t)
    const dayEnd = dayStart + DAY_MS
    const actualIdx = idx < actualDays.length ? idx : -1
    const actual =
      actualIdx === -1
        ? null
        : { usage: actualUsages[actualIdx] ?? 0, cost: cumulativeCosts[actualIdx] ?? 0 }
    if (!path || dayEnd <= watermark) {
      return {
        t: day.t,
        actualCost: actualCosts[idx] ?? 0,
        actual,
        projectedCost: fixedRange(0),
        projected: null,
      }
    }
    const tStart = Math.max(0, dayStart - watermark) / DAY_MS
    const tEnd = (Math.min(dayEnd, Date.parse(period.end)) - watermark) / DAY_MS
    const costEnd = rangeAt(tEnd, path.costAddedAt)
    const costStart = rangeAt(tStart, path.costAddedAt)
    return {
      t: day.t,
      actualCost: actualCosts[idx] ?? 0,
      actual,
      projectedCost: mapRange(costEnd, (value, key) => value - costStart[key]),
      projected: {
        usage: rangeAt(tEnd, path.usageAt),
        cost: mapRange(costEnd, (value) => soFar.cost + value),
      },
    }
  })

  if (!path) return { soFar, quotaUsedUpAt, projection: null, days }

  const remaining = Math.max(0, Date.parse(period.end) - watermark) / DAY_MS
  const isUnderQuota = quota !== undefined && soFar.usage < quota
  const crossingDay = isUnderQuota
    ? days.find((day) => day.projected && day.projected.usage.point >= quota)
    : undefined

  return {
    soFar,
    quotaUsedUpAt,
    days,
    projection: {
      method: path.method,
      daily_rate: path.dailyRate,
      usage: rangeAt(remaining, path.usageAt),
      cost: mapRange(rangeAt(remaining, path.costAddedAt), (value) => soFar.cost + value),
      quota_used_up_at: crossingDay?.t ?? null,
    },
  }
}
