import type { components } from 'api-types'

import { getBucketAggregation, isLevelMeter, isSummedMeter } from './meter-catalog.utils'
import type {
  MeterCatalog,
  MeterCatalogEntry,
  UsageCostPoint,
  UsagePlanId,
  UsageQuota,
  UsageSeriesPoint,
  UsageSummary,
  UsageSummaryLine,
} from './usage-insights.types'

export type UsageSummaryResponse = components['schemas']['V2GetUsageSummaryResponse_Output']
export type UsageMeterResponse = components['schemas']['V2GetUsageMeterResponse_Output']

type SummaryMeter = UsageSummaryResponse['data'][number]['attributes']
type SummaryVariant = SummaryMeter['variants'][number]
type SummaryQuota = NonNullable<SummaryMeter['quota']>

const GB = 1_000_000_000

/** `payg` is the Pro plan with usage billing, which the page tells apart by the spend cap. */
const PLAN_IDS: Record<UsageSummaryResponse['meta']['plan'], UsagePlanId> = {
  free: 'free',
  pro: 'pro',
  payg: 'pro',
  team: 'team',
  enterprise: 'enterprise',
  platform: 'platform',
}

const PLAN_NAMES: Record<UsagePlanId, string> = {
  free: 'Free',
  pro: 'Pro',
  team: 'Team',
  enterprise: 'Enterprise',
  platform: 'Platform',
}

const PLAN_FEE_LABELS: Partial<Record<UsagePlanId, string>> = { pro: '$25', team: '$599' }

/** Factor from the unit of a quota to the base unit of its meter. */
function getQuotaUnitFactor(quota: SummaryQuota, meter: MeterCatalogEntry) {
  if (quota.unit === 'gigabyte' && meter.unit === 'byte') return GB
  return 1
}

function toUsageQuota(
  quota: SummaryQuota,
  meter: MeterCatalogEntry,
  usedUpAt: string | null
): UsageQuota {
  return {
    amount: quota.included * getQuotaUnitFactor(quota, meter),
    scope: quota.scope,
    project_ref: quota.project_ref,
    used: quota.included > 0 ? quota.used / quota.included : 0,
    used_up_at: usedUpAt,
  }
}

/**
 * What a day's point holds, by how the meter reads over the cycle: the running total for summed
 * meters, the day's level for levels, the running peak for `gauge_max` and the cumulative value
 * for `gauge_last`.
 */
function toDailyPoints(meter: MeterCatalogEntry, daily: SummaryMeter['daily']): UsageSeriesPoint[] {
  return daily.map((day) => ({
    t: day.date,
    value: isLevelMeter(meter) ? day.usage : day.cumulative_usage,
  }))
}

/** The same reading for one variant, from the daily buckets of the meter endpoint. */
function toVariantDailyPoints(
  meter: MeterCatalogEntry,
  response: UsageMeterResponse,
  variant: string
): UsageSeriesPoint[] {
  const aggregation = getBucketAggregation(meter)
  let running = 0
  return response.data.map(({ attributes }) => {
    const value = attributes.variants.find((entry) => entry.variant === variant)?.value ?? 0
    if (aggregation === 'sum') running += value
    else if (aggregation === 'max') running = Math.max(running, value)
    else running = value
    return { t: attributes.timestamp, value: aggregation === 'last' ? value : running }
  })
}

/** The first day a running total reached the quota. Only summed meters have one. */
function getUsedUpAt(
  meter: MeterCatalogEntry,
  daily: UsageSeriesPoint[],
  quota: UsageQuota | null
): string | null {
  if (!quota || !isSummedMeter(meter) || quota.amount <= 0) return null
  return daily.find((point) => point.value >= quota.amount)?.t ?? null
}

/** Average change per day of a level, when it grows. */
function getGrowthPerDay(meter: MeterCatalogEntry, daily: UsageSeriesPoint[]) {
  if (!isLevelMeter(meter) || daily.length < 2) return null
  const growth = (daily[daily.length - 1].value - daily[0].value) / (daily.length - 1)
  return growth > 0 ? growth : null
}

/** How a meter without a quota is billed, e.g. "$0.0134 per hour". */
function getBillingNote(variants: SummaryVariant[]) {
  const descriptions = [
    ...new Set(variants.flatMap((variant) => variant.cost?.unit_price_description ?? [])),
  ]
  if (descriptions.length === 1) return descriptions[0]
  return descriptions.length > 1 ? 'Billed by variant' : null
}

interface LineContext {
  meter: MeterCatalogEntry
  summary: SummaryMeter
  response: UsageSummaryResponse
  isCapped: boolean
}

