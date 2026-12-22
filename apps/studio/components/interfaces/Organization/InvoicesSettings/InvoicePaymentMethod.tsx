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
    className="flex w-[21px] shrink-0 items-center justify-center text-foreground-light"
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
      className="w-[21px] shrink-0 rounded-sm object-contain"
    />
  )
}

const getScreenReaderText = (source: InvoicePaymentSource, amount?: string | null) => {
  switch (source.kind) {
    case 'card': {
      const text = `Paid with ${getCardBrandLabels(source.brand).full} ending in ${source.last4}`
      return amount ? `${text}, ${amount} charged` : text
    }
    case 'other': {
      const text = `Paid with ${source.label}${source.detail ? `, ${source.detail}` : ''}`
      return amount ? `${text}, ${amount} charged` : text
    }
    case 'prepaid':
      return amount ? `Paid with prepaid credits, ${amount} applied` : 'Paid with prepaid credits'
  }
}

const PaymentSource = ({ part }: { part: InvoicePaymentPart }) => {
  const { source, amountCents } = part
  const amount = typeof amountCents === 'number' ? formatCents(amountCents) : undefined

  return (
    <span className="flex items-center gap-x-3" translate="no">
      <span className="sr-only">{getScreenReaderText(source, amount)}</span>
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
            {amount && (
              <span className="text-xs text-foreground-muted tabular-nums">{amount} applied</span>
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
