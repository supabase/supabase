import { contract } from './list-marketplace-integrations'
import {
  createInstallStatusResolver,
  getPublishedListings,
  toIntegrationSummary,
} from './marketplace-listings.server'
import { toolFromContract } from './tool-from-contract'
import type { ToolFactory } from './types'

const normalize = (value: string) => value.trim().toLowerCase()

export const createTool: ToolFactory<typeof contract> = (ctx) =>
  toolFromContract(contract, ctx, async ({ query, category }, { abortSignal }) => {
    const listings = await getPublishedListings(abortSignal)

    const categories = new Map<string, string>()
    for (const listing of listings) {
      for (const { slug, name } of listing.categories) categories.set(slug, name)
    }

    const categoryFilter = category ? normalize(category) : undefined
    const queryFilter = query ? normalize(query) : undefined

    const matches = listings
      .filter(
        (listing) =>
          !categoryFilter ||
          listing.categories.some(
            ({ slug, name }) =>
              normalize(slug) === categoryFilter || normalize(name) === categoryFilter
          )
      )
      .filter((listing) => {
        if (!queryFilter) return true
        const haystack = [
          listing.slug,
          listing.title,
          listing.description,
          listing.partner_name,
          ...listing.categories.flatMap(({ slug, name }) => [slug, name]),
        ]
        return haystack.some((value) => normalize(value ?? '').includes(queryFilter))
      })
      .sort((a, b) => a.title.localeCompare(b.title))

    const getInstallStatus = await createInstallStatusResolver(ctx, abortSignal)

    return {
      integrations: matches.map((listing) => toIntegrationSummary(listing, ctx, getInstallStatus)),
      categories: [...categories]
        .map(([slug, name]) => ({ slug, name }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }
  })
