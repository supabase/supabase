import { Badge } from 'ui'

import { formatAmount } from './InvoiceDetails.utils'
import { DocsIconLink } from './LineItemLinks'
import { LineItemHeaderRow, LineItemRow } from './LineItemRow'
import { SectionCard } from './SectionCard'
import { InlineLink } from '@/components/ui/InlineLink'
import type { FixedLineItem } from '@/data/usage-insights/usage-insights.types'

interface FixedChargesSectionProps {
  lineItems: FixedLineItem[]
  subtotal: number
  /**
   * Upcoming invoices: adds the Projected column. Fixed charges aren't projected, they stay the
   * same.
   */
  hasProjectedColumn?: boolean
}

const FIXED_KIND_LABELS: Record<FixedLineItem['fixed_kind'], string> = {
  plan: 'Fixed',
  org_addon: 'Fixed · org add-on',
}

export const FixedChargesSection = ({
  lineItems,
  subtotal,
  hasProjectedColumn = false,
}: FixedChargesSectionProps) => (
  <SectionCard title="Fixed charges" subtotal={formatAmount(subtotal)}>
    {hasProjectedColumn && <LineItemHeaderRow variant="projected" />}
    <ul className="divide-y">
      {lineItems.map((item) => (
        <li key={item.id}>
          <LineItemRow
            variant={hasProjectedColumn ? 'projected' : 'default'}
            name={
              <>
                <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
                  {item.name}
                  <Badge>{FIXED_KIND_LABELS[item.fixed_kind]}</Badge>
                </div>
                <p className="text-sm text-foreground-light">{item.description}</p>
              </>
            }
            quantity={
              <p className="font-mono text-xs text-foreground-light">
                {item.quantity} × {formatAmount(item.unit_price)}
              </p>
            }
            amount={formatAmount(item.amount)}
            projected={
              <p className="font-mono text-xs text-foreground-lighter">same, not projected</p>
            }
            links={
              hasProjectedColumn ? (
                <DocsIconLink href={item.docs_url} label={item.name} />
              ) : (
                <InlineLink href={item.docs_url} className="text-foreground-light">
                  Docs
                </InlineLink>
              )
            }
          />
        </li>
      ))}
    </ul>
  </SectionCard>
)
