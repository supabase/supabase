import { Card } from 'ui'

import { formatAmount, isInvoiceUnpaid } from './InvoiceDetails.utils'
import type { CreditLineItem, InvoiceDetails } from '@/data/usage-insights/usage-insights.types'

interface InvoiceTotalsCardProps {
  invoice: InvoiceDetails
  credits: CreditLineItem[]
}

const TotalsRow = ({ label, amount }: { label: string; amount: string }) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm md:px-6">
    <dt className="text-foreground-light">{label}</dt>
    <dd className="font-mono text-foreground-light">{amount}</dd>
  </div>
)

export const InvoiceTotalsCard = ({ invoice, credits }: InvoiceTotalsCardProps) => {
  const { totals } = invoice
  const totalLabel = isInvoiceUnpaid(invoice) ? 'Amount due' : 'Total paid'

  return (
    <Card>
      <dl className="divide-y">
        <TotalsRow label="Fixed charges" amount={formatAmount(totals.fixed)} />
        <TotalsRow label="Usage charges" amount={formatAmount(totals.usage)} />
        {/* Credits stay at organization level and are never allocated to projects */}
        {credits.map((credit) => (
          <TotalsRow
            key={credit.id}
            label={`${credit.name} · ${credit.description}`}
            amount={formatAmount(credit.amount)}
          />
        ))}
        <TotalsRow label="Tax" amount={formatAmount(totals.tax)} />
        <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-6">
          <dt className="text-foreground">{totalLabel}</dt>
          <dd className="font-mono text-foreground">{formatAmount(totals.total)}</dd>
        </div>
      </dl>
    </Card>
  )
}
