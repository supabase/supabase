import type { components } from 'api-types'

import { toFixedLineItem, toUsageLineItem, type InvoiceApiLine } from './invoice-line.adapter'
import type {
  CreditLineItem,
  FixedLineItem,
  MeterCatalog,
  ProjectedRange,
  UpcomingInvoice,
  UpcomingInvoiceLineItem,
  UpcomingUsageLineItem,
  UsageLineProjection,
  UsagePlanId,
} from './usage-insights.types'
import { DOCS_URL } from '@/lib/constants'

export type UpcomingInvoiceResponse = components['schemas']['V2GetUpcomingInvoiceResponse_Output']

type Attributes = UpcomingInvoiceResponse['data']['attributes']
type FixedFee = Attributes['current_costs']['fixed_fees']['line_items'][number]
type ProjectedLine = Attributes['projected_costs']['usage']['line_items'][number]

/** What the endpoint doesn't say about the organization, and the page already knows. */
export interface UpcomingInvoiceOrganization {
  planId: UsagePlanId
  planName: string
  isSpendCapEnabled: boolean
}

const DAY_MS = 24 * 60 * 60 * 1000

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
const fixedRange = (point: number): ProjectedRange => ({ point, low: point, high: point })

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

/** The projection and the current usage line are the same line when meter and variant match. */
const getLineKey = (line: { meter: string | null; variant: string | null; name: string }) =>
  line.meter ? `${line.meter}:${line.variant ?? ''}` : line.name

/**
 * The watermark isn't served, but every usage line reads up to it: its period ends there. Falls
 * back to the start of the period when nothing has been recorded.
 */
function getDataThrough(lines: InvoiceApiLine[], periodStart: string, periodEnd: string) {
  const ends = lines
    .filter((line) => line.category === 'usage')
    .map((line) => Date.parse(line.period.end))
  const through = ends.length > 0 ? Math.max(...ends) : Date.parse(periodStart)
  const clamped = Math.min(Math.max(through, Date.parse(periodStart)), Date.parse(periodEnd))
  return new Date(clamped).toISOString()
}

/**
 * Builds the upcoming invoice page's model from `GET /v2/organizations/{slug}/invoices/upcoming`.
 *
 * The endpoint projects the rest of the period as point values, with no range, no per-day path
 * and no per-project split, so projected ranges collapse to their point and lines have no daily
 * costs. `projected_costs` is read as what's still to be added in the rest of the period.
 */
export function toUpcomingInvoice(
  response: UpcomingInvoiceResponse,
  catalog: MeterCatalog,
  organization: UpcomingInvoiceOrganization
): UpcomingInvoice {
  const { attributes } = response.data
  const currentLines = attributes.current_costs.usage.line_items
  const projectedByKey = new Map<string, ProjectedLine>(
    attributes.projected_costs.usage.line_items.map((line) => [getLineKey(line), line])
  )

  const fixed: FixedLineItem[] = [
    ...attributes.current_costs.fixed_fees.line_items.map(toFixedFeeItem),
    ...currentLines.filter((line) => line.category === 'fixed').map(toFixedLineItem),
  ]

  const usage: UpcomingUsageLineItem[] = currentLines
    .filter((line) => line.category === 'usage')
    .map((line) => {
      const base = toUsageLineItem(line, catalog)
      const meter = line.meter ? catalog[line.meter] : undefined
      const projected = projectedByKey.get(getLineKey(line))
      const isTotal = base.quantity_basis === 'total'
      const baseUnitsPerPriceUnit = meter?.display_divisor ?? 1

      // Quantities of levels (storage, disk size) are averages, which don't add up over time, so
      // only summed lines project a quantity
      const projectedUsage =
        projected && isTotal
          ? base.quantity + projected.quantity * baseUnitsPerPriceUnit
          : base.quantity

      const projection: UsageLineProjection | null = projected
        ? {
            method: meter?.billed_while_running ? 'running_rate' : 'daily_median',
            usage: fixedRange(projectedUsage),
            cost: fixedRange(line.amount + projected.pre_tax_amount),
            quota_used_up_at: null,
          }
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

  // Projections of lines that haven't recorded anything yet
  const knownKeys = new Set(currentLines.map(getLineKey))
  for (const projected of attributes.projected_costs.usage.line_items) {
    if (knownKeys.has(getLineKey(projected))) continue
    const meter = projected.meter ? catalog[projected.meter] : undefined
    usage.push({
      id: `projected-${getLineKey(projected)}`,
      type: 'usage',
      name: projected.name,
      meter: projected.meter,
      sku: projected.variant,
      quantity: 0,
      unit_price: 0,
      amount: 0,
      skus_in_use: projected.variant ? [projected.variant] : [],
      quota_used_up_at: null,
      projection: {
        method: meter?.billed_while_running ? 'running_rate' : 'daily_median',
        usage: fixedRange(projected.quantity * (meter?.display_divisor ?? 1)),
        cost: fixedRange(projected.pre_tax_amount),
        quota_used_up_at: null,
      },
      not_charged_reason: null,
      daily: [],
    })
  }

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
  const projectedUsage = usageTotal + attributes.projected_costs.projected_in_remaining_cycle

  const lineItems: UpcomingInvoiceLineItem[] = [...fixed, ...usage, ...credits]

  const dataThrough = getDataThrough(
    currentLines,
    attributes.billing_cycle_start,
    attributes.billing_cycle_end
  )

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
        usage: fixedRange(projectedUsage),
        total: fixedRange(fixedTotal + projectedUsage + creditsTotal),
      },
    },
  }
}
