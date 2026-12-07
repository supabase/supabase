import { queryOptions } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { toUsageSummary } from './usage-summary.adapter'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageSummaryVariables = {
  slug?: string
  /** Default: the current billing cycle. */
  range?: { from: string; to: string }
}

async function getUsageSummary(
  client: QueryClient,
  { slug, range }: UsageSummaryVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')

  const [catalog, { data: response, error }] = await Promise.all([
    ensureMeterCatalog(client),
    get('/v2/organizations/{slug}/usage/summary', {
      params: { path: { slug }, query: range ? { start: range.from, end: range.to } : {} },
      signal,
      grant: unguarded.migrating,
    }),
  ])
  if (error) handleError(error)
  if (!response) throw new Error('Usage summary response is empty')

  return toUsageSummary(response, catalog, { isCycleView: !range })
}

export type UsageSummaryData = Awaited<ReturnType<typeof getUsageSummary>>
export type UsageSummaryError = StudioError

export const usageSummaryQueryOptions = ({ slug, range }: UsageSummaryVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.usageSummary(slug, { start: range?.from, end: range?.to }),
    queryFn: ({ client, signal }) => getUsageSummary(client, { slug, range }, signal),
    enabled: typeof slug !== 'undefined',
  })
