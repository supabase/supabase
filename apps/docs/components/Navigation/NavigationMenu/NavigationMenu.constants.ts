// End of third-party imports

import { isFeatureEnabled } from 'common/enabled-features'

import type { NavMenuConstant } from '../Navigation.types'
import {
  guiQuickstarts,
  NativeMobileLoginItems,
  ormQuickstarts,
  PhoneLoginsItems,
  SocialSignInItems,
} from './menus/shared'

const {
  authenticationShowProviders: allAuthProvidersEnabled,
  billingAll: billingEnabled,
  docsAuthArchitecture: authArchitectureEnabled,
  docsAuthConfiguration: authConfigurationEnabled,
  docsAuthFlows: authFlowsEnabled,
  docsAuthFullSecurity: authFullSecurityEnabled,
  docsCompliance: complianceEnabled,
  docsContribution: contributionEnabled,
  docsFdw: fdwEnabled,
  docsFrameworkQuickstarts: frameworkQuickstartsEnabled,
  docsFullPlatform: fullPlatformEnabled,
  docsLocalDevelopment: localDevelopmentEnabled,
  docsMobileTutorials: mobileTutorialsEnabled,
  docsPgtap: pgTapEnabled,
  docsProductionChecklist: productionChecklistEnabled,
  'docsSelf-hosting': selfHostingEnabled,
  docsWebApps: webAppsEnabled,
  integrationsPartners: integrationsEnabled,
  sdkCsharp: sdkCsharpEnabled,
  sdkDart: sdkDartEnabled,
  sdkKotlin: sdkKotlinEnabled,
  sdkPython: sdkPythonEnabled,
  sdkSwift: sdkSwiftEnabled,
  docsAgentPlugin: agentPluginEnabled,
  docsAgentSkills: agentSkillsEnabled,
  docsPrompts: promptsEnabled,
} = isFeatureEnabled([
  'authentication:show_providers',
  'billing:all',
  'docs:auth_architecture',
  'docs:auth_configuration',
  'docs:auth_flows',
  'docs:auth_full_security',
  'docs:compliance',
  'docs:contribution',
  'docs:fdw',
  'docs:framework_quickstarts',
  'docs:full_platform',
  'docs:local_development',
  'docs:mobile_tutorials',
  'docs:pgtap',
  'docs:production_checklist',
  'docs:self-hosting',
  'docs:web_apps',
  'integrations:partners',
  'sdk:csharp',
  'sdk:dart',
  'sdk:kotlin',
  'sdk:python',
  'sdk:swift',
  'docs:agent_plugin',
  'docs:agent_skills',
  'docs:prompts',
])

const aiToolsEnabled = true

const jsOnly =
  !sdkCsharpEnabled && !sdkDartEnabled && !sdkKotlinEnabled && !sdkPythonEnabled && !sdkSwiftEnabled

export {
  guiQuickstarts,
  NativeMobileLoginItems,
  ormQuickstarts,
  PhoneLoginsItems,
  SocialSignInItems,
  vectorIndexItems,
} from './menus/shared'
// Each menu export name is the menu ID that a guide URL prefix resolves to.
export { ai } from './menus/ai'
export { aiTools as ai_tools } from './menus/aiTools'
export { apis as api, apis as graphql } from './menus/apis'
export { auth } from './menus/auth'
export { cronAndQueues as cron, cronAndQueues as queues } from './menus/cronAndQueues'
export { database } from './menus/database'
export { deployment } from './menus/deployment'
export { functions } from './menus/functions'
export { iac } from './menus/iac'
export { integrations } from './menus/integrations'
export { localDevelopment as local_development } from './menus/localDevelopment'
export {
  runAndManage as platform,
  runAndManage as security,
  runAndManage as telemetry,
} from './menus/runAndManage'
export { realtime } from './menus/realtime'
export { selfHosting as self_hosting } from './menus/selfHosting'
export { start as gettingstarted } from './menus/start'
export { storage } from './menus/storage'
export { GLOBAL_MENU_ITEMS } from './menus/topNav'

