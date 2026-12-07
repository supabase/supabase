import type { ReactNode } from 'react'
import { cn } from 'ui'

import {
  formatAmount,
  formatBillingPeriodShort,
  formatMeterQuantityText,
  getMeterPageUrl,
  type BillingPeriod,
} from './InvoiceDetails.utils'
import { InlineLink } from '@/components/ui/InlineLink'
import type {
  MeterBreakdown,
  MeterCatalogEntry,
  UsageLineItem,
} from '@/data/usage-insights/usage-insights.types'

const SWATCH_COLORS = Array.from({ length: 8 }, (_, idx) => `var(--chart-${idx + 1})`)
const OTHERS_SWATCH_COLOR = 'var(--chart-muted)'

/** Swatch color of the project at `idx`, or of the "Others" entry. */
export const getProjectSwatchColor = (idx: number | 'others') =>
  idx === 'others' ? OTHERS_SWATCH_COLOR : SWATCH_COLORS[idx % SWATCH_COLORS.length]

export type ContributingProjectEntry = {
  key: string
  name: string
  /** Muted line under the name, e.g. "Branch of web-app". */
  detail: string
  /** In the share bar. Any unit, entries are compared with each other. */
  weight: number
  swatchColor: string
  /** One per column, right-aligned. The last one is emphasized. */
  values: string[]
}

interface ContributingProjectsListProps {
  entries: ContributingProjectEntry[]
  /** Column headings for `values`. Omitted: no heading row. */
  columns?: string[]
  note: string
  link?: ReactNode
}

/** Projects contributing to a line item, with a share bar. Branches are separate entries. */
export const ContributingProjectsList = ({
  entries,
  columns,
  note,
  link,
}: ContributingProjectsListProps) => {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0)

  return (
    <section
      aria-label="Contributing projects"
      className="flex min-w-0 flex-col gap-3 rounded-md border bg-surface-100 p-4"
    >
      <h3 className="text-sm text-foreground-light">Contributing projects</h3>

      <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {entries.map((entry) => (
          <div
            key={entry.key}
            className="h-full"
            style={{
              width: `${totalWeight > 0 ? (entry.weight / totalWeight) * 100 : 0}%`,
              backgroundColor: entry.swatchColor,
            }}
          />
        ))}
      </div>

      {columns && (
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-wide text-foreground-lighter">
          <span className="flex-1 pl-5">Project</span>
          {columns.map((column) => (
            <span key={column} className="w-20 shrink-0 text-right">
              {column}
            </span>
          ))}
        </div>
      )}

      <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto">
        {entries.map((entry) => (
          <li key={entry.key} className="flex items-center gap-3">
            <span
              className="h-2 w-2 shrink-0 rounded-sm"
              style={{ backgroundColor: entry.swatchColor }}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-foreground">{entry.name}</p>
              <p className="truncate text-xs text-foreground-lighter">{entry.detail}</p>
            </div>
            {entry.values.map((value, idx) => (
              <span
                key={idx}
                className={cn(
                  'shrink-0 text-right font-mono text-xs',
                  columns && 'w-20',
                  idx === entry.values.length - 1 ? 'text-foreground' : 'text-foreground-light'
                )}
              >
                {value}
              </span>
            ))}
          </li>
        ))}
      </ul>

      <p className="text-xs text-foreground-lighter">{note}</p>

      {link}
    </section>
  )
}

interface ContributingProjectsPanelProps {
  slug: string
  line: UsageLineItem
  breakdown: MeterBreakdown
  meter: MeterCatalogEntry
  period: BillingPeriod
}

function getProjectEntries(
  breakdown: MeterBreakdown,
  meter: MeterCatalogEntry
): ContributingProjectEntry[] {
  const entries: ContributingProjectEntry[] = breakdown.projects.map((project, idx) => ({
    key: project.ref,
    name: project.name,
    // Branches are always listed on their own, never rolled into the parent project
    detail: project.parent ? `Branch of ${project.parent.name}` : 'Project',
    weight: project.usage,
    swatchColor: getProjectSwatchColor(idx),
    values: [formatMeterQuantityText(project.usage, meter), formatAmount(project.cost)],
  }))

  if (breakdown.others) {
    const { count } = breakdown.others
    entries.push({
      key: 'others',
      name: count === null ? 'Other projects' : `Others (${count})`,
      detail: count === null ? 'Projects beyond the list' : `${count} more projects`,
      weight: breakdown.others.usage,
      swatchColor: getProjectSwatchColor('others'),
      values: [
        formatMeterQuantityText(breakdown.others.usage, meter),
        formatAmount(breakdown.others.cost),
      ],
    })
  }

  return entries
}

/** Contributing projects of a closed or open invoice's usage line. */
export const ContributingProjectsPanel = ({
  slug,
  line,
  breakdown,
  meter,
  period,
}: ContributingProjectsPanelProps) => (
  <ContributingProjectsList
    entries={getProjectEntries(breakdown, meter)}
    note={
      breakdown.included_quantity !== undefined
        ? "Cost split by each project's share of usage. Included quota is shared by the organization."
        : 'Cost per project at its own instance size and hours.'
    }
    link={
      line.meter && (
        <InlineLink
          href={getMeterPageUrl(slug, { meter: line.meter, sku: line.sku, period })}
          className="text-sm"
        >
          Open in meter page, {formatBillingPeriodShort(period)}
        </InlineLink>
      )
    }
  />
)
