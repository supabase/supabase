import type { InvoicesData } from '@/data/invoices/invoices-query'

export type Invoice = NonNullable<InvoicesData>[number]

export type InvoicePaymentSource =
  | { kind: 'card'; brand: string; last4: string; expMonth: number; expYear: number }
  | { kind: 'other'; label: string; detail?: string }
  | { kind: 'prepaid'; balanceRemainingCents?: number }

export type InvoicePaymentPart = {
  source: InvoicePaymentSource
  /** Amount this source covered. Only set when more than one source paid the invoice. */
  amountCents?: number
}

export type InvoiceAmounts = {
  subtotalCents: number
  creditsAppliedCents: number
  prepaidCreditsAppliedCents: number
  totalCents: number
  hasAdjustments: boolean
}

/**
 * Backend gap: `credits_applied` reason and `prepaid_balance_remaining` are not on the invoice
 * response yet, so they are optional extras that callers can supply once exposed.
 */
export type InvoiceExtras = {
  creditsReason?: string
  prepaidBalanceRemainingCents?: number
}

export const getInvoiceAmounts = (invoice: Invoice): InvoiceAmounts => {
  const creditsAppliedCents = invoice.credit_notes_applied_cents ?? 0
  const prepaidCreditsAppliedCents = invoice.prepaid_credits_applied_cents ?? 0

  return {
    subtotalCents: invoice.subtotal,
    creditsAppliedCents,
    prepaidCreditsAppliedCents,
    totalCents: invoice.total_cents,
    hasAdjustments: creditsAppliedCents > 0 || prepaidCreditsAppliedCents > 0,
  }
}

export const getInvoicePaymentParts = (
  invoice: Invoice,
  extras: InvoiceExtras = {}
): InvoicePaymentPart[] => {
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
      {
        source: { kind: 'prepaid', balanceRemainingCents: extras.prepaidBalanceRemainingCents },
        amountCents: prepaidCreditsAppliedCents,
      },
    ]
  }
  if (card) return [{ source: card }]
  if (hasPrepaid) {
    return [
      { source: { kind: 'prepaid', balanceRemainingCents: extras.prepaidBalanceRemainingCents } },
    ]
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
