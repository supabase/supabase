import { isFeatureEnabled } from 'common/enabled-features'

import type { NavMenuConstant } from '@/components/Navigation/Navigation.types'

const { integrationsPartners: integrationsEnabled } = isFeatureEnabled(['integrations:partners'])

export const integrations: NavMenuConstant = {
  title: 'Integrations',
  icon: 'integrations',
  url: '/guides/integrations',
  enabled: integrationsEnabled,
  items: [
    { name: 'Partner catalog', url: '/guides/integrations/partner-catalog' },
    { name: 'Vercel Marketplace', url: '/guides/integrations/vercel-marketplace' },
    { name: 'Vercel preview branches', url: '/guides/integrations/vercel-preview-branches' },
    { name: 'Stripe Projects', url: '/guides/integrations/stripe-projects' },
    {
      name: 'Build your own integration',
      items: [
        {
          name: 'Marketplace integration guide',
          url: '/guides/integrations/build-a-supabase-integration',
        },
        {
          name: 'Build an integration with OAuth',
          items: [
            { name: 'Overview', url: '/guides/integrations/build-a-supabase-oauth-integration' },
            {
              name: 'OAuth scopes',
              url: '/guides/integrations/build-a-supabase-oauth-integration/oauth-scopes',
            },
            {
              name: 'Scoped access',
              url: '/guides/integrations/build-a-supabase-oauth-integration/scoped-access',
            },
            {
              name: 'Build the OAuth install endpoint',
              url: '/guides/integrations/partner-integration-guide',
            },
            {
              name: 'Update your app',
              url: '/guides/integrations/build-a-supabase-oauth-integration/update-for-scoped-access',
            },
            {
              name: 'Test on staging',
              url: '/guides/integrations/build-a-supabase-oauth-integration/test-scoped-access',
            },
            {
              name: 'Manage app access',
              url: '/guides/integrations/build-a-supabase-oauth-integration/manage-oauth-app-access',
            },
            {
              name: 'MCP with scoped access',
              url: '/guides/integrations/build-a-supabase-oauth-integration/mcp-scoped-access',
            },
            {
              name: 'Database token access for Trusted Partners',
              url: '/guides/integrations/build-a-supabase-oauth-integration/database-token-access-for-trusted-partners',
            },
          ],
        },
        { name: 'Supabase for Platforms', url: '/guides/integrations/supabase-for-platforms' },
      ],
    },
    // NavigationMenuGuideList fills this with the federated partner integrations.
    { name: 'Integrations', items: [] },
  ],
}
