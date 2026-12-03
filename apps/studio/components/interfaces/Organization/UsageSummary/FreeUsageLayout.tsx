import { FreeUsageFooterNote } from './UsageFooterNote'
import { UsageLineItemsTable } from './UsageLineItemsTable'
import type { UsageSummaryParamsApi } from './useUsageSummaryParams'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface FreeUsageLayoutProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  paramsApi: UsageSummaryParamsApi
}

/** Free plans: the quotas of the cycle, grouped by status. There are no usage charges. */
export const FreeUsageLayout = ({ slug, summary, catalog, paramsApi }: FreeUsageLayoutProps) => (
  <>
    <UsageLineItemsTable
      variant="free"
      slug={slug}
      summary={summary}
      catalog={catalog}
      projectRefs={paramsApi.params.project}
      isFocused={paramsApi.params.issues}
      onChangeFocus={paramsApi.setIssues}
    />
    <FreeUsageFooterNote />
  </>
)
