import { formatAmount, getMeterForLine } from '../InvoiceDetails/InvoiceDetails.utils'
import { LineItemHeaderRow } from '../InvoiceDetails/LineItemRow'
import { SectionCard } from '../InvoiceDetails/SectionCard'
import { formatApproxAmount, hasProjections } from './UpcomingInvoice.utils'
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
  /** Lines with a charge so far, or projected to have one. */
  lineItems: UpcomingUsageLineItem[]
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
      </ul>
    </SectionCard>
  )
}
