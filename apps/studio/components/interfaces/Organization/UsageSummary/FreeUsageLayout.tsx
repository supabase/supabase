import { UsageCards } from './UsageCards'
import { FreeUsageFooterNote } from './UsageFooterNote'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface FreeUsageLayoutProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
}

/** Free plans: every meter's days against the even pace of its quota. There are no usage charges. */
export const FreeUsageLayout = ({ slug, summary, catalog }: FreeUsageLayoutProps) => (
  <>
    <UsageCards slug={slug} summary={summary} catalog={catalog} mode="pace" />
    <FreeUsageFooterNote />
  </>
)
