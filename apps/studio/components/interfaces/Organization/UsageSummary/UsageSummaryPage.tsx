import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Button } from 'ui'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader, ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { FreeUsageLayout } from './FreeUsageLayout'
import { FreshnessIndicator } from './FreshnessIndicator'
import { PaidUsageLayout } from './PaidUsageLayout'
import { UsageChargesCard } from './UsageChargesCard'
import { getUsageCycles, isFreePlan, isSpendCapOn, withQuotaProjects } from './UsageSummary.utils'
import { UsageSummaryFilters } from './UsageSummaryFilters'
import { UsageSummaryHeader } from './UsageSummaryHeader'
import { useUsageSummaryParams } from './useUsageSummaryParams'
import { AlertError } from '@/components/ui/AlertError'
import { NoPermission } from '@/components/ui/NoPermission'
import { toFairUseStatus } from '@/data/usage-insights/fair-use-status.adapter'
import { meterCatalogQueryOptions } from '@/data/usage-insights/meter-catalog-query'
import type { MeterCatalog } from '@/data/usage-insights/usage-insights.types'
import { usageProjectNamesQueryOptions } from '@/data/usage-insights/usage-project-names-query'
import { usageSummaryQueryOptions } from '@/data/usage-insights/usage-summary-query'
import { filterUsageSummaryMeters } from '@/data/usage-insights/usage-summary.adapter'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { MANAGED_BY } from '@/lib/constants/infrastructure'

const FREE_SUBTITLE =
  'Free plan includes a fixed amount of each resource per cycle. There are no usage charges.'

const CONTAINER_CLASSNAME = 'flex flex-col gap-6 py-8'

interface UsageSummaryPageProps {
  slug: string
}

/** The org usage page. Free plans get the quota layout, every other plan the cost ledger. */
export const UsageSummaryPage = ({ slug }: UsageSummaryPageProps) => {
  const { data: organization, error, isError } = useSelectedOrganizationQuery()
  const { isSuccess: isPermissionsLoaded, can: canReadUsage } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const catalogQuery = useQuery({ ...meterCatalogQueryOptions(), enabled: canReadUsage })

  // With the catalog, the content renders the page, so the top bar can show the data's freshness
  if (catalogQuery.isSuccess && organization) {
    return (
      <UsageSummaryContent
        slug={slug}
        catalog={catalogQuery.data}
        organization={organization}
        isAwsMarketplace={organization?.managed_by === MANAGED_BY.AWS_MARKETPLACE}
      />
    )
  }

  return (
    <>
      <PageContainer size="large" className={CONTAINER_CLASSNAME}>
        {isPermissionsLoaded && !canReadUsage && (
          <NoPermission resourceText="view this organization's usage" />
        )}
        {isError && (
          <AlertError error={error} orgSlug={slug} subject="Failed to retrieve the organization" />
        )}
        {catalogQuery.isError && (
          <AlertError
            error={catalogQuery.error}
            orgSlug={slug}
            subject="Failed to retrieve the meter catalog"
          />
        )}
        {canReadUsage && !isError && !catalogQuery.isError && <GenericSkeletonLoader />}
      </PageContainer>
    </>
  )
}

type UsageOrganization = NonNullable<ReturnType<typeof useSelectedOrganizationQuery>['data']>

interface UsageSummaryContentProps {
  slug: string
  catalog: MeterCatalog
  organization: UsageOrganization
  isAwsMarketplace: boolean
}

const UsageSummaryContent = ({
  slug,
  catalog,
  organization,
  isAwsMarketplace,
}: UsageSummaryContentProps) => {
  const isFree = isFreePlan(organization.plan.id)
  const isSpendCapEnabled = isSpendCapOn(organization.plan.id, organization.usage_billing_enabled)
  const paramsApi = useUsageSummaryParams()
  const cycleOffset = paramsApi.params.cycle ?? 0
  const { billingAll: canShowBilling, billingInvoices: canShowInvoices } = useIsFeatureEnabled([
    'billing:all',
    'billing:invoices',
  ])
  const summaryQuery = useQuery({
    ...usageSummaryQueryOptions({ slug, cycleOffset }),
    // Keep the previous view on screen while another cycle loads
    placeholderData: keepPreviousData,
  })
  // The cycles to choose from are counted back from the current one
  const currentCycleQuery = useQuery({
    ...usageSummaryQueryOptions({ slug, cycleOffset: 0 }),
    enabled: cycleOffset !== 0,
  })
  const quotaProjectRefs = [
    ...new Set(
      (summaryQuery.data?.lines ?? []).flatMap((line) =>
        line.quota?.scope === 'project' && line.quota.project_ref ? [line.quota.project_ref] : []
      )
    ),
  ]
  const projectNamesQuery = useQuery(
    usageProjectNamesQueryOptions({ slug, refs: quotaProjectRefs })
  )
  const rawSummary = summaryQuery.data
  const summary =
    rawSummary &&
    filterUsageSummaryMeters(
      withQuotaProjects(rawSummary, projectNamesQuery.data ?? {}),
      isFree ? [] : paramsApi.params.meter
    )
  const currentCycle = cycleOffset === 0 ? summary?.cycle : currentCycleQuery.data?.cycle
  const cycles =
    summary &&
    currentCycle &&
    getUsageCycles(currentCycle).map((cycle, offset) =>
      offset === cycleOffset ? summary.cycle : cycle
    )
  // The fair-use process applies to Pro plans with the spend cap on (Free plans: not shown for now)
  const fairUse = !isFree && isSpendCapEnabled ? toFairUseStatus(organization, catalog) : undefined

  return (
    <>
      <PageContainer size="large" className={CONTAINER_CLASSNAME}>
        <UsageSummaryHeader
          freshness={
            summary && (
              <FreshnessIndicator
                dataThrough={summary.data_through}
                cadence={summary.update_cadence}
              />
            )
          }
          subtitle={isFree ? FREE_SUBTITLE : undefined}
          aside={
            !isFree &&
            summary && (
              <UsageChargesCard
                slug={slug}
                summary={summary}
                canShowUpcomingInvoice={canShowBilling && !isAwsMarketplace}
                canShowInvoices={canShowBilling && canShowInvoices}
              />
            )
          }
        >
          <UsageSummaryFilters
            catalog={catalog}
            cycles={cycles}
            selectedOffset={cycleOffset}
            dataThrough={summary?.data_through}
            paramsApi={paramsApi}
            isFree={isFree}
          />
        </UsageSummaryHeader>

        {summaryQuery.isPending && (
          <div className="flex flex-col gap-4" aria-busy="true">
            <p className="text-sm text-foreground-light" aria-live="polite">
              Loading usage...
            </p>
            <ShimmeringLoader className="h-24" />
            <ShimmeringLoader className="h-64" />
          </div>
        )}
        {summaryQuery.isError && (
          <AlertError
            error={summaryQuery.error}
            orgSlug={slug}
            subject="Failed to load usage"
            additionalActions={
              <Button
                variant="default"
                loading={summaryQuery.isFetching}
                onClick={() => summaryQuery.refetch()}
              >
                Retry
              </Button>
            }
          />
        )}
        {summary && isFree && (
          <FreeUsageLayout slug={slug} summary={summary} catalog={catalog} paramsApi={paramsApi} />
        )}
        {summary && !isFree && (
          <PaidUsageLayout
            slug={slug}
            summary={summary}
            catalog={catalog}
            paramsApi={paramsApi}
            isSpendCapEnabled={isSpendCapEnabled}
            fairUse={fairUse}
          />
        )}
      </PageContainer>
    </>
  )
}
