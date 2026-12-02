import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'ui'
import { PageBreadcrumbs } from 'ui-patterns/PageBreadcrumbs'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { FixedChargesSection } from './FixedChargesSection'
import { groupLineItems } from './InvoiceDetails.utils'
import { InvoiceSummaryCard } from './InvoiceSummaryCard'
import { InvoiceTotalsCard } from './InvoiceTotalsCard'
import { UsageChargesSection } from './UsageChargesSection'
import { AlertError } from '@/components/ui/AlertError'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { NoPermission } from '@/components/ui/NoPermission'
import {
  invoiceDetailsQueryOptions,
  type InvoiceDetailsData,
} from '@/data/usage-insights/invoice-details-query'
import {
  meterCatalogQueryOptions,
  type MeterCatalogData,
} from '@/data/usage-insights/meter-catalog-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

interface InvoiceDetailsProps {
  slug: string
  invoiceId: string
}

export const InvoiceDetails = ({ slug, invoiceId }: InvoiceDetailsProps) => {
  const { data: organization } = useSelectedOrganizationQuery()
  const { isSuccess: isPermissionsLoaded, can: canReadBilling } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )

  const invoiceQuery = useQuery({
    ...invoiceDetailsQueryOptions({ slug, invoiceId }),
    enabled: canReadBilling,
  })
  // Without the catalog, usage lines still render, just without expand controls and Meter links.
  const catalogQuery = useQuery({ ...meterCatalogQueryOptions(), enabled: canReadBilling })

  const invoiceNumber = invoiceQuery.data?.number ?? 'Invoice'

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
            <BreadcrumbLink asChild>
              <DynamicLink href={`/org/${slug}/billing#invoices`}>Invoices</DynamicLink>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{invoiceNumber}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </PageBreadcrumbs>

      <PageContainer size="large" className="flex flex-col gap-6 py-8">
        <InvoiceDetailsContent
          slug={slug}
          isPermissionsLoaded={isPermissionsLoaded}
          canReadBilling={canReadBilling}
          invoiceQuery={invoiceQuery}
          catalogQuery={catalogQuery}
        />
      </PageContainer>
    </>
  )
}

interface InvoiceDetailsContentProps {
  slug: string
  isPermissionsLoaded: boolean
  canReadBilling: boolean
  invoiceQuery: UseQueryResult<InvoiceDetailsData>
  catalogQuery: UseQueryResult<MeterCatalogData>
}

const InvoiceDetailsContent = ({
  slug,
  isPermissionsLoaded,
  canReadBilling,
  invoiceQuery,
  catalogQuery,
}: InvoiceDetailsContentProps) => {
  if (isPermissionsLoaded && !canReadBilling) {
    return <NoPermission resourceText="view this organization's invoices" />
  }
  if (invoiceQuery.isPending || catalogQuery.isPending) return <GenericSkeletonLoader />
  if (invoiceQuery.isError) {
    return (
      <AlertError error={invoiceQuery.error} orgSlug={slug} subject="Failed to retrieve invoice" />
    )
  }

  const invoice = invoiceQuery.data
  const { fixed, usage, withinQuota, credits } = groupLineItems(invoice.line_items)

  return (
    <>
      <InvoiceSummaryCard slug={slug} invoice={invoice} />
      <FixedChargesSection lineItems={fixed} subtotal={invoice.totals.fixed} />
      <UsageChargesSection
        slug={slug}
        invoice={invoice}
        lineItems={usage}
        withinQuotaLineItems={withinQuota}
        catalog={catalogQuery.data}
        // TODO(usage-insights): switch to a dedicated usage read permission once it exists.
        // The invoice already requires billing read, which is what the usage page checks today.
        canViewUsage={canReadBilling}
      />
      <InvoiceTotalsCard invoice={invoice} credits={credits} />
    </>
  )
}
