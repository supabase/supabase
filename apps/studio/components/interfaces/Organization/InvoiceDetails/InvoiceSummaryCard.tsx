import dayjs from 'dayjs'
import { DownloadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Badge, Button, Card } from 'ui'

import {
  formatAmount,
  formatBillingPeriod,
  getUsagePeriodUrl,
  isInvoiceOpen,
} from './InvoiceDetails.utils'
import { InvoiceStatus } from '@/components/interfaces/Billing/Invoices.types'
import InvoiceStatusBadge from '@/components/interfaces/Billing/InvoiceStatusBadge'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { getInvoice } from '@/data/invoices/invoice-query'
import type { InvoiceDetails } from '@/data/usage-insights/usage-insights.types'

interface InvoiceSummaryCardProps {
  slug: string
  invoice: InvoiceDetails
}

const INVOICE_STATUSES: Record<InvoiceDetails['status'], InvoiceStatus> = {
  paid: InvoiceStatus.PAID,
  open: InvoiceStatus.OPEN,
  issued: InvoiceStatus.ISSUED,
  uncollectible: InvoiceStatus.UNCOLLECTIBLE,
  void: InvoiceStatus.VOID,
}

export const InvoiceSummaryCard = ({ slug, invoice }: InvoiceSummaryCardProps) => {
  const { totals } = invoice
  const period = { start: invoice.period_start, end: invoice.period_end }
  const isOpen = isInvoiceOpen(invoice)

  const metaParts = [
    `Billing period ${formatBillingPeriod(period)}`,
    `Issued ${dayjs.utc(invoice.issued_at).format('D MMM')}`,
    invoice.payment_method &&
      `${invoice.payment_method.brand} ending ${invoice.payment_method.last4}`,
  ].filter(Boolean)

  const handleOpenPdf = async () => {
    if (invoice.invoice_pdf) {
      window.open(invoice.invoice_pdf, '_blank')
      return
    }
    try {
      const data = await getInvoice({ invoiceId: invoice.id, slug })
      if (data?.invoice_pdf) window.open(data.invoice_pdf, '_blank')
      else toast.error('Invoice PDF is not available yet. Try again later.')
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown error'
      toast.error(`Failed to retrieve invoice PDF: ${message}`)
    }
  }

  return (
    <Card className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-sm text-foreground-light">
            <span>Invoice {invoice.number}</span>
            <InvoiceStatusBadge
              status={INVOICE_STATUSES[invoice.status]}
              paymentAttempted={invoice.payment_attempted}
              paymentProcessing={invoice.payment_is_processing}
            />
            {invoice.paid_at && (
              <span className="text-foreground-lighter">
                on {dayjs.utc(invoice.paid_at).format('D MMM YYYY')}
              </span>
            )}
          </div>
          <p
            className="flex flex-wrap items-baseline gap-2 text-3xl text-foreground"
            translate="no"
          >
            {formatAmount(totals.total)}
            {isOpen && <Badge variant="warning">Estimate</Badge>}
          </p>
          <p className="text-sm text-foreground-light">{metaParts.join(' · ')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon={<DownloadIcon />} onClick={handleOpenPdf}>
            PDF
          </Button>
          {/* TODO(usage-insights): no usage export endpoint exists yet, so the button only
              renders once the invoice API returns an export URL. */}
          {invoice.usage_export_url && (
            <Button asChild variant="default">
              <a href={invoice.usage_export_url} download>
                Usage export (CSV)
              </a>
            </Button>
          )}
          <Button asChild variant="default">
            <DynamicLink href={getUsagePeriodUrl(slug, period)}>Open period in Usage</DynamicLink>
          </Button>
        </div>
      </div>

      <CompositionBar fixed={totals.fixed} usage={totals.usage} credits={totals.credits} />
    </Card>
  )
}

const USAGE_COLOR = 'var(--chart-2)'

const CompositionBar = ({
  fixed,
  usage,
  credits,
}: {
  fixed: number
  usage: number
  credits: number
}) => {
  const total = Math.max(fixed + usage, 0.01)
  const fixedShare = (fixed / total) * 100
  const usageShare = (usage / total) * 100

  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={`Fixed charges ${formatAmount(fixed)}, usage charges ${formatAmount(usage)}`}
        className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-surface-300"
      >
        <div className="h-full bg-foreground-muted" style={{ width: `${fixedShare}%` }} />
        <div className="h-full" style={{ width: `${usageShare}%`, backgroundColor: USAGE_COLOR }} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="flex items-center gap-1.5 text-foreground-light">
          <span className="h-2 w-2 rounded-sm bg-foreground-muted" aria-hidden="true" />
          Fixed <span className="font-mono text-foreground">{formatAmount(fixed)}</span>
        </span>
        <span className="flex items-center gap-1.5 text-foreground-light">
          <span
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: USAGE_COLOR }}
            aria-hidden="true"
          />
          Usage, all projects{' '}
          <span className="font-mono text-foreground">{formatAmount(usage)}</span>
        </span>
        {credits !== 0 && (
          <span className="text-foreground-light">
            Credits <span className="font-mono text-foreground">{formatAmount(credits)}</span>
          </span>
        )}
      </div>
    </div>
  )
}
