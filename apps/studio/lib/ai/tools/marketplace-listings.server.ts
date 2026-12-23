import type { MarketplaceListing } from 'common/marketplace-client'

import { getAuthHeaders } from './auth-headers'
import {
  canShareInstallStatus,
  type InstallStatus,
  type MarketplaceIntegrationSummary,
} from './marketplace-integration-output'
import type { ToolContext } from './types'
import { get, unguarded } from '@/data/fetchers'
import { getMarketplaceIntegrations } from '@/data/marketplace/integrations-query'
import { isOAuthInstalled, type OAuthInstallSignals } from '@/lib/integrations/oauth-install.utils'

const REQUEST_TIMEOUT_MS = 5_000
const DEFAULT_DASHBOARD_URL = 'https://supabase.com/dashboard'

// The tool forwards the caller's own token, so the platform API authorizes each read.
const FORWARDED_CALLER_TOKEN = unguarded.byDesign(
  'Assistant server tool forwarding the caller token; the platform API authorizes the request'
)

export function withTimeout(signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  return signal ? AbortSignal.any([signal, timeout]) : timeout
}

export function isForeignDataWrapper(listing: Pick<MarketplaceListing, 'categories'>) {
  return listing.categories.some((category) => category?.slug === 'foreign-data-wrapper')
}

/**
 * The listings any user sees in the dashboard. Preview listings are left out: the dashboard shows
 * them per user behind feature flags, which this server tool can't evaluate.
 */
export async function getPublishedListings(signal?: AbortSignal) {
  const listings = await getMarketplaceIntegrations(withTimeout(signal))
  return listings.filter((listing) => listing.review_status === 'approved')
}

/**
 * The data `isOAuthInstalled` reads, trimmed to the fields it matches on so secret values and the
 * rest of the auth config never leave this function. A source that fails (including a 403 for a
 * role that can't read it) is `null`.
 */
async function getInstallSignals(ctx: ToolContext, signal?: AbortSignal) {
  const { projectRef, orgSlug } = ctx
  if (!projectRef) return null

  const headers = getAuthHeaders(ctx.authorization)
  const path = { ref: projectRef }

  const settle = async <T>(request: () => Promise<T | null>) => {
    try {
      return await request()
    } catch {
      return null
    }
  }

  const [partnerIntegrations, oauthApps, apiKeys, edgeFunctionSecrets, authConfig] =
    await Promise.all([
      settle(async () => {
        const { data } = await get('/platform/integrations/partners/{ref}', {
          params: { path },
          headers,
          signal: withTimeout(signal),
        })
        return (
          data?.integrations.map(({ listing_slug, status }) => ({ listing_slug, status })) ?? null
        )
      }),
      settle(async () => {
        if (!orgSlug) return null
        const { data } = await get('/platform/organizations/{slug}/oauth/apps', {
          params: { path: { slug: orgSlug }, query: { type: 'authorized' } },
          headers,
          signal: withTimeout(signal),
        })
        return data?.map(({ app_id }) => ({ app_id })) ?? null
      }),
      settle(async () => {
        const { data } = await get('/v1/projects/{ref}/api-keys', {
          params: { path },
          headers,
          signal: withTimeout(signal),
          grant: FORWARDED_CALLER_TOKEN,
        })
        return data?.map(({ type, name }) => ({ type, name })) ?? null
      }),
      settle(async () => {
        const { data } = await get('/v1/projects/{ref}/secrets', {
          params: { path },
          headers,
          signal: withTimeout(signal),
          grant: FORWARDED_CALLER_TOKEN,
        })
        return data?.map(({ name }) => ({ name })) ?? null
      }),
      settle(async () => {
        const { data } = await get('/platform/auth/{ref}/config', {
          params: { path },
          headers,
          signal: withTimeout(signal),
        })
        return data ? { SMTP_HOST: data.SMTP_HOST } : null
      }),
    ])

  const signals: OAuthInstallSignals = {
    partnerIntegrations: partnerIntegrations ?? [],
    oauthApps: oauthApps ?? [],
    apiKeys: apiKeys ?? [],
    edgeFunctionSecrets: edgeFunctionSecrets ?? [],
    authConfig,
  }
  const isComplete = [
    partnerIntegrations,
    oauthApps,
    apiKeys,
    edgeFunctionSecrets,
    authConfig,
  ].every((source) => source !== null)

  return { signals, isComplete }
}

export type InstallStatusResolver = (listing: MarketplaceListing) => InstallStatus

/**
 * Resolves install status for the listings of one request. A match is reliable on partial data,
 * but "not installed" only when every source loaded, since the missing one might hold the match.
 */
export async function createInstallStatusResolver(
  ctx: ToolContext,
  signal?: AbortSignal
): Promise<InstallStatusResolver> {
  if (!canShareInstallStatus(ctx.aiOptInLevel)) return () => 'unknown'

  const result = await getInstallSignals(ctx, signal)
  if (!result) return () => 'unknown'
  const { signals, isComplete } = result

  return (listing) => {
    // Wrappers are installed in the database, not through partner signals.
    if (isForeignDataWrapper(listing)) return 'unknown'

    const isInstalled = isOAuthInstalled({
      integration: {
        id: listing.slug,
        oauthAppId: listing.oauth_app_id ?? undefined,
        installIdentificationMethod: listing.installation_identification_method ?? undefined,
        secretKeyPrefix: listing.secret_key_prefix ?? undefined,
        edgeFunctionSecretName: listing.edge_function_secret_name ?? undefined,
      },
      projectData: signals,
    })

    if (isInstalled) return 'installed'
    return isComplete ? 'not_installed' : 'unknown'
  }
}

/** Studio routes wrappers by an underscore id, matching its built-in wrapper definitions. */
function getDashboardIntegrationId(listing: MarketplaceListing) {
  return isForeignDataWrapper(listing) ? listing.slug.replaceAll('-', '_') : listing.slug
}

export function toIntegrationSummary(
  listing: MarketplaceListing,
  ctx: ToolContext,
  getInstallStatus: InstallStatusResolver
): MarketplaceIntegrationSummary {
  const dashboardUrl = ctx.baseUrl ?? DEFAULT_DASHBOARD_URL

  return {
    slug: listing.slug,
    name: listing.title,
    summary: listing.description,
    partner: listing.partner_name,
    built_by: listing.built_by,
    categories: listing.categories.map((category) => category.name),
    featured: listing.featured,
    kind: isForeignDataWrapper(listing) ? 'foreign_data_wrapper' : 'partner_app',
    install_status: getInstallStatus(listing),
    dashboard_url: ctx.projectRef
      ? `${dashboardUrl}/project/${ctx.projectRef}/integrations/${getDashboardIntegrationId(listing)}/overview`
      : null,
    docs_url: listing.documentation_url || null,
    website_url: listing.website_url || null,
  }
}
