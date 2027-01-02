import { useFlag } from 'common'
import type { CommandOptions, ICommand } from 'ui-patterns/CommandMenu'
import { useRegisterCommands, useSetCommandMenuOpen } from 'ui-patterns/CommandMenu'
import { IRouteCommand } from 'ui-patterns/CommandMenu/internal/types'

import { COMMAND_MENU_SECTIONS } from '@/components/interfaces/App/CommandMenu/CommandMenu.utils'
import { useIsPlatformWebhooksEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { useOpenConnectSheet } from '@/components/interfaces/ConnectSheet/useOpenConnectSheet'
import { useIsDiskConfigurationSupported } from '@/components/interfaces/DiskManagement/useIsDiskConfigurationSupported'
import { useOptionalOrganizationSlug, useOptionalProjectRef } from '@/hooks/misc/routeParams'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { IS_PLATFORM } from '@/lib/constants'

export function useProjectSettingsGotoCommands(options?: CommandOptions) {
  const openConnectSheet = useOpenConnectSheet()
  const setIsOpen = useSetCommandMenuOpen()
  const projectRef = useOptionalProjectRef()
  const ref = projectRef || '_'
  const isProjectRoute = !!projectRef
  const slug = useOptionalOrganizationSlug()
  const platformWebhooksEnabled = useIsPlatformWebhooksEnabled()
  const showConfigDrift = useFlag('ConfigDrift')
  const hasOrgSlug = typeof slug === 'string' && slug.length > 0 && slug !== '_'
  const isDiskConfigSupported = useIsDiskConfigurationSupported()

  const {
    logsAll,
    projectSettingsLogDrains,
    projectSettingsCustomDomains,
    authenticationSignInProviders,
    infrastructureReadReplicas,
    projectAddonsDedicatedIpv4Address,
  } = useIsFeatureEnabled([
    'logs:all',
    'project_settings:log_drains',
    'project_settings:custom_domains',
    'authentication:sign_in_providers',
    'infrastructure:read_replicas',
    'project_addons:dedicated_ipv4_address',
  ])

  // Log drains depend on the analytics backend, gated by logs:all (see SettingsMenu.utils).
  const showLogDrains = logsAll && projectSettingsLogDrains

  useRegisterCommands(
    COMMAND_MENU_SECTIONS.NAVIGATE,
    [
      {
        id: 'nav-project-settings-add-ons',
        name: 'Add-ons',
        keywords: ['addons', 'add ons', 'add on', 'add-on'],
        route: `/project/${ref}/settings/addons`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-infrastructure',
        name: 'Infrastructure',
        route: `/project/${ref}/settings/infrastructure`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-compute-size',
        name: 'Compute size',
        keywords: ['compute', 'instance size', 'cpu', 'memory', 'ram', 'upgrade compute'],
        route: `/project/${ref}/settings/infrastructure#compute`,
        defaultHidden: true,
      },
      ...(infrastructureReadReplicas
        ? [
            {
              id: 'nav-project-settings-read-replicas',
              name: 'Read replicas',
              keywords: ['replica', 'replicas', 'read replica', 'replication', 'multi region'],
              route: `/project/${ref}/settings/infrastructure#read-replicas`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
      ...(isDiskConfigSupported
        ? [
            {
              id: 'nav-project-settings-advanced-disk',
              name: 'Advanced disk',
              keywords: ['disk', 'iops', 'throughput', 'disk size', 'disk performance'],
              route: `/project/${ref}/settings/infrastructure#advanced`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
      ...(projectAddonsDedicatedIpv4Address
        ? [
            {
              id: 'nav-project-settings-dedicated-ipv4',
              name: 'Dedicated IPv4 address',
              keywords: ['ipv4', 'ip address', 'static ip', 'dedicated ip'],
              route: `/project/${ref}/settings/addons?panel=ipv4`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
      {
        id: 'nav-project-settings-general',
        name: 'General settings',
        route: `/project/${ref}/settings/general`,
        defaultHidden: true,
      },
      ...(IS_PLATFORM
        ? [
            {
              id: 'nav-project-settings-service-versions',
              name: 'Service Versions',
              keywords: ['service versions', 'upgrade project', 'Postgres'],
              route: `/project/${ref}/settings/service-versions`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
      ...(IS_PLATFORM && showConfigDrift
        ? [
            {
              id: 'nav-project-settings-code-configuration',
              name: 'Code configuration',
              route: `/project/${ref}/settings/code-configuration`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
      {
        id: 'nav-project-settings-database',
        name: 'Database settings',
        route: `/project/${ref}/database/settings`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-auth',
        name: 'Auth settings',
        route: authenticationSignInProviders
          ? `/project/${ref}/auth/providers`
          : `/project/${ref}/database/policies`,
        defaultHidden: true,
      },
      ...(platformWebhooksEnabled
        ? [
            {
              id: 'nav-project-settings-webhooks',
              name: 'Project webhooks',
              route: `/project/${ref}/settings/webhooks`,
              defaultHidden: true,
            } as IRouteCommand,
            ...(hasOrgSlug
              ? [
                  {
                    id: 'nav-organization-settings-webhooks',
                    name: 'Organization Webhooks',
                    route: `/org/${slug}/webhooks`,
                    defaultHidden: true,
                  } as IRouteCommand,
                ]
              : []),
          ]
        : []),
      {
        id: 'nav-project-settings-api',
        name: 'API settings',
        route: `/project/${ref}/integrations/data_api/settings`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-integration',
        name: 'Project Integrations',
        keywords: [
          'Branch integration',
          'Vercel integration',
          'GitHub integration',
          'AWS PrivateLink',
        ],
        route: `/project/${ref}/settings/integrations`,
      },
      {
        id: 'nav-project-settings-storage',
        name: 'Storage settings',
        route: `/project/${ref}/storage/settings`,
        defaultHidden: true,
      },
      ...(projectSettingsCustomDomains
        ? [
            {
              id: 'nav-project-settings-custom-domains',
              name: 'Custom domains',
              keywords: ['custom domain', 'domain', 'vanity domain', 'cname'],
              route: `/project/${ref}/settings/general#custom-domains`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
      {
        id: 'nav-project-settings-restart-project',
        name: 'Project availability',
        keywords: ['restart project', 'pause project', 'resume project'],
        route: `/project/${ref}/settings/general#restart-project`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-pause-project',
        name: 'Pause project',
        route: `/project/${ref}/settings/general#pause-project`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-transfer-project',
        name: 'Transfer project',
        route: `/project/${ref}/settings/general#transfer-project`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-delete-project',
        name: 'Delete project',
        route: `/project/${ref}/settings/general#delete-project`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-database-password',
        name: 'Database password',
        route: `/project/${ref}/database/settings#database-password`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-reset-database-password',
        name: 'Reset database password',
        route: `/project/${ref}/database/settings#database-password`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-connection-string',
        name: 'Connection string',
        ...(isProjectRoute
          ? {
              action: () => {
                openConnectSheet()
                setIsOpen(false)
              },
            }
          : { route: `/project/${ref}?showConnect=true` }),
        defaultHidden: true,
      } as ICommand,
      {
        id: 'nav-project-settings-connection-pooling',
        name: 'Connection pooling',
        route: `/project/${ref}/database/settings#connection-pooler`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-ssl-configuration',
        name: 'SSL configuration',
        route: `/project/${ref}/database/settings#ssl-configuration`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-network-restrictions',
        name: 'Network restrictions',
        route: `/project/${ref}/database/settings#network-restrictions`,
        defaultHidden: true,
      },
      {
        id: 'nav-project-settings-banned-ips',
        name: 'Banned IPs',
        route: `/project/${ref}/database/settings#banned-ips`,
        defaultHidden: true,
      },
      ...(showLogDrains
        ? [
            {
              id: 'nav-project-settings-log-drains',
              name: 'Log drains',
              keywords: ['log drain', 'export logs', 'logs export'],
              route: `/project/${ref}/settings/log-drains`,
              defaultHidden: true,
            } as IRouteCommand,
          ]
        : []),
    ],
    {
      ...options,
      deps: [
        platformWebhooksEnabled,
        showLogDrains,
        showConfigDrift,
        projectSettingsCustomDomains,
        infrastructureReadReplicas,
        projectAddonsDedicatedIpv4Address,
        isDiskConfigSupported,
        isProjectRoute,
        ref,
        slug,
      ],
    }
  )
}
