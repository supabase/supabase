import { formatAmount, getMeterForLine } from '../InvoiceDetails/InvoiceDetails.utils'
import { LineItemHeaderRow, LineItemRow } from '../InvoiceDetails/LineItemRow'
import { SectionCard } from '../InvoiceDetails/SectionCard'
import { formatApproxAmount, getWithinQuotaSummary, hasProjections } from './UpcomingInvoice.utils'
import { UpcomingLineItemRow } from './UpcomingLineItemRow'
import type {
  MeterCatalog,
  UpcomingInvoice,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'

interface UpcomingUsageSectionProps {
  slug: string
  invoice: UpcomingInvoice
  lineItems: UpcomingUsageLineItem[]
  withinQuotaLineItems: UpcomingUsageLineItem[]
  catalog: MeterCatalog | undefined
  colors: Map<string, string>
  hint: MockOrganizationHint
  /** Without permission to view usage, lines render without expand controls. */
  canViewUsage: boolean
}

export const UpcomingUsageSection = ({
  slug,
  invoice,
  lineItems,
  withinQuotaLineItems,
  catalog,
  colors,
  hint,
  canViewUsage,
}: UpcomingUsageSectionProps) => {
  const projected = invoice.totals.projected
  const subtotal = projected
    ? `${formatAmount(invoice.totals.usage)} → ${formatApproxAmount(projected.usage.point)}`
    : formatAmount(invoice.totals.usage)
  const description = hasProjections(invoice)
    ? 'All projects combined. Sorted by projected amount. Expand a line to see it over the full period.'
    : 'All projects combined. Sorted by amount so far. Expand a line to see it over the period.'

  return (
    <SectionCard title="Usage charges" description={description} subtotal={subtotal}>
      <LineItemHeaderRow variant="projected" />
      <ul className="divide-y">
        {lineItems.map((line) => (
          <li key={line.id}>
            <UpcomingLineItemRow
              slug={slug}
              line={line}
              meter={getMeterForLine(line, catalog)}
              invoice={invoice}
              hint={hint}
              color={colors.get(line.id)}
              canExpand={canViewUsage}
            />
          </li>
        ))}
        {withinQuotaLineItems.length > 0 && (
          <li>
            <LineItemRow
              variant="projected"
              name={
                <p className="text-sm text-foreground">
                  <span>
                    {projected
                      ? 'Projected to stay within included quota'
                      : 'Within included quota'}
                  </span>{' '}
                  <span className="text-foreground-lighter">
                    {`· ${withinQuotaLineItems.length} ${withinQuotaLineItems.length === 1 ? 'meter' : 'meters'}`}
                  </span>
                </p>
              }
              quantity={
                <p className="text-xs text-foreground-light">
                  {getWithinQuotaSummary(withinQuotaLineItems, catalog)}
                </p>
              }
              amount={formatAmount(0)}
              projected={
                projected && (
                  <p className="font-mono text-sm text-foreground-light">{formatApproxAmount(0)}</p>
                )
              }
            />
          </li>
        )}
      </ul>
    </SectionCard>
  )
}