export const contributing: NavMenuConstant = {
  icon: 'contributing',
  title: 'Contributing',
  url: '/contributing',
  enabled: contributionEnabled,
  items: [{ name: 'Overview', url: '/contributing' }],
}

export const resources: NavMenuConstant = {
  icon: 'resources',
  title: 'Resources',
  url: '/guides/resources',
  items: [{ name: 'Glossary', url: '/guides/resources/glossary' }],
}

export const reference = {
  title: 'API Reference',
  icon: 'reference',
  items: [
    {
      name: 'Client libraries',
      items: [
        {
          name: 'supabase-js',
          url: '/reference/javascript/start',
          level: 'reference_javascript',
          icon: '/img/icons/menu/reference-javascript' as `/${string}`,
        },
        {
          name: 'supabase-dart',
          url: '/reference/dart/start',
          level: 'reference_dart',
          icon: '/img/icons/menu/reference-dart' as `/${string}`,
          enabled: sdkDartEnabled,
        },
        {
          name: 'supabase-csharp',
          url: '/reference/csharp/start',
          level: 'reference_csharp',
          icon: '/img/icons/menu/reference-csharp' as `/${string}`,
          enabled: sdkCsharpEnabled,
        },
        {
          name: 'supabase-python',
          url: '/reference/python/start',
          level: 'reference_python',
          icon: '/img/icons/menu/reference-python' as `/${string}`,
          enabled: sdkPythonEnabled,
        },
        {
          name: 'supabase-swift',
          url: '/reference/swift/start',
          level: 'reference_swift',
          items: [],
          icon: '/img/icons/menu/reference-swift' as `/${string}`,
          enabled: sdkSwiftEnabled,
        },
        {
          name: 'supabase-kt',
          url: '/reference/kotlin/start',
          level: 'reference_kotlin',
          items: [],
          icon: '/img/icons/menu/reference-kotlin' as `/${string}`,
          enabled: sdkKotlinEnabled,
        },
      ],
    },
    {
      name: 'Other tools',
      items: [
        {
          name: 'Supabase CLI',
          url: '/reference/cli/start',
          icon: '/img/icons/menu/reference-cli' as `/${string}`,
        },
        {
          name: 'Management API',
          url: '/reference/api/introduction',
          icon: '/img/icons/menu/reference-api' as `/${string}`,
        },
      ],
    },
  ],
}

export const reference_javascript_v1 = {
  icon: 'reference-javascript',
  title: 'JavaScript',
  url: '/guides/reference/javascript',
  parent: '/reference',
  pkg: {
    name: '@supabase/supabase-js',
    repo: 'https://github.com/supabase/supabase-js',
  },
}

export const reference_javascript_v2 = {
  icon: 'reference-javascript',
  title: 'JavaScript',
  url: '/guides/reference/javascript',
  parent: '/reference',
  pkg: {
    name: '@supabase/supabase-js',
    repo: 'https://github.com/supabase/supabase-js',
  },
}

export const reference_server_v1 = {
  icon: 'reference-javascript',
  title: 'Server',
  url: '/reference/server',
  parent: '/reference',
  pkg: {
    name: '@supabase/server',
    repo: 'https://github.com/supabase/server',
  },
}

export const reference_middleware_v1 = {
  icon: 'reference-javascript',
  title: 'Middleware',
  url: '/reference/middleware',
  parent: '/reference',
  pkg: {
    name: '@supabase/middleware',
    repo: 'https://github.com/supabase/middleware',
  },
}

export const reference_tanstack_db_v1 = {
  icon: 'reference-javascript',
  title: 'TanStack DB',
  url: '/reference/tanstack_db',
  parent: '/reference',
  pkg: {
    name: '@supabase-labs/tanstack-db',
    repo: 'https://github.com/supabase/tanstack-db',
  },
}

