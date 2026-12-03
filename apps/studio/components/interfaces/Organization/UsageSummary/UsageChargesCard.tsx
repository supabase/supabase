import { useId } from 'react'
import { Button, Card, CardContent } from 'ui'

import { formatCost, getCycleElapsed, getCycleProgress, getPlanFeeNote } from './UsageSummary.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import type { UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface UsageChargesCardProps {
  slug: string
  summary: UsageSummary
  /** The line items draw quota bars, which carry the cycle's progress as a tick. */
  hasQuotaBars: boolean
  canShowUpcomingInvoice: boolean
  canShowInvoices: boolean
}

/** Paid plans: the estimated charges so far and how far into the billing cycle the data is. */
export const UsageChargesCard = ({
  slug,
  summary,
  hasQuotaBars,
  canShowUpcomingInvoice,
  canShowInvoices,
}: UsageChargesCardProps) => {
  const headingId = useId()
  const { cycle } = summary
  const { day, days } = getCycleProgress(cycle, summary.data_through)
  const elapsed = cycle.is_current ? getCycleElapsed(cycle, summary.data_through) : 1
  // Only the current cycle has an upcoming invoice
  const hasUpcomingInvoiceLink = canShowUpcomingInvoice && cycle.is_current

  return (
    <section aria-labelledby={headingId} className="w-full shrink-0 lg:w-[26rem]">
      <Card>
        <CardContent className="flex flex-col gap-3 p-4">
          <div className="flex items-baseline justify-between gap-4 text-sm text-foreground-light">
            <h2 id={headingId}>Estimated usage charges</h2>
            <p>{cycle.is_current ? `Day ${day} of ${days}` : `${days} days`}</p>
          </div>

          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-3xl text-foreground">
              {formatCost(summary.totals?.total ?? 0)}
            </span>
            <span className="text-sm text-foreground-light">{getPlanFeeNote(summary.plan)}</span>
          </p>

          {/* Decorative: "Day 16 of 30" says the same */}
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-300" aria-hidden="true">
            <div
              className="h-full rounded-full bg-foreground"
              style={{ width: `${elapsed * 100}%` }}
            />
          </div>

          {cycle.is_current && hasQuotaBars && (
            <p className="text-xs text-foreground-light">
              The tick on each quota bar below marks how far into the cycle you are.
            </p>
          )}

          {(hasUpcomingInvoiceLink || canShowInvoices) && (
            <div className="flex flex-wrap gap-2 pt-1">
              {hasUpcomingInvoiceLink && (
                <Button asChild variant="default" size="tiny">
                  <DynamicLink href={`/org/${slug}/upcoming-invoice`}>
                    See upcoming invoice
                  </DynamicLink>
                </Button>
              )}
              {canShowInvoices && (
                <Button asChild variant="default" size="tiny">
                  <DynamicLink href={`/org/${slug}/billing#invoices`}>
                    See past invoices
                  </DynamicLink>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
