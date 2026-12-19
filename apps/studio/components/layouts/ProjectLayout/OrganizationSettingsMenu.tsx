import { getRouteApi, useLocation } from '@tanstack/react-router'
import { useFlag } from 'common'

import {
  generateOrganizationSettingsSections,
  normalizeOrganizationSettingsPath,
} from './OrganizationSettingsLayout'
import { useIsPlatformWebhooksEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { SubMenu } from '@/components/ui/ProductMenu/SubMenu'
import { useOptionalOrganizationSlug } from '@/hooks/misc/routeParams'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'

export interface OrganizationSettingsMenuProps {
  onCloseSheet?: () => void
}

const rootRouteApi = getRouteApi('__root__')

export function OrganizationSettingsMenu({ onCloseSheet }: OrganizationSettingsMenuProps) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const slug = useOptionalOrganizationSlug()
  const orgSlug = rootRouteApi.useSearch({ select: (s) => s.orgSlug })
  const organizationSlug = slug ?? orgSlug ?? ''

  const currentPath = normalizeOrganizationSettingsPath(pathname)
  const showPlatformWebhooks = useIsPlatformWebhooksEnabled()
  const showPrivateApps = useFlag('privateApps')

  const {
    organizationShowSsoSettings: showSsoSettings,
    organizationShowSecuritySettings: showSecuritySettings,
    organizationShowLegalDocuments: showLegalDocuments,
  } = useIsFeatureEnabled([
    'organization:show_sso_settings',
    'organization:show_security_settings',
    'organization:show_legal_documents',
  ])

  const sections = generateOrganizationSettingsSections({
    slug: organizationSlug,
    currentPath,
    showSecuritySettings: showSecuritySettings,
    showSsoSettings,
    showLegalDocuments,
    showPlatformWebhooks,
    showPrivateApps,
  })

  const page = currentPath.split('/').filter(Boolean).pop()

  return <SubMenu sections={sections} page={page} onItemClick={onCloseSheet} />
}
