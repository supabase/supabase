import type { InvoicesData } from '@/data/invoices/invoices-query'

export type Invoice = NonNullable<InvoicesData>[number]

export type InvoicePaymentSource =
  | { kind: 'card'; brand: string; last4: string; expMonth: number; expYear: number }
  | { kind: 'other'; label: string; detail?: string }
  | { kind: 'prepaid' }

export type InvoicePaymentPart = {
  source: InvoicePaymentSource
  /** Amount this source covered. Only set when more than one source paid the invoice. */
  amountCents?: number
}

export type InvoiceAmounts = {
  subtotalCents: number
  taxCents: number
  prepaidCreditsAppliedCents: number
  totalCents: number
  hasAdjustments: boolean
}

/**
 * Prepaid credits reduce the invoice before tax (`total_cents`). Tax is derived as the difference
 * between `amount_due` and `total_cents`, because the invoice response has no tax field.
 */
export const getInvoiceAmounts = (invoice: Invoice): InvoiceAmounts => {
  const prepaidCreditsAppliedCents = invoice.prepaid_credits_applied_cents ?? 0
  const totalCents = invoice.amount_due

  const taxCents = Math.max(0, Math.round(totalCents - invoice.total_cents))
  // Prepaid-covered invoices can arrive with a zero or negative subtotal even though credits were
  // drawn, so keep the breakdown reconciled: subtotal - prepaid = pre-tax total.
  const subtotalCents = Math.max(invoice.subtotal, invoice.total_cents + prepaidCreditsAppliedCents)

  return {
    subtotalCents,
    taxCents,
    prepaidCreditsAppliedCents,
    totalCents,
    hasAdjustments: prepaidCreditsAppliedCents > 0,
  }
}

export const getInvoicePaymentParts = (invoice: Invoice): InvoicePaymentPart[] => {
  const { prepaidCreditsAppliedCents, totalCents } = getInvoiceAmounts(invoice)
  const details = invoice.payment_details

  const card: InvoicePaymentSource | undefined = details?.card
    ? {
        kind: 'card',
        brand: details.card.brand,
        last4: details.card.last4,
        expMonth: details.card.exp_month,
        expYear: details.card.exp_year,
      }
    : undefined
  const hasPrepaid = prepaidCreditsAppliedCents > 0

  if (card && hasPrepaid) {
    return [
      { source: card, amountCents: totalCents },
      { source: { kind: 'prepaid' }, amountCents: prepaidCreditsAppliedCents },
    ]
  }
  if (card) return [{ source: card }]
  if (hasPrepaid) {
    return [{ source: { kind: 'prepaid' } }]
  }
  return []
}

const BRAND_LABELS: Record<string, { short: string; full: string }> = {
  visa: { short: 'VISA', full: 'Visa' },
  mastercard: { short: 'MC', full: 'Mastercard' },
  amex: { short: 'AMEX', full: 'American Express' },
  discover: { short: 'DISC', full: 'Discover' },
  jcb: { short: 'JCB', full: 'JCB' },
  diners: { short: 'DINERS', full: 'Diners Club' },
  unionpay: { short: 'UP', full: 'UnionPay' },
}

export const getCardBrandLabels = (brand: string) => {
  const known = BRAND_LABELS[brand.toLowerCase().replace(/[\s_-]/g, '')]
  if (known) return known
  return { short: brand.toUpperCase(), full: brand }
}

export const formatCardExpiry = (month: number, year: number) =>
  `${String(month).padStart(2, '0')}/${String(year % 100).padStart(2, '0')}`
