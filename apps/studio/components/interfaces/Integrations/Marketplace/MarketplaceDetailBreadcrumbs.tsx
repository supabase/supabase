import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'ui'
import { PageBreadcrumbs, PageBreadcrumbsActions } from 'ui-patterns/PageBreadcrumbs'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { useProjectRef } from '@/hooks/misc/routeParams'

interface MarketplaceDetailBreadrumbsProps {
  isLoading?: boolean
  title?: string
  actions?: ReactNode
}

export const MarketplaceDetailBreadrumbs = ({
  isLoading,
  title,
  actions,
}: MarketplaceDetailBreadrumbsProps) => {
  const ref = useProjectRef()

  return (
    <PageBreadcrumbs
      slotClassName="sticky top-0 z-20 bg-dash-sidebar"
      className="max-h-(--header-height)! flex justify-between items-center w-full md:px-2 xl:px-6"
      actions={
        <PageBreadcrumbsActions>
          {isLoading ? <ShimmeringLoader className="w-24" /> : actions}
        </PageBreadcrumbsActions>
      }
    >
      <BreadcrumbList className="flex-1 min-w-0 flex-nowrap [&_li]:text-xs">
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link to="/project/$ref/integrations" params={{ ref }}>
              Integrations
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="block min-w-0 truncate">
            {isLoading ? <ShimmeringLoader className="w-24" /> : title}
          </BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </PageBreadcrumbs>
  )
}
