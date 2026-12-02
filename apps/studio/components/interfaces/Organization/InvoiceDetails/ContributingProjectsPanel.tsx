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

interface ContributingProjectsPanelProps {
  slug: string
  line: UsageLineItem
  breakdown: MeterBreakdown
  meter: MeterCatalogEntry
  period: BillingPeriod
}

const SWATCH_COLORS = Array.from({ length: 8 }, (_, idx) => `var(--chart-${idx + 1})`)
const OTHERS_SWATCH_COLOR = 'var(--chart-muted)'

type ProjectEntry = {
  key: string
  name: string
  subLabel: string
  usage: number
  cost: number
  swatchColor: string
}

function getProjectEntries(breakdown: MeterBreakdown): ProjectEntry[] {
  const entries: ProjectEntry[] = breakdown.projects.map((project, idx) => ({
    key: project.ref,
    name: project.name,
    // Branches are always listed on their own, never rolled into the parent project
    subLabel: project.parent ? `Branch of ${project.parent.name}` : 'Project',
    usage: project.usage,
    cost: project.cost,
    swatchColor: SWATCH_COLORS[idx % SWATCH_COLORS.length],
  }))

  if (breakdown.others) {
    entries.push({
      key: 'others',
      name: `Others (${breakdown.others.count})`,
      subLabel: `${breakdown.others.count} more projects`,
      usage: breakdown.others.usage,
      cost: breakdown.others.cost,
      swatchColor: OTHERS_SWATCH_COLOR,
    })
  }

  return entries
}

export const ContributingProjectsPanel = ({
  slug,
  line,
  breakdown,
  meter,
  period,
}: ContributingProjectsPanelProps) => {
  const entries = getProjectEntries(breakdown)
  const totalUsage = entries.reduce((sum, entry) => sum + entry.usage, 0)
  const allocationNote =
    breakdown.included_quantity !== undefined
      ? "Cost split by each project's share of usage. Included quota is shared by the organization."
      : 'Cost per project at its own instance size and hours.'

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
              width: `${totalUsage > 0 ? (entry.usage / totalUsage) * 100 : 0}%`,
              backgroundColor: entry.swatchColor,
            }}
          />
        ))}
      </div>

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
              <p className="truncate text-xs text-foreground-lighter">{entry.subLabel}</p>
            </div>
            <span className="shrink-0 font-mono text-xs text-foreground-light">
              {formatMeterQuantityText(entry.usage, meter)}
            </span>
            <span className="w-16 shrink-0 text-right font-mono text-xs text-foreground">
              {formatAmount(entry.cost)}
            </span>
          </li>
        ))}
      </ul>

      <p className="text-xs text-foreground-lighter">{allocationNote}</p>

      {line.meter && (
        <InlineLink
          href={getMeterPageUrl(slug, { meter: line.meter, sku: line.sku, period })}
          className="text-sm"
        >
          Open in meter page, {formatBillingPeriodShort(period)}
        </InlineLink>
      )}
    </section>
  )
}
