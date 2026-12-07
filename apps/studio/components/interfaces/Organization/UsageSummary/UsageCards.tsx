import { UsageCard } from './UsageCard'
import { sortUsageLines, type UsageCardMode } from './UsageCard.utils'
import { getLineKey, getLineMeterUrl } from './UsageSummary.utils'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface UsageCardsProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  mode: UsageCardMode
}

export const UsageCards = ({ slug, summary, catalog, mode }: UsageCardsProps) => {
  const lines = sortUsageLines(summary.lines, mode)

  if (lines.length === 0) {
    return (
      <p className="rounded-md border bg-surface-100 p-6 text-center text-sm text-foreground-light">
        No usage in this range.
      </p>
    )
  }

  return (
    <ul
      aria-label="Usage by meter"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {lines.map((line) => {
        const meter = catalog[line.meter]
        if (!meter) return null
        return (
          <li key={getLineKey(line)}>
            <UsageCard
              line={line}
              meter={meter}
              summary={summary}
              mode={mode}
              meterUrl={getLineMeterUrl(slug, line, summary)}
            />
          </li>
        )
      })}
    </ul>
  )
}
