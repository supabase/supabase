import { useParams } from '@tanstack/react-router'
import { FeatureFlagProvider, getFlags } from 'common'
import { useCallback, type ComponentProps } from 'react'

import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedOrganizationCreatedAtQuery } from '@/hooks/misc/useSelectedOrganizationCreatedAt'
import { toUnixSecondsString } from '@/lib/configcat-attributes'
import { IS_PLATFORM, useDefaultProvider } from '@/lib/constants'

export const FeatureFlagProviderWithOrgContext = ({
  children,
  ...props
}: ComponentProps<typeof FeatureFlagProvider>) => {
  const { data: selectedOrganization } = useSelectedOrganizationQuery({ enabled: IS_PLATFORM })
  const { data: organizationCreatedAt } = useSelectedOrganizationCreatedAtQuery()
  const projectRef = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const routeOrgSlug = useParams({ strict: false, shouldThrow: false, select: (p) => p?.slug })
  const cloudProvider = useDefaultProvider()

  const getConfigCatFlags = useCallback(
    (userEmail?: string) => {
      const customAttributes: Record<string, string> = {}
      if (cloudProvider) customAttributes.cloud_provider = cloudProvider
      if (selectedOrganization?.plan?.id) customAttributes.plan = selectedOrganization.plan.id
      if (selectedOrganization?.slug) customAttributes.organization_slug = selectedOrganization.slug
      const createdAtUnixSeconds = toUnixSecondsString(organizationCreatedAt)
      if (createdAtUnixSeconds) customAttributes.organization_created_at = createdAtUnixSeconds
      return getFlags(userEmail, customAttributes)
    },
    [
      cloudProvider,
      selectedOrganization?.plan?.id,
      selectedOrganization?.slug,
      organizationCreatedAt,
    ]
  )

  return (
    <FeatureFlagProvider
      {...props}
      getConfigCatFlags={getConfigCatFlags}
      organizationSlug={selectedOrganization?.slug ?? routeOrgSlug}
      projectRef={projectRef}
    >
      {children}
    </FeatureFlagProvider>
  )
}
