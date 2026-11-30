import { isFeatureEnabled } from 'common/enabled-features'

import type { GlobalMenuItems } from '@/components/Navigation/Navigation.types'

const {
  billingAll: billingEnabled,
  docsContribution: contributionEnabled,
  docsFrameworkQuickstarts: frameworkQuickstartsEnabled,
  'docsSelf-hosting': selfHostingEnabled,
  integrationsPartners: integrationsEnabled,
  sdkCsharp: sdkCsharpEnabled,
  sdkDart: sdkDartEnabled,
  sdkKotlin: sdkKotlinEnabled,
  sdkPython: sdkPythonEnabled,
  sdkSwift: sdkSwiftEnabled,
} = isFeatureEnabled([
  'billing:all',
  'docs:contribution',
  'docs:framework_quickstarts',
  'docs:self-hosting',
  'integrations:partners',
  'sdk:csharp',
  'sdk:dart',
  'sdk:kotlin',
  'sdk:python',
  'sdk:swift',
])

export const GLOBAL_MENU_ITEMS: GlobalMenuItems = [
  [
    {
      label: 'Start',
      icon: 'getting-started',
      href: '/guides/getting-started',
      level: 'gettingstarted',
      enabled: frameworkQuickstartsEnabled,
    },
  ],
  [
    {
      label: 'Products',
      icon: 'products',
      menuItems: [
        [
          {
            label: 'Database',
            icon: 'database',
            href: '/guides/database/overview',
            level: 'database',
          },
          { label: 'Auth', icon: 'auth', href: '/guides/auth', level: 'auth' },
          { label: 'Storage', icon: 'storage', href: '/guides/storage', level: 'storage' },
          { label: 'Realtime', icon: 'realtime', href: '/guides/realtime', level: 'realtime' },
          {
            label: 'Edge Functions',
            icon: 'edge-functions',
            href: '/guides/functions',
            level: 'functions',
          },
          {
            label: 'REST and GraphQL APIs',
            icon: 'rest',
            href: '/guides/api',
            level: 'api',
          },
          { label: 'AI and Vectors', icon: 'ai', href: '/guides/ai', level: 'ai' },
          { label: 'Cron and Queues', icon: 'cron', href: '/guides/cron', level: 'cron' },
        ],
      ],
    },
  ],
  [
    {
      label: 'Develop and deploy',
      icon: 'develop',
      menuItems: [
        [
          { label: 'AI tools', icon: 'ai-tools', href: '/guides/ai-tools', level: 'ai_tools' },
          {
            label: 'Local development and CLI',
            icon: 'dev-cli',
            href: '/guides/local-development',
            level: 'local_development',
          },
          {
            label: 'Integrations',
            icon: 'integrations',
            hasLightIcon: true,
            href: '/guides/integrations',
            level: 'integrations',
            enabled: integrationsEnabled,
          },
          {
            label: 'Deploy to production',
            icon: 'git-branch',
            href: '/guides/deployment',
            level: 'deployment',
          },
          {
            label: 'Terraform',
            icon: 'deployment',
            href: '/guides/deployment/terraform',
            level: 'deployment',
            group: 'terraform',
          },
        ],
      ],
    },
  ],
  [
    {
      label: 'Run and manage',
      icon: 'manage',
      menuItems: [
        [
          {
            label: 'Projects and compute',
            icon: 'platform',
            href: '/guides/platform/performance',
            level: 'platform',
            group: 'projects-and-compute',
          },
          {
            label: 'Network, SSL and domains',
            icon: 'platform',
            href: '/guides/platform/ssl-enforcement',
            level: 'platform',
            group: 'network-ssl-and-domains',
          },
          {
            label: 'Team',
            icon: 'platform',
            href: '/guides/platform/access-control',
            level: 'platform',
            group: 'team',
          },
          {
            label: 'Security and compliance',
            icon: 'security',
            href: '/guides/security/platform-security',
            level: 'security',
            group: 'security-and-compliance',
          },
          {
            label: 'Backups and upgrades',
            icon: 'database',
            href: '/guides/platform/backups',
            level: 'platform',
            group: 'backups-and-upgrades',
          },
          {
            label: 'Billing and usage',
            icon: 'platform',
            href: '/guides/platform/get-set-up-for-billing',
            level: 'platform',
            group: 'billing-and-usage',
            enabled: billingEnabled,
          },
          {
            label: 'Logs and monitoring',
            icon: 'telemetry',
            href: '/guides/observability',
            level: 'telemetry',
            group: 'logs-and-monitoring',
          },
        ],
      ],
    },
  ],
  [
    {
      label: 'Self-hosting',
      icon: 'self-hosting',
      href: '/guides/self-hosting',
      level: 'self_hosting',
      enabled: selfHostingEnabled,
    },
  ],
  [
    {
      label: 'Reference',
      icon: 'reference',
      menuItems: [
        [
          { label: 'Client libraries' },
          {
            label: 'JavaScript',
            icon: 'reference-javascript',
            href: '/reference/javascript',
            level: 'reference_javascript',
          },
          {
            label: 'Server',
            icon: 'reference-javascript',
            href: '/reference/server',
            level: 'reference_server',
            new: true,
          },
          {
            label: 'Middleware',
            icon: 'reference-javascript',
            href: '/reference/middleware',
            level: 'reference_middleware',
            new: true,
          },
          {
            label: 'TanStack DB',
            icon: 'reference-javascript',
            href: '/reference/tanstack_db',
            level: 'reference_tanstack_db',
            experimental: true,
          },
          {
            label: 'Flutter',
            icon: 'reference-dart',
            href: '/reference/dart',
            level: 'reference_dart',
            enabled: sdkDartEnabled,
          },
          {
            label: 'Swift',
            icon: 'reference-swift',
            href: '/reference/swift',
            level: 'reference_swift',
            enabled: sdkSwiftEnabled,
          },
          {
            label: 'Python',
            icon: 'reference-python',
            href: '/reference/python',
            level: 'reference_python',
            enabled: sdkPythonEnabled,
          },
          {
            label: 'C#',
            icon: 'reference-csharp',
            href: '/reference/csharp',
            level: 'reference_csharp',
            enabled: sdkCsharpEnabled,
          },
          {
            label: 'Kotlin',
            icon: 'reference-kotlin',
            href: '/reference/kotlin',
            level: 'reference_kotlin',
            community: true,
            enabled: sdkKotlinEnabled,
          },
        ],
        [
          {
            label: 'CLI commands',
            icon: 'reference-cli',
            href: '/reference/cli/introduction',
            level: 'reference_cli',
          },
          {
            label: 'Management API',
            icon: 'reference-api',
            href: '/reference/api/introduction',
            level: 'reference_api',
            hasPageNav: true,
          },
          { label: 'UI Library', icon: 'ui', href: 'https://supabase.com/library', level: 'ui' },
        ],
      ],
    },
  ],
  [
    {
      label: 'Resources',
      menuItems: [
        [
          {
            label: 'Glossary',
            icon: 'resources',
            href: '/guides/resources/glossary',
            level: 'resources',
          },
          {
            label: 'Changelog',
            icon: 'changelog',
            hasLightIcon: true,
            href: 'https://supabase.com/changelog',
            level: 'changelog',
          },
          { label: 'Status', icon: 'status', href: 'https://status.supabase.com/' },
          {
            label: 'Contributing',
            icon: 'contributing',
            href: '/contributing',
            enabled: contributionEnabled,
          },
        ],
      ],
    },
  ],
]
