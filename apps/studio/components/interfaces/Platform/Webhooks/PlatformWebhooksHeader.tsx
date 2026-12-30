import { ReactNode } from 'react'
import {
  Badge,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'ui'
import { PageBreadcrumbs } from 'ui-patterns/PageBreadcrumbs'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'

import { DocsButton } from '@/components/ui/DocsButton'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { FeaturePreviewBadge } from '@/components/ui/FeaturePreviewBadge'

interface PlatformWebhooksHeaderProps {
  hasSelectedEndpoint: boolean
  headerTitle: string
  headerDescription: string
  endpointStatus?: 'enabled' | 'disabled'
  endpointActions?: ReactNode
  webhooksHref: string
  scopeLabel: string
  featureKey: string
}

export const PlatformWebhooksHeader = ({
  hasSelectedEndpoint,
  headerTitle,
  headerDescription,
  endpointStatus,
  endpointActions,
  webhooksHref,
  scopeLabel,
  featureKey,
}: PlatformWebhooksHeaderProps) => {
  return (
    <>
      {hasSelectedEndpoint && (
        <PageBreadcrumbs slotClassName="sticky top-0 z-20 bg-sidebar">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <DynamicLink href={webhooksHref}>{scopeLabel}</DynamicLink>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Endpoint</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </PageBreadcrumbs>
      )}
      <PageHeader size="default" className={hasSelectedEndpoint ? 'border-b py-4' : 'pb-6'}>
        <PageHeaderMeta>
          <PageHeaderSummary className="min-w-0">
            <PageHeaderTitle className="flex min-w-0 items-center gap-x-4">
              <span className="min-w-0 truncate leading-tight" title={headerTitle}>
                {headerTitle}
              </span>
              {!hasSelectedEndpoint && <FeaturePreviewBadge featureKey={featureKey} />}
            </PageHeaderTitle>
            {headerDescription && (
              <PageHeaderDescription>{headerDescription}</PageHeaderDescription>
            )}
            {endpointStatus && (
              <PageHeaderDescription>
                <Badge variant={endpointStatus === 'enabled' ? 'success' : 'default'}>
                  {endpointStatus === 'enabled' ? 'Enabled' : 'Disabled'}
                </Badge>
              </PageHeaderDescription>
            )}
          </PageHeaderSummary>
          <PageHeaderAside>
            {hasSelectedEndpoint ? (
              endpointActions
            ) : (
              <DocsButton href="https://supabase.com/docs" />
            )}
          </PageHeaderAside>
        </PageHeaderMeta>
      </PageHeader>
    </>
  )
}
