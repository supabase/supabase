import { CreditCardIcon, LandmarkIcon, WalletIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import {
  formatCardExpiry,
  getCardBrandLabels,
  type InvoicePaymentPart,
  type InvoicePaymentSource,
} from './InvoicesSettings.utils'
import { BASE_PATH } from '@/lib/constants'
import { formatCurrency } from '@/lib/helpers'

const formatCents = (cents: number) => formatCurrency(cents / 100)

const CARD_BRAND_IMAGES: Record<string, string> = {
  visa: 'visa',
  mastercard: 'mastercard',
  amex: 'amex',
  discover: 'discover',
  jcb: 'jcb',
  diners: 'diners-club',
}

const IconTile = ({ children }: { children: ReactNode }) => (
  <span
    aria-hidden="true"
    className="flex h-6 w-8 shrink-0 items-center justify-center rounded border border-default bg-surface-200 text-foreground-light"
  >
    {children}
  </span>
)

const CardBrandTile = ({ brand }: { brand: string }) => {
  const image = CARD_BRAND_IMAGES[brand.toLowerCase().replace(/[\s_-]/g, '')]
  if (!image) {
    return (
      <IconTile>
        <CreditCardIcon size={16} strokeWidth={1.5} />
      </IconTile>
    )
  }
  return (
    <img
      alt=""
      aria-hidden="true"
      src={`${BASE_PATH}/img/payment-methods/${image}.png`}
      className="h-6 w-8 shrink-0 rounded object-contain"
    />
  )
}

const getScreenReaderText = (source: InvoicePaymentSource) => {
  switch (source.kind) {
    case 'card':
      return `Paid with ${getCardBrandLabels(source.brand).full} ending in ${source.last4}`
    case 'other':
      return `Paid with ${source.label}${source.detail ? `, ${source.detail}` : ''}`
    case 'prepaid':
      return 'Paid with prepaid credits'
  }
}

const PaymentSource = ({ part }: { part: InvoicePaymentPart }) => {
  const { source, amountCents } = part
  const amount = typeof amountCents === 'number' ? formatCents(amountCents) : undefined

  return (
    <span className="flex items-center gap-x-3" translate="no">
      <span className="sr-only">{getScreenReaderText(source)}</span>
      {source.kind === 'card' && (
        <>
          <CardBrandTile brand={source.brand} />
          <span aria-hidden="true" className="flex flex-col">
            <span className="text-foreground tabular-nums">
              <span className="mr-1.5 text-foreground-muted">••••</span>
              {source.last4}
            </span>
            <span className="text-xs text-foreground-muted tabular-nums">
              {amount
                ? `${amount} charged`
                : `Expires ${formatCardExpiry(source.expMonth, source.expYear)}`}
            </span>
          </span>
        </>
      )}
      {source.kind === 'other' && (
        <>
          <IconTile>
            <LandmarkIcon size={16} strokeWidth={1.5} />
          </IconTile>
          <span aria-hidden="true" className="flex flex-col">
            <span className="text-foreground">{source.label}</span>
            {(source.detail || amount) && (
              <span className="text-xs text-foreground-muted tabular-nums">
                {amount ? `${amount} charged` : source.detail}
              </span>
            )}
          </span>
        </>
      )}
      {source.kind === 'prepaid' && (
        <>
          <IconTile>
            <WalletIcon size={16} strokeWidth={1.5} />
          </IconTile>
          <span aria-hidden="true" className="flex flex-col">
            <span className="text-foreground">Prepaid credits</span>
            {(amount || typeof source.balanceRemainingCents === 'number') && (
              <span className="text-xs text-foreground-muted tabular-nums">
                {amount
                  ? `${amount} applied`
                  : `${formatCents(source.balanceRemainingCents ?? 0)} balance remaining`}
              </span>
            )}
          </span>
        </>
      )}
    </span>
  )
}

export const InvoicePaymentMethod = ({ parts }: { parts: InvoicePaymentPart[] }) => {
  if (parts.length === 0) {
    return (
      <span className="text-foreground-muted">
        <span aria-hidden="true">–</span>
        <span className="sr-only">No payment method</span>
      </span>
    )
  }

  return (
    <div className="flex flex-col gap-y-2 text-sm">
      {parts.map((part) => (
        <PaymentSource key={part.source.kind} part={part} />
      ))}
    </div>
  )
}
