import { CheckCircle2Icon } from 'lucide-react'
import { useId } from 'react'

import { FairUseStatusSection } from './FairUseStatusSection'
import { QuotaCard } from './QuotaCard'
import { FreeUsageFooterNote } from './UsageFooterNote'
import { getLineKey, getLineMeterUrl, sortQuotaLines } from './UsageSummary.utils'
import type {
  FairUseStatus,
  MeterCatalog,
  UsageSummary,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

interface FreeUsageLayoutProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  projectRefs: string[]
  fairUse: FairUseStatus | undefined
}

/** Per-project quotas link to the meter page for the project the card is about. */
function getCardProjectRefs(line: UsageSummaryLine, projectRefs: string[]) {
  const [project] = line.projects
  if (line.quota?.scope === 'project' && project) return [project.ref]
  return projectRefs
}

/** Fills the row with cards at least 380px wide, or the full width on narrow screens. */
const GRID_STYLE = { gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))' }

/** Layout D: where the organization is in the fair-use process, and one card per quota. */
export const FreeUsageLayout = ({
  slug,
  summary,
  catalog,
  projectRefs,
  fairUse,
}: FreeUsageLayoutProps) => {
  const headingId = useId()
  const lines = sortQuotaLines(summary.lines).filter((line) => catalog[line.meter])

  return (
    <>
      {fairUse && fairUse.state !== 'within_quota' && (
        <FairUseStatusSection
          slug={slug}
          status={fairUse}
          catalog={catalog}
          summary={summary}
          primaryAction={{
            label: 'Upgrade to Pro',
            href: `/org/${slug}/billing?panel=subscriptionPlan&source=usage_fair_use`,
          }}
        />
      )}
      {fairUse?.state === 'within_quota' && (
        <p className="flex items-center gap-2 text-sm text-foreground-light">
          <CheckCircle2Icon size={16} className="text-brand" aria-hidden="true" />
          <span>All within Free plan quotas</span>
        </p>
      )}

      <section aria-labelledby={headingId} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <h2 id={headingId} className="text-base text-foreground">
            Quotas this cycle
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-foreground-light">
            <span className="flex items-center gap-1.5">
              <span
                className="w-4 border-t border-dashed border-foreground-light"
                aria-hidden="true"
              />
              <span>Quota</span>
            </span>
            <span>Each bar is one day of the cycle</span>
          </div>
        </div>

        {lines.length === 0 && (
          <p className="text-sm text-foreground-light">No usage in this cycle yet.</p>
        )}
        <div className="grid gap-4" style={GRID_STYLE}>
          {lines.map((line) => (
            <QuotaCard
              key={getLineKey(line)}
              line={line}
              meter={catalog[line.meter]}
              cycle={summary.cycle}
              meterUrl={getLineMeterUrl(slug, line, summary, getCardProjectRefs(line, projectRefs))}
            />
          ))}
        </div>
      </section>

      <FreeUsageFooterNote />
    </>
  )
}
