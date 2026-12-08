import { useNavigate } from '@tanstack/react-router'
import { FeatureFlagContext, useFlag, useParams } from 'common'
import { useContext, useEffect, useMemo, type PropsWithChildren } from 'react'
import { Badge } from 'ui'

import { ProjectLayout } from '../ProjectLayout'
import { ComputeUpgradeState } from '@/components/interfaces/Compute/ComputeUpgradeState'
import { NoPermission } from '@/components/ui/NoPermission'
import { ProductMenu } from '@/components/ui/ProductMenu'
import type { ProductMenuGroup } from '@/components/ui/ProductMenu/ProductMenu.types'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { withAuth } from '@/hooks/misc/withAuth'
import { PRODUCT_NAME } from '@/lib/constants/compute'
import { PROJECT_TYPES } from '@/lib/project-types/project-types'

const useGenerateComputeMenu = (): ProductMenuGroup[] => {
  const { ref: projectRef = 'default' } = useParams()
  return useMemo(
    () => [
      {
        title: 'Manage',
        items: [
          {
            name: PRODUCT_NAME,
            key: 'main',
            pages: ['', '$name'],
            url: `/project/${projectRef}/compute`,
            items: [],
          },
          {
            name: 'Secrets',
            key: 'secrets',
            url: `/project/${projectRef}/compute/secrets`,
            items: [],
          },
        ],
      },
    ],
    [projectRef]
  )
}

export const ComputeProductMenu = () => {
  const routePattern = useRoutePattern()
  const page = routePattern.split('/')[4]
  const menu = useGenerateComputeMenu()
  return <ProductMenu page={page} menu={menu} />
}

interface ComputeLayoutProps {
  title?: string
}

const ComputeLayoutContent = ({ children, title }: PropsWithChildren<ComputeLayoutProps>) => {
  const navigate = useNavigate()
  const { ref: projectRef } = useParams()
  const { hasLoaded } = useContext(FeatureFlagContext)
  const computeEnabled = useFlag('compute')
  // The v2 compute routes require the FGA workers_read permission, which shared-types does not
  // expose yet; they reuse the Edge Functions OAuth scope, so gate on the same product here.
  const { isLoading: isLoadingPermissions, can: canReadCompute } = useAsyncCheckPermissionsV2(
    FGA_PERMISSIONS.PROJECT.WORKERS_READ
  )

  useEffect(() => {
    if (hasLoaded && !computeEnabled && projectRef) {
      void navigate({ to: '/project/$ref', params: { ref: projectRef }, replace: true })
    }
  }, [navigate, hasLoaded, computeEnabled, projectRef])

  const { isSupported, isPending: isProjectTypePending } = useProjectCapability('compute')
  const { projectType } = useSelectedProjectType()
  const upgradeTypeId = projectType.graduatesTo

  if (!computeEnabled) return null

  if (isLoadingPermissions || isProjectTypePending) {
    return (
      <ProjectLayout
        isLoading
        product={PRODUCT_NAME}
        browserTitle={{ entity: PRODUCT_NAME, section: title }}
      />
    )
  }

  // A type that upgrades into Compute keeps the page and leads to the upgrade instead
  if (!isSupported && upgradeTypeId !== undefined && projectRef) {
    return (
      <ProjectLayout
        product={PRODUCT_NAME}
        isBlocking={false}
        browserTitle={{ entity: PRODUCT_NAME }}
      >
        <ComputeUpgradeState
          projectRef={projectRef}
          upgradeLabel={PROJECT_TYPES[upgradeTypeId].label}
        />
      </ProjectLayout>
    )
  }

  return (
    <ProjectLayout
      product={PRODUCT_NAME}
      productMenuBadge={<Badge variant="warning">Private Alpha</Badge>}
      productMenu={<ComputeProductMenu />}
      isBlocking={false}
      browserTitle={{ entity: PRODUCT_NAME, section: title }}
    >
      {canReadCompute ? (
        children
      ) : (
        <NoPermission isFullPage resourceText="view this project's compute instances" />
      )}
    </ProjectLayout>
  )
}

export const ComputeLayout = withAuth(ComputeLayoutContent)
