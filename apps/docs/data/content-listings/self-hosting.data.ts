import type { ContentListingGroup } from '~/lib/content-listings.schema'

export const selfHostingGetStarted: ContentListingGroup = {
  id: 'self-hosting-get-started',
  heading: 'Get started',
  headingLevel: 'h2',
  type: 'grid',
  columns: 2,
  description: 'The fastest and recommended way to self-host Supabase is to use Docker.',
  items: [
    {
      title: 'Docker',
      href: '/guides/self-hosting/docker',
      icon: '/docs/img/icons/docker',
      description: 'Deploy Supabase within your own infrastructure using Docker Compose.',
      badge: 'Official',
    },
  ],
}

export const selfHostingKeysHttpsPostgres: ContentListingGroup = {
  id: 'self-hosting-keys-https-postgres',
  heading: 'Keys, HTTPS and Postgres',
  headingLevel: 'h3',
  type: 'grid',
  columns: 3,
  items: [
    {
      title: 'Accessing Postgres',
      href: '/guides/self-hosting/accessing-postgres',
      description: 'Connect through the Supavisor or PgBouncer pooler, or directly.',
    },
    {
      title: 'Configure API keys',
      href: '/guides/self-hosting/self-hosted-auth-keys',
      description: 'Set up the new API keys and ES256 asymmetric authentication.',
    },
    {
      title: 'API gateway',
      href: '/guides/self-hosting/self-hosted-envoy',
      description: 'How the Envoy API gateway routes requests, and how to configure it.',
    },
    {
      title: 'Add reverse proxy with HTTPS',
      href: '/guides/self-hosting/self-hosted-proxy-https',
      description: 'Serve your deployment over HTTPS behind a reverse proxy.',
    },
    {
      title: 'Remove superuser access',
      href: '/guides/self-hosting/remove-superuser-access',
      description: 'Switch Studio from the supabase_admin role to the postgres role.',
    },
  ],
}

export const selfHostingUpdateUpgrade: ContentListingGroup = {
  id: 'self-hosting-update-upgrade',
  heading: 'Update and upgrade',
  headingLevel: 'h3',
  type: 'grid',
  columns: 3,
  items: [
    {
      title: 'Update your deployment',
      href: '/guides/self-hosting/updating',
      description: 'Move an existing deployment to a newer release.',
    },
    {
      title: 'Upgrade to Postgres 17',
      href: '/guides/self-hosting/postgres-upgrade-17',
      description: 'Start a new deployment on Postgres 17, or upgrade from Postgres 15.',
    },
  ],
}

export const selfHostingConfigureAuth: ContentListingGroup = {
  id: 'self-hosting-configure-auth',
  heading: 'Configure Auth',
  headingLevel: 'h3',
  type: 'grid',
  columns: 3,
  items: [
    {
      title: 'Social sign-in (OAuth)',
      href: '/guides/self-hosting/self-hosted-oauth',
      description: 'Set up social sign-in providers such as Google and GitHub.',
    },
    {
      title: 'Configure custom OAuth/OIDC',
      href: '/guides/self-hosting/self-hosted-custom-oauth-providers',
      description: 'Add any OAuth 2.0 or OIDC-compatible identity provider.',
    },
    {
      title: 'Phone sign-in and MFA',
      href: '/guides/self-hosting/self-hosted-phone-mfa',
      description: 'Set up SMS providers, OTP settings, and multi-factor authentication.',
    },
    {
      title: 'Add custom email templates',
      href: '/guides/self-hosting/custom-email-templates',
      description: 'Replace the default Auth email templates with your own.',
    },
    {
      title: 'Configure Auth Hooks',
      href: '/guides/self-hosting/self-hosted-auth-hooks',
      description: 'Run your own code at key points in the Auth flow.',
    },
    {
      title: 'Configure passkeys',
      href: '/guides/self-hosting/self-hosted-passkeys',
      description: 'Let users sign in with passkeys.',
    },
    {
      title: 'Configure SAML 2.0 SSO',
      href: '/guides/self-hosting/self-hosted-saml-sso',
      description: 'Add SAML 2.0 single sign-on for enterprise identity providers.',
    },
    {
      title: 'Configure OAuth 2.1 Server',
      href: '/guides/self-hosting/self-hosted-oauth-server',
      description: 'Make Supabase Auth an OAuth 2.1 and OIDC provider for third-party apps.',
    },
  ],
}

export const selfHostingServicesExtensions: ContentListingGroup = {
  id: 'self-hosting-services-extensions',
  heading: 'Services and extensions',
  headingLevel: 'h3',
  type: 'grid',
  columns: 3,
  items: [
    {
      title: 'Run Edge Functions',
      href: '/guides/self-hosting/self-hosted-functions',
      description: 'Deploy and manage Edge Functions on your own instance.',
    },
    {
      title: 'Configure S3 Storage',
      href: '/guides/self-hosting/self-hosted-s3',
      description: 'Use an S3 backend for Storage and turn on the S3-compatible endpoint.',
    },
    {
      title: 'Enable MCP server',
      href: '/guides/self-hosting/enable-mcp',
      description: 'Give AI tools secure access to your instance through the MCP server.',
    },
    {
      title: 'Build custom extensions',
      href: '/guides/self-hosting/custom-postgres-extensions',
      description: 'Build a Postgres image that includes extra extensions.',
    },
  ],
}

