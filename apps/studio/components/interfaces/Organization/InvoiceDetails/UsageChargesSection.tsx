import { ChevronRightIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Button, cn } from 'ui'

import {
  formatAmount,
  formatMeterQuantityText,
  getMeterForLine,
  isInvoiceOpen,
  type BillingPeriod,
} from './InvoiceDetails.utils'
import { LineItemHeaderRow, LineItemRow } from './LineItemRow'
import { SectionCard } from './SectionCard'
import { UsageLineItemRow } from './UsageLineItemRow'
import type {
  InvoiceDetails,
  MeterCatalog,
  UsageLineItem,
} from '@/data/usage-insights/usage-insights.types'

interface UsageChargesSectionProps {
  slug: string
  invoice: InvoiceDetails
  lineItems: UsageLineItem[]
  withinQuotaLineItems: UsageLineItem[]
  catalog: MeterCatalog | undefined
  /** Without permission to view usage, lines render without expand controls. */
  canViewUsage: boolean
}

export const UsageChargesSection = ({
  slug,
  invoice,
  lineItems,
  withinQuotaLineItems,
  catalog,
  canViewUsage,
}: UsageChargesSectionProps) => {
  const period: BillingPeriod = { start: invoice.period_start, end: invoice.period_end }
  const description = isInvoiceOpen(invoice)
    ? 'All projects in the organization combined. Amounts are estimates until the invoice is finalized.'
    : 'All projects in the organization combined. Expand a line to see it over time and by project.'

  return (
    <SectionCard
      title="Usage charges"
      description={description}
      subtotal={formatAmount(invoice.totals.usage)}
    >
      <LineItemHeaderRow />
      <ul className="divide-y">
        {lineItems.map((line) => (
          <li key={line.id}>
            <UsageLineItemRow
              slug={slug}
              line={line}
              meter={getMeterForLine(line, catalog)}
              period={period}
              canExpand={canViewUsage}
            />
          </li>
        ))}
        {withinQuotaLineItems.length > 0 && (
          <li>
            <WithinQuotaRow lineItems={withinQuotaLineItems} catalog={catalog} />
          </li>
        )}
      </ul>
    </SectionCard>
  )
}

const WithinQuotaRow = ({
  lineItems,
  catalog,
}: {
  lineItems: UsageLineItem[]
  catalog: MeterCatalog | undefined
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const panelId = useId()
  const label = 'Within included quota'

  return (
    <div>
      <LineItemRow
        leading={
          <Button
            variant="default"
            size="tiny"
            className="h-6 w-6 p-0"
            aria-expanded={isExpanded}
            aria-controls={panelId}
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${label}`}
            onClick={() => setIsExpanded((value) => !value)}
            icon={
              <ChevronRightIcon
                className={cn('transition-transform', isExpanded && 'rotate-90')}
                aria-hidden="true"
              />
            }
          />
        }
        name={
          <p className="text-sm text-foreground">
            {label}{' '}
            <span className="text-foreground-lighter">
              {`· ${lineItems.length} ${lineItems.length === 1 ? 'meter' : 'meters'}`}
            </span>
          </p>
        }
        quantity={
          <p className="text-xs text-foreground-light">
            {lineItems.map((line) => line.name).join(', ')}
          </p>
        }
        amount={formatAmount(0)}
      />
      {isExpanded && (
        <ul id={panelId} className="border-t bg-surface-75 px-4 py-2 md:px-6">
          {lineItems.map((line) => {
            const meter = getMeterForLine(line, catalog)
            const used = meter
              ? formatMeterQuantityText(line.quantity, meter)
              : line.quantity.toLocaleString('en-US')
            const included =
              meter && line.included_quantity !== undefined
                ? formatMeterQuantityText(line.included_quantity, meter)
                : undefined
            const usedLabel = included ? `${used} / ${included} included` : used

            return (
              <li
                key={line.id}
                className="flex items-center justify-between gap-4 py-1.5 pl-10 text-sm"
              >
                <span className="text-foreground-light">{line.name}</span>
                <span className="font-mono text-xs text-foreground-light">{usedLabel}</span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
