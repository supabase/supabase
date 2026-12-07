import type { ReactNode } from 'react'
import { Card, cn, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'

import { formatAmount } from '../InvoiceDetails/InvoiceDetails.utils'
import {
  formatAmountRange,
  formatApproxAmount,
  isFixedRange,
  NOT_ENOUGH_DATA,
} from './UpcomingInvoice.utils'
import type { CreditLineItem, UpcomingInvoice } from '@/data/usage-insights/usage-insights.types'

interface UpcomingTotalsCardProps {
  invoice: UpcomingInvoice
  credits: CreditLineItem[]
}

const TotalsRow = ({
  label,
  soFar,
  projected,
  isTotal = false,
}: {
  label: string
  soFar: ReactNode
  projected: ReactNode
  isTotal?: boolean
}) => (
  <TableRow className="hover:bg-transparent">
    <TableCell className={cn('text-sm', isTotal ? 'text-foreground' : 'text-foreground-light')}>
      {label}
    </TableCell>
    <TableCell
      className={cn(
        'text-right font-mono text-sm',
        isTotal ? 'text-foreground' : 'text-foreground-light'
      )}
    >
      {soFar}
    </TableCell>
    <TableCell
      className={cn(
        'text-right font-mono text-sm',
        isTotal ? 'text-foreground' : 'text-foreground-light'
      )}
    >
      {projected}
    </TableCell>
  </TableRow>
)

export const UpcomingTotalsCard = ({ invoice, credits }: UpcomingTotalsCardProps) => {
  const { totals } = invoice
  const projected = totals.projected

  return (
    <Card className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <span className="sr-only">Charge</span>
            </TableHead>
            <TableHead className="text-right">So far</TableHead>
            <TableHead className="text-right">Projected</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TotalsRow
            label="Fixed charges"
            soFar={formatAmount(totals.fixed)}
            projected={formatAmount(totals.fixed)}
          />
          <TotalsRow
            label="Usage charges"
            soFar={formatAmount(totals.usage)}
            projected={projected ? formatApproxAmount(projected.usage.point) : NOT_ENOUGH_DATA}
          />
          {/* Credits stay at organization level and are never allocated to projects */}
          {credits.map((credit) => (
            <TotalsRow
              key={credit.id}
              label={`${credit.name} · ${credit.description}`}
              soFar={formatAmount(credit.amount)}
              projected={formatAmount(credit.amount)}
            />
          ))}
          <TotalsRow label="Tax" soFar="on invoice" projected="on invoice" />
          <TotalsRow
            label="Total"
            isTotal
            soFar={formatAmount(totals.total)}
            projected={
              projected ? (
                <>
                  {formatApproxAmount(projected.total.point)}
                  {!isFixedRange(projected.total) && (
                    <>
                      <br />
                      <span className="text-foreground-light">{`(${formatAmountRange(projected.total)})`}</span>
                    </>
                  )}
                </>
              ) : (
                NOT_ENOUGH_DATA
              )
            }
          />
        </TableBody>
      </Table>
    </Card>
  )
}
