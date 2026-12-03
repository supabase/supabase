import { DailyCostChart } from './DailyCostChart'
import { FairUseStatusSection } from './FairUseStatusSection'
import { LineItemsTable } from './LineItemsTable'
import { PaidUsageFooterNote } from './UsageFooterNote'
import { getCycleElapsed, hasQuotasAsText } from './UsageSummary.utils'
import type { UsageSummaryParamsApi } from './useUsageSummaryParams'
import type {
  FairUseStatus,
  MeterCatalog,
  UsageSummary,
} from '@/data/usage-insights/usage-insights.types'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'

interface PaidUsageLayoutProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  paramsApi: UsageSummaryParamsApi
  hint: MockOrganizationHint
  /** Only loaded for Pro with the spend cap on. */
  fairUse: FairUseStatus | undefined
}

/**
 * Layout A, the cost ledger: what the organization is charged this cycle, and what's over quota.
 * The estimated charges sit in the page header.
 */
export const PaidUsageLayout = ({
  slug,
  summary,
  catalog,
  paramsApi,
  hint,
  fairUse,
}: PaidUsageLayoutProps) => {
  const { params } = paramsApi
  const isQuotaText = hasQuotasAsText(summary.plan.id)
  const isSpendCapOn = hint.isSpendCapEnabled
  const cycleElapsed = summary.cycle.is_current
    ? getCycleElapsed(summary.cycle, summary.data_through)
    : undefined

  return (
    <>
      {isSpendCapOn && fairUse && fairUse.state !== 'within_quota' && (
        <FairUseStatusSection
          slug={slug}
          status={fairUse}
          catalog={catalog}
          summary={summary}
          isSpendCapOn
          primaryAction={{
            label: 'Manage spend cap',
            href: `/org/${slug}/billing?panel=costControl&source=usage_fair_use`,
          }}
        />
      )}
      <DailyCostChart
        slug={slug}
        request={paramsApi.request}
        hint={hint}
        summary={summary}
        isCumulative={params.cum}
        onChangeCumulative={paramsApi.setCumulative}
      />
      <LineItemsTable
        slug={slug}
        summary={summary}
        catalog={catalog}
        projectRefs={params.project}
        isQuotaText={isQuotaText}
        isFocused={params.focus}
        onChangeFocus={paramsApi.setFocus}
        cycleElapsed={cycleElapsed}
      />
      <PaidUsageFooterNote />
    </>
  )
}
