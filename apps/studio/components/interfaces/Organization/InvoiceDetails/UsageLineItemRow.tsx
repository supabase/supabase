import { ChevronRightIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Badge, Button, cn } from 'ui'

import {
  formatAmount,
  formatMeterQuantityText,
  getCalculationLine,
  getIncludedLabel,
  getMeterPageUrl,
  getServiceLabel,
  isOverIncludedQuota,
  type BillingPeriod,
} from './InvoiceDetails.utils'
import { LineItemRow } from './LineItemRow'
import { UsageLineItemBreakdown } from './UsageLineItemBreakdown'
import { InlineLink } from '@/components/ui/InlineLink'
import type { MeterCatalogEntry, UsageLineItem } from '@/data/usage-insights/usage-insights.types'

interface UsageLineItemRowProps {
  slug: string
  line: UsageLineItem
  /** `undefined` when the line has no meter mapping or the catalog doesn't know the meter. */
  meter: MeterCatalogEntry | undefined
  period: BillingPeriod
  canExpand: boolean
}

export const UsageLineItemRow = ({
  slug,
  line,
  meter,
  period,
  canExpand,
}: UsageLineItemRowProps) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const panelId = useId()

  const isExpandable = canExpand && meter !== undefined
  const serviceLabel = getServiceLabel(line, meter)
  const quantityText = meter
    ? formatMeterQuantityText(line.quantity, meter, line.quantity_basis)
    : line.quantity.toLocaleString('en-US')
  const meterPageUrl =
    meter && line.meter ? getMeterPageUrl(slug, { meter: line.meter, sku: line.sku, period }) : null

  return (
    <div>
      <LineItemRow
        leading={
          isExpandable && (
            <Button
              variant="default"
              size="tiny"
              className="h-6 w-6 p-0"
              aria-expanded={isExpanded}
              aria-controls={panelId}
              aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${line.name}`}
              onClick={() => setIsExpanded((value) => !value)}
              icon={
                <ChevronRightIcon
                  className={cn('transition-transform', isExpanded && 'rotate-90')}
                  aria-hidden="true"
                />
              }
            />
          )
        }
        name={
          <>
            <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
              {line.name}
              {isOverIncludedQuota(line) && (
                <Badge variant="destructive">Over included quota</Badge>
              )}
            </div>
            {serviceLabel && <p className="text-sm text-foreground-light">{serviceLabel}</p>}
          </>
        }
        quantity={
          <>
            <p className="font-mono text-sm text-foreground">{quantityText}</p>
            <p className="text-xs text-foreground-light">{getIncludedLabel(line, meter)}</p>
          </>
        }
        amount={formatAmount(line.amount)}
        links={
          <>
            {meter && (
              <InlineLink href={meter.docs_url} className="text-foreground-light">
                Docs
              </InlineLink>
            )}
            {meterPageUrl && <InlineLink href={meterPageUrl}>Meter</InlineLink>}
          </>
        }
      />

      {isExpandable && isExpanded && (
        <div id={panelId} className="flex flex-col gap-4 px-4 pb-6 md:pl-16 md:pr-6">
          <code className="w-fit max-w-full overflow-x-auto whitespace-nowrap rounded-md border bg-surface-100 px-3 py-1.5 font-mono text-xs text-foreground-light">
            {getCalculationLine(line, meter)}
          </code>
          <UsageLineItemBreakdown slug={slug} line={line} meter={meter} period={period} />
        </div>
      )}
    </div>
  )
}
