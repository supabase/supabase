import { useFlag, useParams } from 'common'
import { ArrowUpRightIcon } from 'lucide-react'

import { useIsPlatformWebhooksEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { getInfrastructurePath } from '@/components/interfaces/Settings/Infrastructure/Infrastructure.utils'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM, PROJECT_STATUS } from '@/lib/constants'
import { isCapabilityHidden, type ProjectCapability } from '@/lib/project-types/project-types'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'

const SETTINGS_KEY_CAPABILITIES: Partial<Record<string, ProjectCapability>> = {
  infrastructure: 'infrastructure',
  addons: 'addons',
  'log-drains': 'logDrains',
}

/**
 * Settings for a lightweight project: the project, its keys, and how its users sign in. The API
 * itself has a page of its own in the rail. The Auth
 * configuration pages sit here because a lightweight project has no Authentication section.
 */
const generateLightweightSettingsMenu = (ref?: string, orgSlug?: string) => [
  {
    title: 'Project',
    items: [
      { name: 'General', key: 'general', url: `/project/${ref}/settings/general`, items: [] },
      { name: 'API Keys', key: 'api-keys', url: `/project/${ref}/settings/api-keys`, items: [] },
    ],
  },
  {
    title: 'Authentication',
    items: [
      {
        name: 'Sign In / Providers',
        key: 'providers',
        url: `/project/${ref}/auth/providers`,
        items: [],
      },
      {
        name: 'URL Configuration',
        key: 'url-configuration',
        url: `/project/${ref}/auth/url-configuration`,
        items: [],
      },
      {
        name: 'Email Templates',
        key: 'templates',
        url: `/project/${ref}/auth/templates`,
        items: [],
      },
      { name: 'SMTP', key: 'smtp', url: `/project/${ref}/auth/smtp`, items: [] },
      { name: 'Multi-Factor', key: 'mfa', url: `/project/${ref}/auth/mfa`, items: [] },
    ],
  },
  {
    title: 'Billing',
    items: [
      {
        name: 'Usage',
        key: 'usage',
        url: `/org/${orgSlug}/usage?projectRef=${ref}`,
        items: [],
        rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
      },
    ],
  },
]

export const useGenerateSettingsMenu = () => {
  const { ref } = useParams()
  const { data: organization } = useSelectedOrganizationQuery()
  const { projectType } = useSelectedProjectType()
  const menu = useGenerateSettingsMenuForAllTypes()

  if (projectType.shell === 'lightweight') {
    return generateLightweightSettingsMenu(ref, organization?.slug)
  }

  return menu.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const capability = SETTINGS_KEY_CAPABILITIES[item.key]
      return capability === undefined || !isCapabilityHidden(projectType.id, capability)
    }),
  }))
}

