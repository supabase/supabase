import type { components } from 'api-types'

import { getSkuLabel, hasVariants } from './meter-catalog.utils'
import type {
  FixedLineItem,
  MeterCatalog,
  MeterCatalogEntry,
  UsageLineItem,
} from './usage-insights.types'
import { DOCS_URL } from '@/lib/constants'

/** A line of an invoice, as the v2 invoice and upcoming invoice endpoints serve it. */
export type InvoiceApiLine = NonNullable<
  components['schemas']['V2GetInvoiceResponse_Output']['data']['attributes']['line_items'][number]
>

const FIXED_DOCS_URL = `${DOCS_URL}/guides/platform/billing-on-supabase`

/** Invoices bill in the catalog price unit, view models in the meter's base unit. */
const getBaseUnitsPerPriceUnit = (meter: MeterCatalogEntry | undefined) =>
  meter?.display_divisor ?? 1

/**
 * `divide_by_*` conversions turn the cycle's unit-hours into an average level, so the invoice
 * quantity is an average. Everything else is a plain total.
 */
function getQuantityBasis(meter: MeterCatalogEntry | undefined): 'total' | 'average' {
  const conversion = meter?.price_unit?.conversion
  return conversion === 'divide_by_cycle_hours' || conversion === 'divide_by_744'
    ? 'average'
    : 'total'
}

function getPricing(line: InvoiceApiLine, baseUnitsPerPriceUnit: number) {
  const { pricing, quantity, amount_before_adjustments: amount } = line
  const effectivePrice = quantity > 0 ? amount / quantity : 0

  if (pricing?.model === 'unit') return { unit_price: pricing.unit_price }
  if (pricing?.model === 'package') {
    return {
      unit_price: pricing.package_price,
      price_unit_quantity: pricing.package_size * baseUnitsPerPriceUnit,
    }
  }
  if (pricing?.model === 'tiered') {
    return { unit_price: effectivePrice, pricing_note: 'Tiered pricing, average rate' }
  }
  return { unit_price: effectivePrice }
}

export function toUsageLineItem(line: InvoiceApiLine, catalog: MeterCatalog): UsageLineItem {
  const meter = line.meter ? catalog[line.meter] : undefined
  const factor = getBaseUnitsPerPriceUnit(meter)
  const name = meter && line.variant && hasVariants(meter) ? variantName(line, meter) : line.name

  return {
    id: line.id,
    type: 'usage',
    name,
    meter: line.meter,
    sku: line.variant,
    quantity: line.quantity * factor,
    included_quantity:
      line.included_quantity === null ? undefined : line.included_quantity * factor,
    quantity_basis: getQuantityBasis(meter),
    amount: line.amount,
    ...getPricing(line, factor),
  }
}

const variantName = (line: InvoiceApiLine, meter: MeterCatalogEntry) =>
  `${line.name} · ${getSkuLabel(meter, line.variant ?? '')}`

const FIXED_PLAN_PATTERN = /\bplan\b|subscription/i

export function toFixedLineItem(line: InvoiceApiLine): FixedLineItem {
  const unitPrice = line.pricing?.model === 'unit' ? line.pricing.unit_price : undefined
  return {
    id: line.id,
    type: 'fixed',
    name: line.name,
    description: line.description,
    fixed_kind: FIXED_PLAN_PATTERN.test(`${line.name} ${line.description}`) ? 'plan' : 'org_addon',
    quantity: line.quantity,
    unit_price:
      unitPrice ?? (line.quantity > 0 ? line.amount_before_adjustments / line.quantity : 0),
    amount: line.amount,
    docs_url: FIXED_DOCS_URL,
  }
}
