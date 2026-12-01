import { Tooltip, TooltipContent, TooltipTrigger } from 'ui'

import type { InvoiceAmounts, InvoiceExtras } from './InvoicesSettings.utils'
import { formatCurrency } from '@/lib/helpers'

const formatCents = (cents: number) => formatCurrency(cents / 100)

const BreakdownLine = ({
  label,
  value,
  helper,
  emphasized = false,
}: {
  label: string
  value: string | null
  helper?: string
  emphasized?: boolean
}) => (
  <div className="flex flex-col gap-y-0.5">
    <div
      className={
        emphasized
          ? 'flex justify-between gap-x-6 font-medium text-foreground'
          : 'flex justify-between gap-x-6 text-foreground'
      }
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
    {helper && <p className="text-foreground-muted max-w-56">{helper}</p>}
  </div>
)

interface InvoiceAmountCellProps {
  amounts: InvoiceAmounts
  extras?: InvoiceExtras
}

export const InvoiceAmountCell = ({ amounts, extras = {} }: InvoiceAmountCellProps) => {
  const { subtotalCents, creditsAppliedCents, prepaidCreditsAppliedCents, totalCents } = amounts

  if (!amounts.hasAdjustments) {
    return <p className="tabular-nums text-right">{formatCents(totalCents)}</p>
  }

  const balanceRemaining = extras.prepaidBalanceRemainingCents
  const prepaidHelper =
    typeof balanceRemaining === 'number'
      ? `Drawn from your prepaid balance. ${formatCents(balanceRemaining)} remaining after this invoice.`
      : 'Drawn from your prepaid balance.'

  return (
    <div className="flex flex-col items-end">
      <span className="text-xs text-foreground-muted line-through tabular-nums">
        <span className="sr-only">Subtotal </span>
        {formatCents(subtotalCents)}
      </span>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            tabIndex={0}
            className="tabular-nums cursor-default border-b border-dotted border-foreground-muted rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground-lighter"
          >
            <span className="sr-only">Total </span>
            {formatCents(totalCents)}
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end" className="p-3 text-sm">
          <div className="flex flex-col gap-y-2 min-w-56">
            <BreakdownLine label="Subtotal" value={formatCents(subtotalCents)} />
            {creditsAppliedCents > 0 && (
              <BreakdownLine
                label="Credits applied"
                value={`−${formatCents(creditsAppliedCents)}`}
                helper={
                  extras.creditsReason
                    ? `${extras.creditsReason}. Reduces what you owe; not charged.`
                    : 'Reduces what you owe; not charged.'
                }
              />
            )}
            {prepaidCreditsAppliedCents > 0 && (
              <BreakdownLine
                label="Prepaid credits"
                value={`−${formatCents(prepaidCreditsAppliedCents)}`}
                helper={prepaidHelper}
              />
            )}
            <div role="separator" className="border-t border-default" />
            <BreakdownLine emphasized label="Invoice total" value={formatCents(totalCents)} />
          </div>
        </TooltipContent>
      </Tooltip>
    </div>
  )
}