function buildLine(
  { meter, summary, response, isCapped }: LineContext,
  line: {
    sku: string | null
    value: number
    cost: number | null
    quota: SummaryQuota | null
    daily: UsageSeriesPoint[]
    variants: SummaryVariant[]
  }
): UsageSummaryLine {
  const quota = line.quota ? toUsageQuota(line.quota, meter, null) : null
  const usedUpAt = getUsedUpAt(meter, line.daily, quota)
  const isOverCapped = line.quota?.enforcement === 'capped' && (quota?.used ?? 0) > 1
  return {
    meter: summary.meter,
    sku: line.sku,
    skus_in_use:
      line.sku === null && line.variants.length > 1 ? line.variants.map((v) => v.variant) : [],
    value: line.value,
    quota: quota && { ...quota, used_up_at: usedUpAt },
    quota_note: quota ? null : getBillingNote(line.variants),
    cost: response.meta.pricing_basis === 'current_prices' ? (line.cost ?? 0) : null,
    not_charged_reason: isCapped && isOverCapped ? 'spend_cap' : null,
    // TODO(usage-insights): the summary doesn't rank projects, so lines carry none
    project_count: 0,
    projects: [],
    top_breakdown: null,
    daily: line.daily,
    growth_per_day: getGrowthPerDay(meter, line.daily),
  }
}

/**
 * Variants with their own quotas (egress: cached and uncached) are lines of their own. Every other
 * meter is one line, however many variants it has.
 */
const hasVariantQuotas = (summary: SummaryMeter) =>
  summary.variants.length > 1 && summary.variants.some((variant) => variant.quota)

/** Meters whose variants need daily series of their own, read from `GET .../usage/meters/{meter}`. */
export const getMetersWithVariantQuotas = (response: UsageSummaryResponse) =>
  response.data
    .filter(({ attributes }) => hasVariantQuotas(attributes))
    .map(({ attributes }) => attributes.meter)

/**
 * The meters of `GET /v2/organizations/{slug}/usage/summary` as the lines of the usage page.
 * `variantSeries` holds the daily series of the meters from `getMetersWithVariantQuotas`.
 */
export function toUsageSummary(
  response: UsageSummaryResponse,
  catalog: MeterCatalog,
  {
    cycleOffset = 0,
    variantSeries = {},
  }: { cycleOffset?: number; variantSeries?: Record<string, UsageMeterResponse> } = {}
): UsageSummary {
  const { meta } = response
  const planId = PLAN_IDS[meta.plan]
  const isPaid = planId !== 'free'
  const hasCosts = meta.pricing_basis === 'current_prices'
  const isCapped = planId === 'pro' && !meta.usage_billing_enabled

  const lines: UsageSummaryLine[] = []
  for (const { attributes: summary } of response.data) {
    const meter = catalog[summary.meter]
    if (!meter) continue
    const context: LineContext = { meter, summary, response, isCapped }

    if (hasVariantQuotas(summary)) {
      const series = variantSeries[summary.meter]
      for (const variant of summary.variants) {
        lines.push(
          buildLine(context, {
            sku: variant.variant,
            value: variant.usage,
            cost: variant.cost?.amount ?? null,
            quota: variant.quota,
            daily: series ? toVariantDailyPoints(meter, series, variant.variant) : [],
            variants: [variant],
          })
        )
      }
      continue
    }

    lines.push(
      buildLine(context, {
        sku: null,
        value: summary.usage,
        cost: summary.cost,
        quota: summary.quota ?? summary.variants.find((variant) => variant.quota)?.quota ?? null,
        daily: toDailyPoints(meter, summary.daily),
        variants: summary.variants,
      })
    )
  }

  const total = meta.estimated_total ?? 0
  return {
    data_through: meta.data_through ?? meta.cycle_start,
    update_cadence: 'hourly',
    cycle: { start: meta.cycle_start, end: meta.cycle_end, is_current: cycleOffset === 0 },
    plan: { id: planId, name: PLAN_NAMES[planId], fee_label: PLAN_FEE_LABELS[planId] ?? null },
    spend_cap_enabled: isCapped,
    lines,
    // TODO(usage-insights): the summary has no credits, so they only show on the upcoming invoice
    credits: [],
    totals: isPaid && hasCosts ? { before_credits: total, credits: 0, total } : null,
    daily_costs: hasCosts
      ? response.data.flatMap(({ attributes }) => {
          const points = attributes.daily.map((day): UsageCostPoint => ({
            t: day.date,
            cost: day.cost ?? 0,
          }))
          return points.some((point) => point.cost > 0)
            ? [{ meter: attributes.meter, service: attributes.service, points }]
            : []
        })
      : [],
  }
}

/** Keeps the lines of the chosen meters. No meters chosen means every meter. */
export function filterUsageSummaryMeters(summary: UsageSummary, meters: string[]): UsageSummary {
  if (meters.length === 0) return summary
  const chosen = new Set(meters)
  const lines = summary.lines.filter((line) => chosen.has(line.meter))
  const costs = summary.daily_costs.filter((cost) => chosen.has(cost.meter))
  const total = lines.reduce((sum, line) => sum + (line.cost ?? 0), 0)
  return {
    ...summary,
    lines,
    daily_costs: costs,
    totals: summary.totals && {
      before_credits: total,
      credits: 0,
      total,
    },
  }
}