// TODO: How to?
export const reference_dart_v1 = {
  icon: 'reference-dart',
  title: 'Flutter',
  url: '/guides/reference/dart',
  parent: '/reference',
  pkg: {
    name: 'supabase_flutter',
    repo: 'https://github.com/supabase/supabase-flutter',
  },
}

export const reference_dart_v2 = {
  icon: 'reference-dart',
  title: 'Flutter',
  url: '/guides/reference/dart',
  parent: '/reference',
  pkg: {
    name: 'supabase_flutter',
    repo: 'https://github.com/supabase/supabase-flutter',
  },
}

export const reference_csharp_v0 = {
  icon: 'reference-csharp',
  title: 'C#',
  url: 'guides/reference/csharp',
  parent: '/reference',
  pkg: {
    name: 'supabase',
    repo: 'https://github.com/supabase/supabase-csharp',
  },
}

export const reference_csharp_v1 = {
  icon: 'reference-csharp',
  title: 'C#',
  url: 'guides/reference/csharp',
  parent: '/reference',
  pkg: {
    name: 'supabase',
    repo: 'https://github.com/supabase/supabase-csharp',
  },
}

export const reference_csharp_v8 = {
  icon: 'reference-csharp',
  title: 'C#',
  url: 'guides/reference/csharp',
  parent: '/reference',
  pkg: {
    name: 'supabase',
    repo: 'https://github.com/supabase/supabase-csharp',
  },
}

export const reference_python_v2 = {
  icon: 'reference-python',
  title: 'Python',
  url: '/guides/reference/python',
  parent: '/reference',
  pkg: {
    name: 'supabase-py',
    repo: 'https://github.com/supabase/supabase-py',
  },
}

export const reference_swift_v1 = {
  icon: 'reference-swift',
  title: 'swift',
  url: 'guides/reference/swift',
  parent: '/reference',
  pkg: {
    name: 'supabase-swift',
    repo: 'https://github.com/supabase/supabase-swift',
  },
}

export const reference_swift_v2 = {
  icon: 'reference-swift',
  title: 'swift',
  url: 'guides/reference/swift',
  parent: '/reference',
  pkg: {
    name: 'supabase-swift',
    repo: 'https://github.com/supabase/supabase-swift',
  },
}

export const reference_swift_v3 = {
  icon: 'reference-swift',
  title: 'swift',
  url: 'guides/reference/swift',
  parent: '/reference',
  pkg: {
    name: 'supabase-swift',
    repo: 'https://github.com/supabase/supabase-swift',
  },
}

export const reference_kotlin_v1 = {
  icon: 'reference-kotlin',
  title: 'kotlin',
  url: 'guides/reference/kotlin',
  parent: '/reference',
  pkg: {
    name: '@supabase-community/supabase-kt',
    repo: 'https://github.com/supabase-community/supabase-kt',
  },
}

export const reference_kotlin_v2 = {
  icon: 'reference-kotlin',
  title: 'kotlin',
  url: 'guides/reference/kotlin',
  parent: '/reference',
  pkg: {
    name: '@supabase-community/supabase-kt',
    repo: 'https://github.com/supabase-community/supabase-kt',
  },
}

export const reference_kotlin_v3 = {
  icon: 'reference-kotlin',
  title: 'kotlin',
  url: 'guides/reference/kotlin',
  parent: '/reference',
  pkg: {
    name: '@supabase-community/supabase-kt',
    repo: 'https://github.com/supabase-community/supabase-kt',
  },
}

export const reference_kotlin_v4 = {
  icon: 'reference-kotlin',
  title: 'kotlin',
  url: 'guides/reference/kotlin',
  parent: '/reference',
  pkg: {
    name: 'supabase-kt',
    repo: 'https://github.com/supabase/supabase-kt',
  },
}

export const reference_cli = {
  icon: 'reference-cli',
  title: 'Supabase CLI',
  url: '/guides/reference/cli',
  parent: '/',
  pkg: {
    name: 'supabase',
    repo: 'https://github.com/supabase/cli',
  },
}
export const reference_api = {
  icon: 'reference-api',
  title: 'Management API',
  url: '/guides/reference/api',
  parent: '/reference',
}

