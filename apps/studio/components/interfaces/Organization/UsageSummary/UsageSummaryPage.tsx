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
import { FreshnessIndicator } from './FreshnessIndicator'
import { PaidUsageLayout } from './PaidUsageLayout'
import { UsageChargesCard } from './UsageChargesCard'
import { hasQuotasAsText, isFreePlan, isSpendCapOn } from './UsageSummary.utils'
import { UsageSummaryFilters } from './UsageSummaryFilters'
import { UsageSummaryHeader } from './UsageSummaryHeader'
import { useUsageSummaryParams } from './useUsageSummaryParams'
import { AlertError } from '@/components/ui/AlertError'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { NoPermission } from '@/components/ui/NoPermission'
import { fairUseStatusQueryOptions } from '@/data/usage-insights/fair-use-status-query'
import { meterCatalogQueryOptions } from '@/data/usage-insights/meter-catalog-query'
import { usageCyclesQueryOptions } from '@/data/usage-insights/usage-cycles-query'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'
import { usageSummaryQueryOptions } from '@/data/usage-insights/usage-summary-query'
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { MANAGED_BY } from '@/lib/constants/infrastructure'

const FREE_SUBTITLE =
  'Free plan includes a fixed amount of each resource per cycle. There are no usage charges.'

const CONTAINER_CLASSNAME = 'flex flex-col gap-6 py-8'

interface UsageSummaryBreadcrumbsProps {
  slug: string
  summary?: UsageSummary
}

const UsageSummaryBreadcrumbs = ({ slug, summary }: UsageSummaryBreadcrumbsProps) => {
  const { data: organization } = useSelectedOrganizationQuery()
  return (
    <PageBreadcrumbs
      actions={
        summary && (
          <PageBreadcrumbsActions>
            <FreshnessIndicator
              dataThrough={summary.data_through}
              cadence={summary.update_cadence}
            />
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
  )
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

  // With the catalog, the content renders the page, so the top bar can show the data's freshness
  if (catalogQuery.isSuccess && hint) {
    return (
      <UsageSummaryContent
        slug={slug}
        catalog={catalogQuery.data}
        hint={hint}
        isAwsMarketplace={organization?.managed_by === MANAGED_BY.AWS_MARKETPLACE}
      />
    )
  }

  return (
    <>
      <UsageSummaryBreadcrumbs slug={slug} />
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

interface UsageSummaryContentProps {
  slug: string
  catalog: MeterCatalog
  hint: MockOrganizationHint
  isAwsMarketplace: boolean
}

const UsageSummaryContent = ({
  slug,
  catalog,
  hint,
  isAwsMarketplace,
}: UsageSummaryContentProps) => {
  const isFree = isFreePlan(hint.planId)
  const paramsApi = useUsageSummaryParams({ canFilterMeters: !isFree })
  const { billingAll: canShowBilling, billingInvoices: canShowInvoices } = useIsFeatureEnabled([
    'billing:all',
    'billing:invoices',
  ])
  const cyclesQuery = useQuery(usageCyclesQueryOptions({ slug, hint }))
  const summaryQuery = useQuery({
    ...usageSummaryQueryOptions({ slug, request: paramsApi.request, hint }),
    // Keep the previous view on screen while a filter change loads
    placeholderData: keepPreviousData,
  })
  // The fair-use process applies to Pro plans with the spend cap on (Free plans: not shown for now)
  const fairUseQuery = useQuery({
    ...fairUseStatusQueryOptions({ slug, hint }),
    enabled: !isFree && hint.isSpendCapEnabled,
  })
  const summary = summaryQuery.data

  return (
    <>
      <UsageSummaryBreadcrumbs slug={slug} summary={summary} />
      <PageContainer size="large" className={CONTAINER_CLASSNAME}>
        <UsageSummaryHeader
          subtitle={isFree ? FREE_SUBTITLE : undefined}
          aside={
            !isFree &&
            summary && (
              <UsageChargesCard
                slug={slug}
                summary={summary}
                hasQuotaBars={!hasQuotasAsText(summary.plan.id)}
                canShowUpcomingInvoice={canShowBilling && !isAwsMarketplace}
                canShowInvoices={canShowBilling && canShowInvoices}
              />
            )
          }
        >
          <UsageSummaryFilters
            slug={slug}
            catalog={catalog}
            cycles={cyclesQuery.data?.cycles}
            summary={summary}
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
          <FreeUsageLayout
            slug={slug}
            summary={summary}
            catalog={catalog}
            projectRefs={paramsApi.params.project}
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
      </PageContainer>
    </>
  )
}
