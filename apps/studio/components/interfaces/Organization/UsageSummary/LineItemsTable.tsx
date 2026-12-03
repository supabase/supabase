import { useId } from 'react'
import { Checkbox, Label, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'ui'

import { LineItemRow } from './LineItemRow'
import {
  formatCost,
  getLineKey,
  getLineMeterUrl,
  getServiceGroups,
  isLineOverOrCharged,
} from './UsageSummary.utils'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface LineItemsTableProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  projectRefs: string[]
  /** Enterprise and Platform show quotas as text, without bars. */
  isQuotaText: boolean
  isFocused: boolean
  onChangeFocus: (isFocused: boolean) => void
  /** How far into the current cycle the data is (0–1). Omitted for past cycles. */
  cycleElapsed?: number
}

const getTotalNote = (plan: UsageSummary['plan']) =>
  plan.fee_label
    ? `Excludes the ${plan.fee_label} ${plan.name} plan fee and taxes`
    : `Excludes the ${plan.name} plan fee and taxes`

export const LineItemsTable = ({
  slug,
  summary,
  catalog,
  projectRefs,
  isQuotaText,
  isFocused,
  onChangeFocus,
  cycleElapsed,
}: LineItemsTableProps) => {
  const headingId = useId()
  const focusId = useId()
  const groups = getServiceGroups(summary.lines, summary.credits, catalog)
    .map((group) => ({
      ...group,
      lines: isFocused ? group.lines.filter(isLineOverOrCharged) : group.lines,
    }))
    .filter((group) => group.lines.length > 0 || group.credits.length > 0)
  const hasProjectFilter = projectRefs.length > 0

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-md border bg-surface-100"
    >
      <div className="flex flex-col gap-2 border-b p-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base text-foreground">
            Line items
          </h2>
          <p className="text-sm text-foreground-light">
            Cycle to date. Select a line item to see it over time and by project.
          </p>
          {hasProjectFilter && (
            <p className="text-xs text-foreground-lighter">
              Usage and costs are for the selected projects. Quotas and credits apply to the whole
              organization, so credits aren't included.
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id={focusId}
            checked={isFocused}
            onCheckedChange={(checked) => onChangeFocus(checked === true)}
          />
          <Label htmlFor={focusId} className="text-sm text-foreground-light">
            Only over quota or with cost
          </Label>
        </div>
      </div>

      {/* Wide content scrolls here, so the page itself never scrolls sideways */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Line item</TableHead>
              <TableHead>Usage</TableHead>
              <TableHead>Included quota</TableHead>
              <TableHead className="text-right">Est. cost</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>

          {groups.length === 0 && (
            <TableBody>
              <TableRow>
                <TableCell colSpan={5} className="text-sm text-foreground-light">
                  No line items are over quota or have a cost.
                </TableCell>
              </TableRow>
            </TableBody>
          )}

          {groups.map((group) => (
            <TableBody key={group.key} aria-label={group.label}>
              <TableRow className="bg-surface-75 hover:bg-surface-75">
                <TableCell colSpan={3}>
                  <span className="flex items-center gap-2 text-sm text-foreground">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: group.color }}
                      aria-hidden="true"
                    />
                    <span>{group.label}</span>
                  </span>
                </TableCell>
                <TableCell className="text-right font-mono text-sm text-foreground">
                  {formatCost(group.subtotal)}
                </TableCell>
                <TableCell />
              </TableRow>

              {group.lines.map((line) => (
                <LineItemRow
                  key={getLineKey(line)}
                  line={line}
                  meter={catalog[line.meter]}
                  meterUrl={getLineMeterUrl(slug, line, summary, projectRefs)}
                  isQuotaText={isQuotaText}
                  cycleElapsed={cycleElapsed}
                />
              ))}

              {group.credits.map((credit) => (
                <TableRow key={credit.id}>
                  <TableCell colSpan={3}>
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm text-foreground">{credit.name}</span>
                      <span className="text-xs text-foreground-lighter">
                        {`Included with ${summary.plan.name}`}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm text-foreground">
                    {formatCost(credit.amount)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              ))}
            </TableBody>
          ))}

          {summary.totals && (
            <TableBody>
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={3}>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm text-foreground">Estimated usage charges</span>
                    <span className="text-xs text-foreground-lighter">
                      {getTotalNote(summary.plan)}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-base text-foreground">
                  {formatCost(summary.totals.total)}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          )}
        </Table>
      </div>
    </section>
  )
}
