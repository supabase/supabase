import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { PageBreadcrumbs, PageBreadcrumbsActions } from 'ui-patterns/PageBreadcrumbs'
import { PageContainer } from 'ui-patterns/PageContainer'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { FreshnessIndicator } from '../UsageSummary/FreshnessIndicator'
import { getUsageSeriesRequest, resolveUsageMeterView } from './UsageMeter.utils'
import { UsageMeterFilters } from './UsageMeterFilters'
import { UsageMeterHeader } from './UsageMeterHeader'
import { UsageMeterResults } from './UsageMeterResults'
import { useUsageMeterParams } from './useUsageMeterParams'
import { AlertError } from '@/components/ui/AlertError'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { InlineLink } from '@/components/ui/InlineLink'
import { NoPermission } from '@/components/ui/NoPermission'
import { meterCatalogQueryOptions } from '@/data/usage-insights/meter-catalog-query'
import type { MeterCatalog, UsageSeries } from '@/data/usage-insights/usage-insights.types'
import { usageSeriesQueryOptions } from '@/data/usage-insights/usage-series-query'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

interface UsageMeterPageProps {
  slug: string
  meterId: string
}

interface UsageMeterBreadcrumbsProps {
  slug: string
  /** "Egress", or "Egress (uncached)" when narrowed to one variant. */
  title: string
  series?: UsageSeries
}

const UsageMeterBreadcrumbs = ({ slug, title, series }: UsageMeterBreadcrumbsProps) => {
  const { data: organization } = useSelectedOrganizationQuery()
  return (
    <PageBreadcrumbs
      actions={
        series && (
          <PageBreadcrumbsActions>
            <FreshnessIndicator dataThrough={series.data_through} cadence="hourly" />
          </PageBreadcrumbsActions>
        )
      }
    >
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <DynamicLink href={`/org/${slug}`}>{organization?.name ?? slug}</DynamicLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <DynamicLink href={`/org/${slug}/usage`}>Usage</DynamicLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{title}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </PageBreadcrumbs>
  )
}

const CONTAINER_CLASSNAME = 'flex flex-col gap-6 py-8'

export const UsageMeterPage = ({ slug, meterId }: UsageMeterPageProps) => {
  const { isSuccess: isPermissionsLoaded, can: canReadUsage } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.ORGANIZATION.BILLING_READ
  )
  const catalogQuery = useQuery({ ...meterCatalogQueryOptions(), enabled: canReadUsage })

  // With the catalog, the content renders the page, so the top bar can show the series' freshness
  if (catalogQuery.isSuccess) {
    return <UsageMeterContent slug={slug} meterId={meterId} catalog={catalogQuery.data} />
  }

  return (
    <>
      <UsageMeterBreadcrumbs slug={slug} title={meterId} />
      <PageContainer size="large" className={CONTAINER_CLASSNAME}>
        {isPermissionsLoaded && !canReadUsage && (
          <NoPermission resourceText="view this organization's usage" />
        )}
        {canReadUsage && catalogQuery.isPending && <GenericSkeletonLoader />}
        {catalogQuery.isError && (
          <AlertError
            error={catalogQuery.error}
            orgSlug={slug}
            subject="Failed to retrieve the meter catalog"
          />
        )}
      </PageContainer>
    </>
  )
}

interface UsageMeterContentProps {
  slug: string
  meterId: string
  catalog: MeterCatalog
}

const UsageMeterContent = ({ slug, meterId, catalog }: UsageMeterContentProps) => {
  const paramsApi = useUsageMeterParams()
  const view = resolveUsageMeterView(catalog, meterId, paramsApi.params)
  const seriesQuery = useQuery({
    ...usageSeriesQueryOptions({ slug, request: view ? getUsageSeriesRequest(view) : undefined }),
    // Keep the previous view on screen while a filter change loads
    placeholderData: keepPreviousData,
  })

  if (!view) {
    return (
      <>
        <UsageMeterBreadcrumbs slug={slug} title={meterId} />
        <PageContainer size="large" className={CONTAINER_CLASSNAME}>
          <Admonition type="warning" title="This meter doesn't exist">
            <p>
              Check the link, or pick a meter from the{' '}
              <InlineLink href={`/org/${slug}/usage`}>usage overview</InlineLink>.
            </p>
          </Admonition>
        </PageContainer>
      </>
    )
  }

  return (
    <>
      <UsageMeterBreadcrumbs slug={slug} title={view.title} series={seriesQuery.data} />
      <PageContainer size="large" className={CONTAINER_CLASSNAME}>
        <UsageMeterHeader view={view} series={seriesQuery.data} />
        <UsageMeterFilters
          slug={slug}
          view={view}
          series={seriesQuery.data}
          paramsApi={paramsApi}
        />
        <UsageMeterResults
          slug={slug}
          view={view}
          seriesQuery={seriesQuery}
          paramsApi={paramsApi}
        />
      </PageContainer>
    </>
  )
}
