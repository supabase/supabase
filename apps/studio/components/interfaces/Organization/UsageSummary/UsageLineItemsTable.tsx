import { useId, type ReactNode } from 'react'
import { Button, cn } from 'ui'

import { GRID_COLUMNS, UsageLineItemRow, type UsageLineItemsVariant } from './UsageLineItemRow'
import {
  formatCost,
  formatQuotaCount,
  getLineKey,
  getLineMeterUrl,
  getQuotaStatusGroups,
  getServiceGroups,
  isLineOverNearOrCharged,
  isLineOverOrNear,
} from './UsageSummary.utils'
import { DocsButton } from '@/components/ui/DocsButton'
import type {
  MeterCatalog,
  UsageSummary,
  UsageSummaryCredit,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

const COPY: Record<
  UsageLineItemsVariant,
  { title: string; description: string; toggle: string; empty: string; columns: string[] }
> = {
  paid: {
    title: 'Line items',
    description:
      'Cycle to date, grouped by service. Select a line item to see it over time and by project.',
    toggle: 'Only over quota or with cost',
    empty: 'No line items are over quota or have a cost.',
    columns: ['Line item', 'Usage', 'This cycle', 'Est. cost'],
  },
  free: {
    title: 'Quotas',
    description:
      'Cycle to date, grouped by status. Select a quota to see it over time and by project.',
    toggle: 'Only over or near quota',
    empty: 'No quotas are over or near their limit.',
    columns: ['Quota', 'Usage', 'This cycle'],
  },
}

interface TableGroup {
  key: string
  label: string
  swatch: { className?: string; color?: string }
  summary: string
  isSummaryMuted: boolean
  lines: UsageSummaryLine[]
  credits: UsageSummaryCredit[]
}

const FREE_SWATCHES = {
  over: 'bg-destructive',
  near: 'bg-warning',
  within: 'bg-foreground-muted',
}

function getPaidGroups(
  summary: UsageSummary,
  catalog: MeterCatalog,
  isFocused: boolean
): TableGroup[] {
  return getServiceGroups(summary.lines, summary.credits, catalog)
    .map((group) => ({
      key: group.key,
      label: group.label,
      swatch: { color: group.color },
      summary: formatCost(group.subtotal),
      isSummaryMuted: group.subtotal === 0,
      lines: isFocused ? group.lines.filter(isLineOverNearOrCharged) : group.lines,
      credits: group.credits,
    }))
    .filter((group) => group.lines.length > 0 || group.credits.length > 0)
}

function getFreeGroups(
  summary: UsageSummary,
  catalog: MeterCatalog,
  isFocused: boolean
): TableGroup[] {
  return getQuotaStatusGroups(summary.lines, catalog)
    .map((group) => ({
      key: group.status,
      label: group.label,
      swatch: { className: FREE_SWATCHES[group.status] },
      lines: isFocused ? group.lines.filter(isLineOverOrNear) : group.lines,
      credits: [],
    }))
    .map((group) => ({
      ...group,
      summary: formatQuotaCount(group.lines.length),
      isSummaryMuted: false,
    }))
    .filter((group) => group.lines.length > 0)
}

const getTotalNote = (plan: UsageSummary['plan']) =>
  plan.fee_label
    ? `Excludes the ${plan.fee_label} ${plan.name} plan fee and taxes`
    : `Excludes the ${plan.name} plan fee and taxes`

interface RowProps {
  variant: UsageLineItemsVariant
  className?: string
  children: ReactNode
}

/** A row of the shared grid. Every row of the table uses the same columns. */
const GridRow = ({ variant, className, children }: RowProps) => (
  <div
    role="row"
    className={cn('grid items-center gap-x-4 px-4', GRID_COLUMNS[variant], className)}
  >
    {children}
  </div>
)

interface UsageLineItemsTableProps {
  variant: UsageLineItemsVariant
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  projectRefs: string[]
  isFocused: boolean
  onChangeFocus: (isFocused: boolean) => void
}

/**
 * The line items of the usage page, shared by every plan. Paid plans read it as a cost ledger
 * grouped by service, Free plans as a list of quotas grouped by status.
 */
export const UsageLineItemsTable = ({
  variant,
  slug,
  summary,
  catalog,
  projectRefs,
  isFocused,
  onChangeFocus,
}: UsageLineItemsTableProps) => {
  const headingId = useId()
  const copy = COPY[variant]
  const isPaid = variant === 'paid'
  const groups = isPaid
    ? getPaidGroups(summary, catalog, isFocused)
    : getFreeGroups(summary, catalog, isFocused)
  const hasProjectFilter = projectRefs.length > 0
  const creditsDocsUrl = catalog.compute_hours?.docs_url

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-md border bg-surface-100"
    >
      <div className="flex flex-col gap-2 border-b p-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-base text-foreground">
            {copy.title}
          </h2>
          <p className="text-sm text-foreground-light">{copy.description}</p>
          {isPaid && hasProjectFilter && (
            <p className="text-xs text-foreground-lighter">
              Usage and costs are for the selected projects. Quotas and credits apply to the whole
              organization, so credits aren't included.
            </p>
          )}
        </div>
        <Button
          variant="default"
          aria-pressed={isFocused}
          className={cn('shrink-0', isFocused && 'border-foreground-muted bg-surface-300')}
          onClick={() => onChangeFocus(!isFocused)}
        >
          {copy.toggle}
        </Button>
      </div>

      {/* Wide content scrolls here, so the page itself never scrolls sideways */}
      <div className="overflow-x-auto">
        <div role="table" aria-labelledby={headingId} className="min-w-[860px]">
          <div role="rowgroup">
            <GridRow variant={variant} className="border-b py-2.5">
              {copy.columns.map((column, idx) => (
                <div
                  key={column}
                  role="columnheader"
                  className={cn(
                    'font-mono text-xs uppercase text-foreground-lighter',
                    isPaid && idx === 3 && 'text-right'
                  )}
                >
                  {column}
                </div>
              ))}
              <div role="columnheader">
                <span className="sr-only">Actions</span>
              </div>
            </GridRow>
          </div>

          {groups.length === 0 && (
            <p role="row" className="px-4 py-3 text-sm text-foreground-light">
              <span role="cell">{copy.empty}</span>
            </p>
          )}

          {groups.map((group) => (
            <div key={group.key} role="rowgroup" aria-label={group.label}>
              <GridRow variant={variant} className="border-b bg-surface-75 py-2.5">
                <div role="cell" className="flex items-center gap-2 text-sm text-foreground">
                  <span
                    className={cn('h-2.5 w-2.5 shrink-0 rounded-sm', group.swatch.className)}
                    style={group.swatch.color ? { backgroundColor: group.swatch.color } : undefined}
                    aria-hidden="true"
                  />
                  <span>{group.label}</span>
                </div>
                <div role="cell" />
                {isPaid && <div role="cell" />}
                <div
                  role="cell"
                  className={cn(
                    'font-mono text-sm',
                    isPaid && 'text-right',
                    group.isSummaryMuted ? 'text-foreground-lighter' : 'text-foreground'
                  )}
                >
                  {group.summary}
                </div>
                <div role="cell" />
              </GridRow>

              {group.lines.map((line) => (
                <UsageLineItemRow
                  key={getLineKey(line)}
                  variant={variant}
                  line={line}
                  meter={catalog[line.meter]}
                  cycle={summary.cycle}
                  meterUrl={getLineMeterUrl(
                    slug,
                    line,
                    summary,
                    getRowProjectRefs(line, projectRefs)
                  )}
                />
              ))}

              {group.credits.map((credit) => (
                <GridRow key={credit.id} variant={variant} className="border-b py-3">
                  <div role="cell" className="flex flex-col gap-0.5">
                    <span className="text-sm text-foreground">{credit.name}</span>
                    <span className="text-xs text-foreground-lighter">
                      {`Included with ${summary.plan.name}, applied to the organization`}
                    </span>
                  </div>
                  <div role="cell" className="font-mono text-sm text-foreground-lighter">
                    —
                  </div>
                  <div role="cell" className="text-xs text-foreground-lighter">
                    {credit.note}
                  </div>
                  <div role="cell" className="text-right font-mono text-sm text-foreground">
                    {formatCost(credit.amount)}
                  </div>
                  <div role="cell" className="flex justify-end">
                    {creditsDocsUrl && (
                      <DocsButton
                        iconOnly
                        href={creditsDocsUrl}
                        topic={credit.name}
                        ariaLabel={`Docs: ${credit.name}`}
                        className="size-[30px]"
                      />
                    )}
                  </div>
                </GridRow>
              ))}
            </div>
          ))}

          {isPaid && summary.totals && (
            <div role="rowgroup">
              <GridRow variant={variant} className="py-3">
                <div role="cell" className="text-sm text-foreground">
                  Estimated usage charges
                </div>
                <div role="cell" />
                <div role="cell" className="text-xs text-foreground-lighter">
                  {getTotalNote(summary.plan)}
                </div>
                <div role="cell" className="text-right font-mono text-base text-foreground">
                  {formatCost(summary.totals.total)}
                </div>
                <div role="cell" />
              </GridRow>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/** Per-project quotas link to the meter page for the project the row is about. */
function getRowProjectRefs(line: UsageSummaryLine, projectRefs: string[]) {
  const [project] = line.projects
  if (line.quota?.scope === 'project' && project) return [project.ref]
  return projectRefs
}
