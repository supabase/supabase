import { createMarketplaceClient } from 'common/marketplace-client'

import { contract } from './get-marketplace-integration-details'
import {
  createInstallStatusResolver,
  getPublishedListings,
  toIntegrationSummary,
  withTimeout,
} from './marketplace-listings.server'
import { toolFromContract } from './tool-from-contract'
import type { ToolContractOutput, ToolFactory } from './types'

type PartnerProfile = NonNullable<
  ToolContractOutput<typeof contract>['integrations'][number]['partner_profile']
>

/** Keeps a comparison of several listings within a reasonable share of the context window. */
const MAX_CONTENT_LENGTH = 6_000

async function getPartnerProfiles(partnerIds: readonly string[], signal?: AbortSignal) {
  const profiles = new Map<string, PartnerProfile>()
  if (partnerIds.length === 0) return profiles

  // The partner profile only adds context, so a failure leaves it out instead of failing the call.
  try {
    const { data, error } = await createMarketplaceClient()
      .from('partners')
      .select('id, name, type, description, website')
      .in('id', [...partnerIds])
      .abortSignal(withTimeout(signal))
    if (error) return profiles

    for (const { id, name, type, description, website } of data) {
      if (id && name) profiles.set(id, { name, type, description, website })
    }
  } catch {
    // Same as an error response.
  }
  return profiles
}

export const createTool: ToolFactory<typeof contract> = (ctx) =>
  toolFromContract(contract, ctx, async ({ slugs }, { abortSignal }) => {
    const requested = [...new Set(slugs.map((slug) => slug.trim()))]
    const listings = await getPublishedListings(abortSignal)
    const bySlug = new Map(listings.map((listing) => [listing.slug, listing]))

    const found = requested.flatMap((slug) => {
      const listing = bySlug.get(slug)
      return listing ? [listing] : []
    })
    const notFound = requested.filter((slug) => !bySlug.has(slug))

    const [getInstallStatus, partnerProfiles] = await Promise.all([
      createInstallStatusResolver(ctx, abortSignal),
      getPartnerProfiles(
        found.flatMap((listing) => (listing.partner_id ? [listing.partner_id] : [])),
        abortSignal
      ),
    ])

    return {
      integrations: found.map((listing) => {
        const content = listing.content ?? ''
        return {
          ...toIntegrationSummary(listing, ctx, getInstallStatus),
          partner_profile: (listing.partner_id && partnerProfiles.get(listing.partner_id)) || null,
          partner_content: content.slice(0, MAX_CONTENT_LENGTH),
          partner_content_truncated: content.length > MAX_CONTENT_LENGTH,
        }
      }),
      not_found: notFound,
    }
  })
