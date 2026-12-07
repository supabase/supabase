import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
} from 'ui'
import { PageBreadcrumbs } from 'ui-patterns/PageBreadcrumbs'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { FixedChargesSection } from '../InvoiceDetails/FixedChargesSection'
import { FreshnessIndicator } from '../UsageSummary/FreshnessIndicator'
import { isFreePlan, isSpendCapOn } from '../UsageSummary/UsageSummary.utils'
import { ProjectedCostChart } from './ProjectedCostChart'
import { getChartLines, getLineColors, groupUpcomingLineItems } from './UpcomingInvoice.utils'
import { UpcomingInvoiceHeader } from './UpcomingInvoiceHeader'
import { UpcomingTotalsCard } from './UpcomingTotalsCard'
import { UpcomingUsageSection } from './UpcomingUsageSection'
import { AlertError } from '@/components/ui/AlertError'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { NoPermission } from '@/components/ui/NoPermission'
import {
  meterCatalogQueryOptions,
  type MeterCatalogData,
} from '@/data/usage-insights/meter-catalog-query'
import {
  upcomingInvoiceQueryOptions,
  type UpcomingInvoiceData,
} from '@/data/usage-insights/upcoming-invoice-query'
import type { UpcomingInvoiceOrganization } from '@/data/usage-insights/upcoming-invoice.adapter'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

interface UpcomingInvoicePageProps {
  slug: string
}

/** The invoice building up for the current billing period: so far, and projected to its end. */
export const UpcomingInvoicePage = ({ slug }: UpcomingInvoicePageProps) => {
  const { data: organization, error, isError } = useSelectedOrganizationQuery()
  const { isSuccess: isPermissionsLoaded, can: canReadBilling } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const isFree = organization !== undefined && isFreePlan(organization.plan.id)
  const upcomingOrganization: UpcomingInvoiceOrganization | undefined =
    organization && !isFree
      ? {
          planId: organization.plan.id,
          planName: organization.plan.name,
          isSpendCapEnabled: isSpendCapOn(organization.plan.id, organization.usage_billing_enabled),
        }
      : undefined

  const invoiceQuery = useQuery({
    ...upcomingInvoiceQueryOptions({ slug, organization: upcomingOrganization }),
    enabled: canReadBilling && upcomingOrganization !== undefined,
  })
  // Without the catalog, usage lines still render, just without expand controls and Meter links
  const catalogQuery = useQuery({
    ...meterCatalogQueryOptions(),
    enabled: canReadBilling && upcomingOrganization !== undefined,
  })

  return (
    <>
      <PageBreadcrumbs>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <DynamicLink href={`/org/${slug}`}>{organization?.name ?? slug}</DynamicLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <DynamicLink href={`/org/${slug}/billing`}>Billing</DynamicLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Upcoming invoice</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </PageBreadcrumbs>

      <PageContainer size="large" className="flex flex-col gap-6 py-8">
        <UpcomingInvoiceContent
          slug={slug}
          isPermissionsLoaded={isPermissionsLoaded}
          canReadBilling={canReadBilling}
          organizationError={isError ? error : null}
          isFree={isFree}
          hasOrganization={upcomingOrganization !== undefined}
          invoiceQuery={invoiceQuery}
          catalogQuery={catalogQuery}
        />
      </PageContainer>
    </>
  )
}

interface UpcomingInvoiceContentProps {
  slug: string
  isPermissionsLoaded: boolean
  canReadBilling: boolean
  organizationError: { message: string } | null
  isFree: boolean
  hasOrganization: boolean
  invoiceQuery: UseQueryResult<UpcomingInvoiceData>
  catalogQuery: UseQueryResult<MeterCatalogData>
}

const UpcomingInvoiceContent = ({
  slug,
  isPermissionsLoaded,
  canReadBilling,
  organizationError,
  isFree,
  hasOrganization,
  invoiceQuery,
  catalogQuery,
}: UpcomingInvoiceContentProps) => {
  if (isPermissionsLoaded && !canReadBilling) {
    return <NoPermission resourceText="view this organization's upcoming invoice" />
  }
  if (organizationError) {
    return (
      <AlertError
        error={organizationError}
        orgSlug={slug}
        subject="Failed to retrieve the organization"
      />
    )
  }
  if (isFree) return <FreePlanEmptyState slug={slug} />
  if (!hasOrganization || invoiceQuery.isPending || catalogQuery.isPending)
    return <GenericSkeletonLoader />
  if (invoiceQuery.isError) {
    return (
      <AlertError
        error={invoiceQuery.error}
        orgSlug={slug}
        subject="Failed to retrieve the upcoming invoice"
      />
    )
  }

  const invoice = invoiceQuery.data
  const catalog = catalogQuery.data
  // Lines within their included quota, with nothing charged or projected, aren't listed
  const { fixed, usage, credits } = groupUpcomingLineItems(invoice.line_items)
  const colors = getLineColors(usage, catalog)

  return (
    <>
      <div className="flex justify-end">
        <FreshnessIndicator dataThrough={invoice.data_through} cadence={invoice.update_cadence} />
      </div>
      <UpcomingInvoiceHeader slug={slug} invoice={invoice} />
      {/* TODO(usage-insights): the upcoming invoice has no daily costs yet, so lines have nothing to chart. */}
      {getChartLines(usage).length > 0 && (
        <ProjectedCostChart invoice={invoice} lines={usage} colors={colors} />
      )}
      {fixed.length > 0 && (
        <FixedChargesSection lineItems={fixed} subtotal={invoice.totals.fixed} hasProjectedColumn />
      )}
      <UpcomingUsageSection
        slug={slug}
        invoice={invoice}
        lineItems={usage}
        catalog={catalog}
        colors={colors}
        // TODO(usage-insights): switch to a dedicated usage read permission once it exists.
        canViewUsage={canReadBilling}
      />
      <UpcomingTotalsCard invoice={invoice} credits={credits} />
    </>
  )
}

/** The page isn't linked for Free plans; this covers direct visits. */
const FreePlanEmptyState = ({ slug }: { slug: string }) => (
  <Card>
    <CardContent className="flex flex-col items-start gap-3 p-6">
      <h1 className="text-base text-foreground">
        Upcoming invoice isn't available on the Free plan
      </h1>
      <p className="text-sm text-foreground-light">
        The Free plan has no usage charges, so there's no invoice to project. See how much of each
        quota your projects use on the Usage page.
      </p>
      <Button asChild variant="default">
        <DynamicLink href={`/org/${slug}/usage`}>Open Usage</DynamicLink>
      </Button>
    </CardContent>
  </Card>
)
