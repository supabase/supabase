import { DailyCostChart } from './DailyCostChart'
import { FairUseStatusSection } from './FairUseStatusSection'
import { LineItemsTable } from './LineItemsTable'
import { SummaryCards } from './SummaryCards'
import { PaidUsageFooterNote } from './UsageFooterNote'
import { hasQuotasAsText } from './UsageSummary.utils'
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

/** Layout A, the cost ledger: what the organization is charged this cycle, and what's over quota. */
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
      <SummaryCards
        slug={slug}
        summary={summary}
        catalog={catalog}
        isSpendCapOn={isSpendCapOn}
        isQuotaCardSecondary={isQuotaText}
      />
      <DailyCostChart
        slug={slug}
        request={paramsApi.request}
        hint={hint}
        summary={summary}
        catalog={catalog}
        groupBy={params.group}
        onChangeGroupBy={paramsApi.setGroupBy}
      />
      <LineItemsTable
        slug={slug}
        summary={summary}
        catalog={catalog}
        projectRefs={params.project}
        isQuotaText={isQuotaText}
        isFocused={params.focus}
        onChangeFocus={paramsApi.setFocus}
      />
      <PaidUsageFooterNote />
    </>
  )
}
