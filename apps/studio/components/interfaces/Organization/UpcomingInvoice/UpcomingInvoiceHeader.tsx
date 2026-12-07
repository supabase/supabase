import { InfoIcon } from 'lucide-react'
import { useId } from 'react'
import { Badge, Button, Card, cn } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { formatAmount, formatBillingPeriod } from '../InvoiceDetails/InvoiceDetails.utils'
import { getCycleProgress } from '../UsageSummary/UsageSummary.utils'
import {
  formatApproxAmount,
  formatInvoiceDate,
  getProjectionBar,
  getProjectionBarAriaLabel,
  isFixedRange,
  NOT_ENOUGH_DATA,
} from './UpcomingInvoice.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { InlineLink } from '@/components/ui/InlineLink'
import type { UpcomingInvoice } from '@/data/usage-insights/usage-insights.types'
import { DOCS_URL } from '@/lib/constants'

// TODO(usage-insights): link the "How projections work" docs page once it exists.
const PROJECTIONS_DOCS_URL = `${DOCS_URL}/guides/platform/manage-your-usage`

/** Diagonal hatching for projected segments, drawn with the brand token. */
const HATCH_CLASSNAME = 'border border-dashed border-brand'
const HATCH_STYLE = {
  backgroundImage:
    'repeating-linear-gradient(135deg, hsl(var(--brand-default)) 0 2px, transparent 2px 6px)',
}

interface UpcomingInvoiceHeaderProps {
  slug: string
  invoice: UpcomingInvoice
}

export const UpcomingInvoiceHeader = ({ slug, invoice }: UpcomingInvoiceHeaderProps) => {
  const period = { start: invoice.period_start, end: invoice.period_end }
  const { day, days } = getCycleProgress(period, invoice.data_through)
  const invoiceDate = formatInvoiceDate(invoice.invoice_date)
  const projected = invoice.totals.projected
  const isPro = invoice.plan.id === 'pro'
  const noteTitleId = useId()
  const hasCappedOverage = invoice.line_items.some(
    (item) => item.type === 'usage' && item.not_charged_reason === 'spend_cap'
  )

  return (
    <Card className="flex flex-col gap-5 p-4 md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl text-foreground">Upcoming invoice</h1>
            <Badge>{`In progress · issued ${invoiceDate}`}</Badge>
            {isPro && <Badge>{invoice.spend_cap_enabled ? 'Spend cap on' : 'Spend cap off'}</Badge>}
          </div>
          <p className="text-sm text-foreground-light">
            {`Billing period ${formatBillingPeriod(period)} · day ${day} of ${days}`}
          </p>
        </div>

        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          <div className="flex flex-col gap-1">
            <dt className="text-sm text-foreground-light">So far</dt>
            <dd className="text-3xl text-foreground" translate="no">
              {formatAmount(invoice.totals.total)}
            </dd>
            <dd className="text-xs text-foreground-lighter">Actual usage + fixed charges</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="flex items-center gap-2 text-sm text-foreground-light">
              {`Projected for ${invoiceDate}`}
              <span className="rounded-sm border border-dashed border-strong px-1.5 text-xs text-foreground-light">
                Estimate
              </span>
            </dt>
            {projected ? (
              <>
                <dd className="text-3xl text-foreground-light" translate="no">
                  {formatApproxAmount(projected.total.point)}
                </dd>
                <dd className="text-xs text-foreground-lighter">
                  {isFixedRange(projected.total)
                    ? 'If nothing changes'
                    : `Likely between ${formatAmount(projected.total.low)} and ${formatAmount(projected.total.high)}`}
                </dd>
              </>
            ) : (
              <>
                <dd className="text-base text-foreground-light">{NOT_ENOUGH_DATA}</dd>
                <dd className="text-xs text-foreground-lighter">
                  {`Projections start after ${invoice.min_complete_days} complete days`}
                </dd>
              </>
            )}
          </div>
        </dl>
      </div>

      <ProjectionBar invoice={invoice} />

      {invoice.spend_cap_enabled && hasCappedOverage && (
        <Admonition
          type="warning"
          title="Usage over included quotas isn't charged while the spend cap is on"
          description="Going over can restrict your projects under the Fair Use Policy, so their API requests fail."
          actions={
            <Button asChild variant="default">
              <DynamicLink href={`/org/${slug}/billing?panel=costControl`}>
                Manage spend cap
              </DynamicLink>
            </Button>
          }
        />
      )}

      <div
        role="note"
        aria-labelledby={noteTitleId}
        className="flex gap-3 rounded-md border border-dashed px-4 py-3"
      >
        <InfoIcon size={16} className="mt-0.5 shrink-0 text-foreground-light" aria-hidden="true" />
        <div className="flex flex-col gap-1 text-sm">
          <p id={noteTitleId} className="text-foreground">
            Projections are estimates, not a quote
          </p>
          <p className="text-foreground-light">
            We project the rest of the period from your usage so far. Hourly charges assume nothing
            changes: same projects, instance sizes and add-ons. If your usage changes, your invoice
            will too. Only the amounts under “So far” are actual.
          </p>
          <InlineLink href={PROJECTIONS_DOCS_URL} className="w-fit">
            How projections work
          </InlineLink>
        </div>
      </div>
    </Card>
  )
}

const ProjectionBar = ({ invoice }: { invoice: UpcomingInvoice }) => {
  const bar = getProjectionBar(invoice)

  return (
    <div className="flex flex-col gap-2">
      <div
        role="img"
        aria-label={getProjectionBarAriaLabel(invoice)}
        className="relative flex h-2.5 w-full rounded-full bg-surface-300"
      >
        <div className="h-full rounded-l-full bg-brand" style={{ width: `${bar.soFar * 100}%` }} />
        {bar.projected !== null && (
          <div
            className={cn('h-full rounded-r-full', HATCH_CLASSNAME)}
            style={{ ...HATCH_STYLE, width: `${Math.max(0, bar.projected - bar.soFar) * 100}%` }}
          />
        )}
        {bar.range && (
          <div
            className="absolute -top-1 flex h-[18px] items-center border-x-2 border-foreground"
            style={{
              left: `${bar.range.low * 100}%`,
              width: `${(bar.range.high - bar.range.low) * 100}%`,
            }}
            aria-hidden="true"
          >
            <div className="h-0.5 w-full bg-foreground" />
          </div>
        )}
      </div>
      <ul
        className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground-light"
        aria-hidden="true"
      >
        <li className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-brand" />
          Actual, so far
        </li>
        {bar.projected !== null && (
          <>
            <li className="flex items-center gap-1.5">
              <span className={cn('h-2.5 w-2.5 rounded-sm', HATCH_CLASSNAME)} style={HATCH_STYLE} />
              Projected
            </li>
            {bar.range && (
              <li className="flex items-center gap-1.5">
                <span className="flex h-2.5 w-3 items-center border-x-2 border-foreground">
                  <span className="h-0.5 w-full bg-foreground" />
                </span>
                Likely range
              </li>
            )}
          </>
        )}
      </ul>
    </div>
  )
}