export const reference_self_hosting_auth = {
  icon: 'self-hosting',
  title: 'Self-Hosting Auth',
  url: '/guides/reference/self-hosting/auth',
  parent: '/reference',
}

export const reference_self_hosting_storage = {
  icon: 'self-hosting',
  title: 'Self-Hosting Storage',
  url: '/guides/reference/self-hosting/storage',
  parent: '/reference',
}

export const reference_self_hosting_realtime = {
  icon: 'self-hosting',
  title: 'Self-Hosting Realtime',
  url: '/guides/reference/self-hosting/realtime',
  parent: '/reference',
}

export const reference_self_hosting_analytics = {
  icon: 'reference-analytics',
  title: 'Self-Hosting Analytics',
  url: '/guides/reference/self-hosting/analytics',
  parent: '/reference',
}

export const reference_self_hosting_functions = {
  icon: 'reference-functions',
  title: 'Self-Hosting Functions',
  url: '/guides/reference/self-hosting/functions',
  parent: '/reference',
}

export const references = [
  {
    label: 'Client libraries',
    items: [
      {
        label: 'supabase-js',
        versions: ['v2', 'v1'],
        description: 'something about the reference',
        icon: '/docs/img/icons/javascript-icon.svg',
        url: '/reference/javascript/start',
      },
      {
        label: 'supabase-py',
        description: 'something about the reference',
        icon: '/docs/img/icons/python-icon.svg',
        url: '/reference/python/start',
        enabled: sdkPythonEnabled,
      },
      {
        label: 'supabase-dart',
        versions: ['v1', 'v0'],
        description: 'something about the reference',
        icon: '/docs/img/icons/dart-icon.svg',
        url: '/reference/dart/start',
        enabled: sdkDartEnabled,
      },
      {
        label: 'supabase-csharp',
        versions: ['v0'],
        description: 'something about the reference',
        icon: '/docs/img/icons/c-sharp-icon.svg',
        url: '/reference/csharp/start',
        enabled: sdkCsharpEnabled,
      },
      {
        label: 'supabase-swift',
        versions: ['v2', 'v1'],
        description: 'something about the reference',
        icon: '/docs/img/icons/swift-icon.svg',
        url: '/reference/swift/start',
        enabled: sdkSwiftEnabled,
      },
      {
        label: 'supabase-kt',
        versions: ['v3', 'v2', 'v1'],
        description: 'something about the reference',
        icon: '/docs/img/icons/kotlin-icon.svg',
        url: '/reference/kotlin/start',
        enabled: sdkKotlinEnabled,
      },
    ],
  },
  {
    label: 'Platform Tools',
    items: [
      {
        label: 'CLI',
        description: 'something about the reference',
        icon: '/docs/img/icons/cli-icon.svg',
        url: '/reference/cli/start',
      },
      {
        label: 'Management API',
        description: 'something about the reference',
        icon: '/docs/img/icons/api-icon.svg',
        url: '/reference/api/introduction',
      },
    ],
  },
  {
    label: 'Self-Hosting',
    items: [
      {
        label: 'Auth server',
        description: 'something about the reference',
        icon: '/docs/img/icons/menu/auth.svg',
        url: '/reference/auth/start',
      },
      {
        label: 'Storage server',
        description: 'something about the reference',
        icon: '/docs/img/icons/menu/storage.svg',
        url: '/reference/storage/start',
      },
      {
        label: 'Realtime server',
        description: 'something about the reference',
        icon: '/docs/img/icons/menu/realtime.svg',
        url: '/reference/realtime/start',
      },
    ],
  },
]

export const navDataForMdx = {
  nativeMobileLoginItems: NativeMobileLoginItems,
  phoneLoginsItems: PhoneLoginsItems,
  socialSignInItems: SocialSignInItems,
  ormQuickstarts,
  guiQuickstarts,
}
