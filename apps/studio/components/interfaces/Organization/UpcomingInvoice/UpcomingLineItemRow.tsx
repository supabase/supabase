import { useId, useState } from 'react'
import { Badge } from 'ui'

import { ExpandButton } from '../InvoiceDetails/ExpandButton'
import {
  formatAmount,
  formatMeterQuantityText,
  getMeterPageUrl,
} from '../InvoiceDetails/InvoiceDetails.utils'
import { DocsIconLink, MeterIconLink } from '../InvoiceDetails/LineItemLinks'
import { LineItemRow } from '../InvoiceDetails/LineItemRow'
import {
  canShowQuotaBadges,
  formatApproxAmount,
  getBasisText,
  getCalculationRows,
  getLineContext,
  getProjectedNote,
  getQuotaBadge,
} from './UpcomingInvoice.utils'
import { UpcomingLineBreakdown } from './UpcomingLineBreakdown'
import type {
  MeterCatalogEntry,
  UpcomingInvoice,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'

interface UpcomingLineItemRowProps {
  slug: string
  line: UpcomingUsageLineItem
  /** `undefined` when the line has no meter mapping: a plain row, without expand or Meter link. */
  meter: MeterCatalogEntry | undefined
  invoice: UpcomingInvoice
  hint: MockOrganizationHint
  /** The line's chart series color. */
  color: string | undefined
  canExpand: boolean
}

export const UpcomingLineItemRow = ({
  slug,
  line,
  meter,
  invoice,
  hint,
  color,
  canExpand,
}: UpcomingLineItemRowProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const panelId = useId()

  const isExpandable = canExpand && meter !== undefined
  const badge = canShowQuotaBadges(invoice) ? getQuotaBadge(line) : null
  const { projection } = line
  const formatUsage = (value: number) =>
    meter
      ? formatMeterQuantityText(value, meter, line.quantity_basis)
      : value.toLocaleString('en-US')
  const meterPageUrl =
    meter && line.meter
      ? getMeterPageUrl(slug, {
          meter: line.meter,
          sku: line.sku,
          period: { start: invoice.period_start, end: invoice.data_through },
        })
      : null

  return (
    <div>
      <LineItemRow
        variant="projected"
        leading={
          isExpandable && (
            <ExpandButton
              isExpanded={isExpanded}
              controls={panelId}
              label={line.name}
              onToggle={() => setIsExpanded((value) => !value)}
            />
          )
        }
        name={
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
              {color && (
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
              )}
              {line.name}
              {badge === 'over' && <Badge variant="destructive">Over included quota</Badge>}
              {badge === 'projected_over' && (
                <Badge variant="warning" className="border-dashed">
                  Projected to go over
                </Badge>
              )}
            </div>
            <p className="text-xs text-foreground-light">{getLineContext(line, meter)}</p>
          </>
        }
        quantity={
          <>
            <p className="font-mono text-sm text-foreground">{formatUsage(line.quantity)}</p>
            {projection && (
              <p className="font-mono text-xs text-foreground-lighter">
                {`→ ≈ ${formatUsage(projection.usage.point)}`}
              </p>
            )}
          </>
        }
        amount={formatAmount(line.amount)}
        projected={
          <>
            {projection && (
              <p className="font-mono text-sm text-foreground-light">
                {formatApproxAmount(projection.cost.point)}
              </p>
            )}
            <p className="text-xs text-foreground-lighter">{getProjectedNote(line)}</p>
          </>
        }
        links={
          <>
            {meter && <DocsIconLink href={meter.docs_url} label={line.name} />}
            {meterPageUrl && <MeterIconLink href={meterPageUrl} label={line.name} />}
          </>
        }
      />

      {isExpandable && isExpanded && (
        <div id={panelId} className="flex flex-col gap-4 px-4 pb-6 md:pl-16 md:pr-6">
          <CalculationBox line={line} meter={meter} />
          <UpcomingLineBreakdown
            slug={slug}
            line={line}
            meter={meter}
            invoice={invoice}
            hint={hint}
            color={color ?? 'var(--chart-muted)'}
          />
        </div>
      )}
    </div>
  )
}

const CalculationBox = ({
  line,
  meter,
}: {
  line: UpcomingUsageLineItem
  meter: MeterCatalogEntry
}) => {
  const basis = getBasisText(line, meter)
  return (
    <div className="flex w-fit max-w-full flex-col gap-1.5 overflow-x-auto rounded-md border bg-surface-100 px-3 py-2">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
        {getCalculationRows(line, meter).map((row) => (
          <div key={row.label} className="contents">
            <dt className="text-foreground-lighter">{row.label}</dt>
            <dd className="whitespace-nowrap text-foreground-light">{row.expression}</dd>
          </div>
        ))}
      </dl>
      {basis && <p className="text-xs text-foreground-light">{basis}</p>}
    </div>
  )
}
