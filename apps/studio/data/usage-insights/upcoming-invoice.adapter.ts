import type { components } from 'api-types'

import { toFixedLineItem, toUsageLineItem } from './invoice-line.adapter'
import type {
  CreditLineItem,
  FixedLineItem,
  MeterCatalog,
  ProjectedRange,
  ProjectionMethod,
  UpcomingInvoice,
  UpcomingInvoiceLineItem,
  UpcomingUsageLineItem,
  UsageLineItem,
  UsageLineProjection,
  UsagePlanId,
} from './usage-insights.types'
import { DOCS_URL } from '@/lib/constants'

export type UpcomingInvoiceResponse = components['schemas']['V2GetUpcomingInvoiceResponse_Output']

type Attributes = UpcomingInvoiceResponse['data']['attributes']
type FixedFee = Attributes['current_costs']['fixed_fees']['line_items'][number]
type UsageApiLine = Attributes['current_costs']['usage']['line_items'][number]
type ApiProjection = NonNullable<UsageApiLine['projection']>

/** What the endpoint doesn't say about the organization, and the page already knows. */
export interface UpcomingInvoiceOrganization {
  planId: UsagePlanId
  planName: string
  isSpendCapEnabled: boolean
}

const DAY_MS = 24 * 60 * 60 * 1000

/** The range covers about the middle half of outcomes, as the 25th to 75th percentile days did. */
const RANGE_SIGMAS = 0.67

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

const toFixedFeeItem = (fee: FixedFee, index: number): FixedLineItem => ({
  id: `fixed-${index}`,
  type: 'fixed',
  name: fee.name,
  description: fee.description,
  fixed_kind: /\bplan\b|subscription/i.test(`${fee.name} ${fee.description}`)
    ? 'plan'
    : 'org_addon',
  quantity: 1,
  unit_price: fee.pre_tax_amount_before_discount,
  amount: fee.pre_tax_amount,
  docs_url: `${DOCS_URL}/guides/platform/billing-on-supabase`,
})

const PROJECTION_METHODS = {
  run_rate: 'running_rate',
  trend: 'daily_average',
  flat: 'peak',
} as const satisfies Record<ApiProjection['method'], ProjectionMethod>

/** The scale of the usage range around the projected end-of-period usage, as factors of the growth. */
function getGrowthFactors(projection: ApiProjection, remainingDays: number) {
  const growth = projection.usage_at_end_of_cycle - projection.usage
  if (projection.daily_rate_stddev === null || growth <= 0) return { low: 1, high: 1 }
  const band = RANGE_SIGMAS * projection.daily_rate_stddev * Math.sqrt(remainingDays)
  return {
    low: Math.max(0, growth - band) / growth,
    high: (growth + band) / growth,
  }
}

const scaleGrowth = (current: number, projected: number, factor: number) =>
  current + (projected - current) * factor

/**
 * `quantity_at_end_of_cycle` is in the line's billed unit, so the view model's base unit follows
 * from the same factor as the line's quantity. Null when the endpoint doesn't price the projection.
 */
function toLineProjection(
  line: UsageApiLine,
  base: UsageLineItem,
  projection: ApiProjection,
  remainingDays: number
): UsageLineProjection | null {
  if (projection.amount_at_end_of_cycle === null) return null
  const factors = getGrowthFactors(projection, remainingDays)
  const projectedQuantity =
    base.quantity * (line.quantity > 0 ? projection.quantity_at_end_of_cycle / line.quantity : 1)
  const range = (current: number, projected: number): ProjectedRange => ({
    point: projected,
    low: scaleGrowth(current, projected, factors.low),
    high: scaleGrowth(current, projected, factors.high),
  })

  return {
    method: PROJECTION_METHODS[projection.method],
    usage: range(base.quantity, projectedQuantity),
    cost: range(line.amount, projection.amount_at_end_of_cycle),
    quota_used_up_at: null,
  }
}

/**
 * The endpoint's projected usage cost nets the compute credits, so the line ranges only widen it
 * by how far each line's low and high cases are from its point.
 */
