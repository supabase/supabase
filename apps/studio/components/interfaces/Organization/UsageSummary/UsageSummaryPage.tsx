import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  Badge,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
} from 'ui'
import { PageBreadcrumbs, PageBreadcrumbsActions } from 'ui-patterns/PageBreadcrumbs'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader, ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { FreeUsageLayout } from './FreeUsageLayout'
import { PaidUsageLayout } from './PaidUsageLayout'
import { formatCycleWithYear, isFreePlan, isSpendCapOn } from './UsageSummary.utils'
import { UsageSummaryFilters } from './UsageSummaryFilters'
import { ExportLineItemsButton, UsageSummaryHeader } from './UsageSummaryHeader'
import { useUsageSummaryParams } from './useUsageSummaryParams'
import { AlertError } from '@/components/ui/AlertError'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { NoPermission } from '@/components/ui/NoPermission'
import { fairUseStatusQueryOptions } from '@/data/usage-insights/fair-use-status-query'
import { meterCatalogQueryOptions } from '@/data/usage-insights/meter-catalog-query'
import { usageCyclesQueryOptions } from '@/data/usage-insights/usage-cycles-query'
import type { MeterCatalog } from '@/data/usage-insights/usage-insights.types'
import { usageSummaryQueryOptions } from '@/data/usage-insights/usage-summary-query'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

const SUBTITLES = {
  paid: 'Estimated usage charges for your organization, by service, project and day.',
  free: 'Free plan includes a fixed amount of each resource per cycle. There are no usage charges.',
}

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
  const hint: MockOrganizationHint | undefined = organization
    ? {
        planId: organization.plan.id,
        planName: organization.plan.name,
        isSpendCapEnabled: isSpendCapOn(organization.plan.id, organization.usage_billing_enabled),
      }
    : undefined
  // Shares its cache with the cycle filter
  const { data: cycles } = useQuery({
    ...usageCyclesQueryOptions({ slug, hint }),
    enabled: canReadUsage && hint !== undefined,
  })
  const currentCycle = cycles?.cycles.find((cycle) => cycle.is_current)

  return (
    <>
      <PageBreadcrumbs
        actions={
          currentCycle && (
            <PageBreadcrumbsActions>
              <p className="text-xs text-foreground-light">
                {`Billing cycle ${formatCycleWithYear(currentCycle)}`}
              </p>
            </PageBreadcrumbsActions>
          )
        }
      >
        <BreadcrumbList>
          <BreadcrumbItem className="flex items-center gap-2">
            <BreadcrumbLink asChild>
              <DynamicLink href={`/org/${slug}`}>{organization?.name ?? slug}</DynamicLink>
            </BreadcrumbLink>
            {organization && <Badge variant="success">{organization.plan.name}</Badge>}
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Usage</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </PageBreadcrumbs>

      <PageContainer size="large" className="flex flex-col gap-6 py-8">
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
        {canReadUsage && (catalogQuery.isPending || !hint) && !isError && <GenericSkeletonLoader />}
        {catalogQuery.isSuccess && hint && (
          <UsageSummaryContent slug={slug} catalog={catalogQuery.data} hint={hint} />
        )}
      </PageContainer>
    </>
  )
}

interface UsageSummaryContentProps {
  slug: string
  catalog: MeterCatalog
  hint: MockOrganizationHint
}

const UsageSummaryContent = ({ slug, catalog, hint }: UsageSummaryContentProps) => {
  const isFree = isFreePlan(hint.planId)
  const paramsApi = useUsageSummaryParams({ canFilterMeters: !isFree })
  const cyclesQuery = useQuery(usageCyclesQueryOptions({ slug, hint }))
  const summaryQuery = useQuery({
    ...usageSummaryQueryOptions({ slug, request: paramsApi.request, hint }),
    // Keep the previous view on screen while a filter change loads
    placeholderData: keepPreviousData,
  })
  // The fair-use process only applies to Free plans and Pro plans with the spend cap on
  const isSubjectToFairUse = isFree || hint.isSpendCapEnabled
  const fairUseQuery = useQuery({
    ...fairUseStatusQueryOptions({ slug, hint }),
    enabled: isSubjectToFairUse,
  })
  const summary = summaryQuery.data

  return (
    <>
      <UsageSummaryHeader subtitle={isFree ? SUBTITLES.free : SUBTITLES.paid} summary={summary} />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <UsageSummaryFilters
          slug={slug}
          catalog={catalog}
          cycles={cyclesQuery.data?.cycles}
          summary={summary}
          paramsApi={paramsApi}
          isFree={isFree}
        />
        {/* Paid plans export their line items */}
        {!isFree && <ExportLineItemsButton summary={summary} catalog={catalog} />}
      </div>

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
        <FreeUsageLayout
          slug={slug}
          summary={summary}
          catalog={catalog}
          projectRefs={paramsApi.params.project}
          fairUse={fairUseQuery.data}
        />
      )}
      {summary && !isFree && (
        <PaidUsageLayout
          slug={slug}
          summary={summary}
          catalog={catalog}
          paramsApi={paramsApi}
          hint={hint}
          fairUse={fairUseQuery.data}
        />
      )}
    </>
  )
}
