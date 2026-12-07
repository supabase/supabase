import type { components } from 'api-types'

import { toFixedLineItem, toUsageLineItem } from './invoice-line.adapter'
import type {
  CreditLineItem,
  InvoiceDetails,
  InvoiceDetailsStatus,
  InvoiceLineItem,
  MeterCatalog,
} from './usage-insights.types'

export type InvoiceResponse = components['schemas']['V2GetInvoiceResponse_Output']

const STATUSES: Record<string, InvoiceDetailsStatus> = {
  paid: 'paid',
  open: 'open',
  issued: 'issued',
  uncollectible: 'uncollectible',
  void: 'void',
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

const earliest = (dates: string[]) =>
  dates.reduce((a, b) => (Date.parse(b) < Date.parse(a) ? b : a))
const latest = (dates: string[]) => dates.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a))

/** Builds the invoice details page's model from `GET /v2/organizations/{slug}/invoices/{id}`. */
export function toInvoiceDetails(response: InvoiceResponse, catalog: MeterCatalog): InvoiceDetails {
  const { id, attributes } = response.data
  const lines = attributes.line_items

  const lineItems: InvoiceLineItem[] = lines.map((line) =>
    line.category === 'fixed' ? toFixedLineItem(line) : toUsageLineItem(line, catalog)
  )

  // The invoice has no period of its own: it spans the periods of its lines
  const starts = lines.map((line) => line.period.start)
  const ends = lines.map((line) => line.period.end)
  const periodStart = starts.length > 0 ? earliest(starts) : (attributes.invoice_date ?? '')
  const periodEnd = ends.length > 0 ? latest(ends) : (attributes.invoice_date ?? '')

  const credits = attributes.prepaid_credits_applied
  if (credits > 0) {
    const credit: CreditLineItem = {
      id: 'prepaid-credits',
      type: 'credit',
      name: 'Prepaid credits',
      description: 'Applied to this invoice',
      amount: -credits,
    }
    lineItems.push(credit)
  }

  const card = attributes.payment_details?.card

  return {
    id,
    number: attributes.number,
    status: STATUSES[attributes.status] ?? 'open',
    // TODO(usage-insights): the v2 invoice doesn't say whether a payment was attempted or is
    // processing, so the status badge can't tell a failed payment from an unpaid one.
    payment_attempted: false,
    payment_is_processing: false,
    period_start: periodStart,
    period_end: periodEnd,
    issued_at: attributes.invoice_date ?? periodEnd,
    // TODO(usage-insights): the v2 invoice has no payment date.
    paid_at: null,
    payment_method: card ? { brand: card.brand, last4: card.last4 } : null,
    // TODO(usage-insights): the v2 invoice doesn't name the plan it was billed on, and nothing
    // reads it on the invoice pages.
    plan: { id: 'pro', name: 'Pro' },
    invoice_pdf: attributes.invoice_pdf,
    totals: {
      fixed: sum(lines.filter((line) => line.category === 'fixed').map((line) => line.amount)),
      usage: sum(lines.filter((line) => line.category === 'usage').map((line) => line.amount)),
      credits: -credits,
      // TODO(usage-insights): the v2 invoice has no tax amount; this is what's added to the
      // subtotal to reach the total.
      tax: Math.max(0, attributes.total - attributes.subtotal),
      total: attributes.total,
    },
    // TODO(usage-insights): there's no usage export endpoint yet.
    usage_export_url: null,
    line_items: lineItems,
  }
}