export const selfHostingMoveFromCloud: ContentListingGroup = {
  id: 'self-hosting-move-from-cloud',
  heading: 'Move from Supabase Cloud',
  headingLevel: 'h3',
  type: 'grid',
  columns: 3,
  items: [
    {
      title: 'Restore a Cloud project',
      href: '/guides/self-hosting/restore-from-platform',
      description: 'Restore a database from a Supabase Cloud project.',
    },
    {
      title: 'Copy Storage from Cloud',
      href: '/guides/self-hosting/copy-from-platform-s3',
      description: 'Copy Storage objects from a Supabase Cloud project with rclone.',
    },
  ],
}

export const selfHostingServiceReference: ContentListingGroup = {
  id: 'self-hosting-service-reference',
  labelledBy: 'configuring-supabase-services',
  type: 'list',
  items: [
    {
      title: 'Auth Server reference',
      href: '/reference/self-hosting-auth/introduction',
      description: 'Overview of the self-hosted Auth server.',
    },
    {
      title: 'Auth Server configuration',
      href: '/guides/self-hosting/auth/config',
      description: 'Environment variables for the Auth server.',
    },
    {
      title: 'Storage Server reference',
      href: '/reference/self-hosting-storage/introduction',
      description: 'Overview of the self-hosted Storage server.',
    },
    {
      title: 'Storage Server configuration',
      href: '/guides/self-hosting/storage/config',
      description: 'Environment variables for the Storage server.',
    },
    {
      title: 'Realtime Server reference',
      href: '/reference/self-hosting-realtime/introduction',
      description: 'Overview of the self-hosted Realtime server.',
    },
    {
      title: 'Realtime configuration',
      href: '/guides/self-hosting/realtime/config',
      description: 'Environment variables for the Realtime server.',
    },
    {
      title: 'Analytics Server reference',
      href: '/reference/self-hosting-analytics/introduction',
      description: 'Overview of the self-hosted Analytics server.',
    },
    {
      title: 'Analytics configuration',
      href: '/guides/self-hosting/analytics/config',
      description: 'Environment variables for the Analytics server.',
    },
    {
      title: 'Functions Server reference',
      href: '/reference/self-hosting-functions/introduction',
      description: 'Overview of the self-hosted Functions server.',
    },
  ],
}

export const selfHostingCommunity: ContentListingGroup = {
  id: 'self-hosting-community',
  heading: 'Community projects',
  headingLevel: 'h2',
  type: 'grid',
  columns: 2,
  description:
    'These projects are maintained by the Supabase community, not by Supabase. To get involved, see the [Community page](https://supabase.com/contribute).',
  items: [
    {
      title: 'Kubernetes',
      href: 'https://github.com/supabase-community/supabase-kubernetes',
      icon: '/docs/img/icons/kubernetes-icon',
      hasLightIcon: false,
      description: 'Run Supabase on Kubernetes with the Supabase Operator or a Helm chart.',
    },
    {
      title: 'Observability',
      href: 'https://github.com/supabase-community/supabase-observability',
      icon: { kind: 'grafana', color: '#F05A28', bg: 'rgba(240,90,40,0.1)' },
      description:
        'Collect logs, metrics, and traces from self-hosted Supabase with open-source tools.',
    },
  ],
}

export const selfHostingThirdPartyGuides: ContentListingGroup = {
  id: 'self-hosting-third-party-guides',
  heading: 'Third-party guides',
  headingLevel: 'h2',
  type: 'grid',
  columns: 2,
  description:
    "Guides written by other projects and companies. Supabase doesn't maintain them, so check that they match your version of self-hosted Supabase.",
  items: [
    {
      title: 'Secure self-hosted Supabase with NetBird',
      href: 'https://netbird.io/knowledge-hub/supabase-self-hosted-netbird',
      icon: { kind: 'server', color: '#64748B', bg: 'rgba(100,116,139,0.1)' },
      subtitle: 'By NetBird',
      description:
        'Keep Studio and Postgres off the public internet with NetBird network access controls.',
    },
  ],
}

export const selfHostingSupport: ContentListingGroup = {
  id: 'self-hosting-support',
  type: 'grid',
  columns: 2,
  items: [
    {
      title: 'GitHub Discussions',
      href: 'https://github.com/orgs/supabase/discussions?discussions_q=is%3Aopen+label%3Aself-hosted',
      icon: '/docs/img/icons/github-icon',
      description: 'Ask questions, resolve common issues, and make feature requests',
    },
    {
      title: 'GitHub Issues',
      href: 'https://github.com/supabase/supabase/issues?q=is%3Aissue%20state%3Aopen%20label%3Aself-hosted',
      icon: '/docs/img/icons/github-icon',
      description: 'Find out about known issues and workarounds',
    },
    {
      title: 'Discord',
      href: 'https://discord.supabase.com',
      icon: '/docs/img/icons/discord-icon',
      hasLightIcon: false,
      description: 'Connect with other users and get help',
    },
    {
      title: 'Reddit',
      href: 'https://www.reddit.com/r/Supabase/',
      icon: '/docs/img/icons/reddit-icon',
      hasLightIcon: false,
      description: 'Join the official Supabase subreddit',
    },
    {
      title: 'Share your experience',
      href: 'https://github.com/orgs/supabase/discussions/39820',
      icon: '/docs/img/icons/github-icon',
      description: 'Share your self-hosting experience',
    },
  ],
}
