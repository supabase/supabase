import { DailyCostChart } from './DailyCostChart'
import { FairUseStatusSection } from './FairUseStatusSection'
import { UsageCards } from './UsageCards'
import { PaidUsageFooterNote } from './UsageFooterNote'
import type { UsageSummaryParamsApi } from './useUsageSummaryParams'
import type {
  FairUseStatus,
  MeterCatalog,
  UsageSummary,
} from '@/data/usage-insights/usage-insights.types'

interface PaidUsageLayoutProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  paramsApi: UsageSummaryParamsApi
  isSpendCapEnabled: boolean
  /** Only loaded for Pro with the spend cap on. */
  fairUse: FairUseStatus | undefined
}

/**
 * Paid plans: the daily cost by meter, then a card per meter with its running total against the quota
 * and its estimated cost. The estimated charges sit in the page header.
 */
export const PaidUsageLayout = ({
  slug,
  summary,
  catalog,
  paramsApi,
  isSpendCapEnabled,
  fairUse,
}: PaidUsageLayoutProps) => {
  const { params } = paramsApi

  return (
    <>
      {isSpendCapEnabled && fairUse && fairUse.state !== 'within_quota' && (
        <FairUseStatusSection
          slug={slug}
          status={fairUse}
          catalog={catalog}
          summary={summary}
          isSpendCapOn={isSpendCapEnabled}
          primaryAction={{
            label: 'Manage spend cap',
            href: `/org/${slug}/billing?panel=costControl&source=usage_fair_use`,
          }}
        />
      )}
      <DailyCostChart
        summary={summary}
        catalog={catalog}
        isCumulative={params.cum}
        onChangeCumulative={paramsApi.setCumulative}
      />
      <UsageCards slug={slug} summary={summary} catalog={catalog} mode="running" />
      <PaidUsageFooterNote />
    </>
  )
}