const useGenerateSettingsMenuForAllTypes = () => {
  const { ref } = useParams()
  const { data: project, isPending } = useSelectedProjectQuery()
  const { data: organization } = useSelectedOrganizationQuery()
  const showDashboardPreferences = useFlag('dashboardPreferences')
  const showConfigDrift = useFlag('ConfigDrift') && IS_PLATFORM

  const platformWebhooksEnabled = useIsPlatformWebhooksEnabled()

  const {
    projectSettingsLegacyJwtKeys: legacyJwtKeysEnabled,
    billingAll: billingEnabled,
    logsAll,
    projectSettingsLogDrains,
  } = useIsFeatureEnabled([
    'project_settings:legacy_jwt_keys',
    'billing:all',
    'logs:all',
    'project_settings:log_drains',
  ])

  // Log drains rely on the analytics backend (gated by logs:all) and on the dedicated
  // log_drains flag. Keep this in sync with ProjectSettings.Commands.tsx.
  const showLogDrains = logsAll && projectSettingsLogDrains

  const isProjectActive = project?.status === PROJECT_STATUS.ACTIVE_HEALTHY

  if (!IS_PLATFORM) {
    return [
      {
        title: 'Configuration',
        items: [
          {
            name: 'General',
            key: 'general',
            url: `/project/${ref}/settings/general`,
            items: [],
          },
          {
            name: 'API Keys',
            key: 'api-keys',
            url: `/project/${ref}/settings/api-keys`,
            items: [],
          },
          {
            name: 'JWT Keys',
            key: 'jwt',
            url: legacyJwtKeysEnabled
              ? `/project/${ref}/settings/jwt`
              : `/project/${ref}/settings/jwt/signing-keys`,
            items: [],
          },
          ...(showLogDrains
            ? [
                {
                  name: `Log Drains`,
                  key: `log-drains`,
                  url: `/project/${ref}/settings/log-drains`,
                  items: [],
                  shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_LOG_DRAINS,
                },
              ]
            : []),
        ],
      },
      {
        title: 'Integrations',
        items: [
          {
            name: 'Data API',
            key: 'api',
            url: `/project/${ref}/integrations/data_api/overview`,
            items: [],
            rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
          },
          {
            name: 'Vault',
            key: 'vault',
            url: `/project/${ref}/integrations/vault/overview`,
            items: [],
            rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
            label: 'Beta',
          },
        ],
      },
    ]
  }

  return [
    {
      title: 'Configuration',
      items: [
        {
          name: 'General',
          key: 'general',
          url: `/project/${ref}/settings/general`,
          items: [],
          shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_GENERAL,
        },
        ...(showConfigDrift
          ? [
              {
                name: 'Code configuration',
                key: 'code-configuration',
                url: `/project/${ref}/settings/code-configuration`,
                items: [],
              },
            ]
          : []),
        {
          name: 'Infrastructure',
          key: 'infrastructure',
          url: getInfrastructurePath(ref),
          items: [],
          disabled: !isProjectActive,
          isLoading: isPending,
          shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_INFRASTRUCTURE,
        },

        {
          name: 'Integrations',
          key: 'integrations',
          url: `/project/${ref}/settings/integrations`,
          items: [],
          disabled: !isProjectActive,
          isLoading: isPending,
          shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_INTEGRATIONS,
        },
        ...(platformWebhooksEnabled
          ? [
              {
                name: 'Webhooks',
                key: 'webhooks',
                url: `/project/${ref}/settings/webhooks`,
                items: [],
                disabled: !isProjectActive,
                isLoading: isPending,
                shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_WEBHOOKS,
              },
            ]
          : []),

        {
          name: 'API Keys',
          key: 'api-keys',
          url: `/project/${ref}/settings/api-keys`,
          items: [],
          disabled: !isProjectActive,
          isLoading: isPending,
          shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_API_KEYS,
        },
        {
          name: 'JWT Keys',
          key: 'jwt',
          url: legacyJwtKeysEnabled
            ? `/project/${ref}/settings/jwt`
            : `/project/${ref}/settings/jwt/signing-keys`,
          items: [],
          disabled: !isProjectActive,
          isLoading: isPending,
          shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_JWT_KEYS,
        },

        ...(showLogDrains
          ? [
              {
                name: `Log Drains`,
                key: `log-drains`,
                url: `/project/${ref}/settings/log-drains`,
                items: [],
                disabled: !isProjectActive,
                isLoading: isPending,
                shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_LOG_DRAINS,
              },
            ]
          : []),
        {
          name: 'Add-ons',
          key: 'addons',
          url: `/project/${ref}/settings/addons`,
          items: [],
          shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_ADDONS,
        },
        ...(showDashboardPreferences
          ? [
              {
                name: 'Dashboard',
                key: 'dashboard',
                url: `/project/${ref}/settings/dashboard`,
                items: [],
                shortcutId: SHORTCUT_IDS.NAV_PROJECT_SETTINGS_DASHBOARD,
              },
            ]
          : []),
      ],
    },
    {
      title: 'Integrations',
      items: [
        {
          name: 'Data API',
          key: 'api',
          url: `/project/${ref}/integrations/data_api/overview`,
          items: [],
          rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
          disabled: !isProjectActive,
          isLoading: isPending,
        },
        {
          name: 'Vault',
          key: 'vault',
          url: `/project/${ref}/integrations/vault/overview`,
          items: [],
          rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
          label: 'Beta',
          disabled: !isProjectActive,
          isLoading: isPending,
        },
      ],
    },
    {
      title: 'Billing',
      items: [
        ...(billingEnabled
          ? [
              {
                name: 'Subscription',
                key: 'subscription',
                url: `/org/${organization?.slug}/billing`,
                items: [],
                rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
              },
            ]
          : []),
        {
          name: 'Usage',
          key: 'usage',
          url: `/org/${organization?.slug}/usage?projectRef=${ref}`,
          items: [],
          rightIcon: <ArrowUpRightIcon strokeWidth={1} className="h-4 w-4" />,
        },
      ],
    },
  ]
}