function getProjectedUsageRange(usage: UpcomingUsageLineItem[], point: number): ProjectedRange {
  const ranges = usage.flatMap((item) => (item.projection ? [item.projection.cost] : []))
  return {
    point,
    low: point - sum(ranges.map((range) => range.point - range.low)),
    high: point + sum(ranges.map((range) => range.high - range.point)),
  }
}

/**
 * Builds the upcoming invoice page's model from `GET /v2/organizations/{slug}/invoices/upcoming`.
 *
 * Each usage line carries its own projection to the end of the period: a point estimate and the
 * day-to-day spread of its growth, which gives the range. The endpoint has no per-day path and no
 * per-project split, so lines have no daily costs.
 */
export function toUpcomingInvoice(
  response: UpcomingInvoiceResponse,
  catalog: MeterCatalog,
  organization: UpcomingInvoiceOrganization
): UpcomingInvoice {
  const { attributes } = response.data
  const currentLines = attributes.current_costs.usage.line_items
  const dataThrough = new Date(
    Math.min(
      Math.max(
        Date.parse(attributes.projected_costs.usage_data_through ?? attributes.billing_cycle_start),
        Date.parse(attributes.billing_cycle_start)
      ),
      Date.parse(attributes.billing_cycle_end)
    )
  ).toISOString()
  const remainingDays = Math.max(
    0,
    (Date.parse(attributes.billing_cycle_end) - Date.parse(dataThrough)) / DAY_MS
  )

  const fixed: FixedLineItem[] = [
    ...attributes.current_costs.fixed_fees.line_items.map(toFixedFeeItem),
    ...currentLines.filter((line) => line.category === 'fixed').map(toFixedLineItem),
  ]

  const usage: UpcomingUsageLineItem[] = currentLines
    .filter((line) => line.category === 'usage')
    .map((line) => {
      const base = toUsageLineItem(line, catalog)
      const projection = line.projection
        ? toLineProjection(line, base, line.projection, remainingDays)
        : null

      const isOverQuota =
        base.included_quantity !== undefined && base.quantity > base.included_quantity

      return {
        ...base,
        skus_in_use: line.variant ? [line.variant] : [],
        quota_used_up_at: null,
        projection,
        // Usage over the included quantity isn't charged while the spend cap is on
        not_charged_reason: organization.isSpendCapEnabled && isOverQuota ? 'spend_cap' : null,
        daily: [],
      }
    })

  // The withdrawn credits are the only part of the credits that's known so far
  const credits: CreditLineItem[] = []
  const withdrawn = attributes.prepaid_credits.actual_withdrawn_in_elapsed_cycle
  if (withdrawn > 0) {
    credits.push({
      id: 'prepaid-credits',
      type: 'credit',
      name: 'Prepaid credits',
      description: 'Applied to usage',
      amount: -withdrawn,
    })
  }

  const fixedTotal = sum(fixed.map((item) => item.amount))
  const usageTotal = sum(usage.map((item) => item.amount))
  const creditsTotal = sum(credits.map((item) => item.amount))
  const projectedUsage: ProjectedRange = getProjectedUsageRange(
    usage,
    usageTotal + attributes.projected_costs.projected_in_remaining_cycle
  )

  const lineItems: UpcomingInvoiceLineItem[] = [...fixed, ...usage, ...credits]

  return {
    data_through: dataThrough,
    update_cadence: 'hourly',
    period_start: attributes.billing_cycle_start,
    period_end: attributes.billing_cycle_end,
    invoice_date: attributes.billing_cycle_end,
    plan: { id: organization.planId, name: organization.planName },
    spend_cap_enabled: organization.isSpendCapEnabled,
    complete_days: Math.floor(
      (Date.parse(dataThrough) - Date.parse(attributes.billing_cycle_start)) / DAY_MS
    ),
    // The projection is computed server-side, whatever the number of days
    min_complete_days: 0,
    line_items: lineItems,
    totals: {
      fixed: fixedTotal,
      usage: usageTotal,
      credits: creditsTotal,
      total: fixedTotal + usageTotal + creditsTotal,
      projected: {
        usage: projectedUsage,
        total: {
          point: fixedTotal + projectedUsage.point + creditsTotal,
          low: fixedTotal + projectedUsage.low + creditsTotal,
          high: fixedTotal + projectedUsage.high + creditsTotal,
        },
      },
    },
  }
}
