import { queryOptions } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { getMetersWithVariantQuotas, toUsageSummary } from './usage-summary.adapter'
import type { UsageMeterResponse } from './usage-summary.adapter'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageSummaryVariables = {
  slug?: string
  /** Billing cycles back from the current one. Default: the current cycle. */
  cycleOffset?: number
}

async function getUsageSummary(
  client: QueryClient,
  { slug, cycleOffset = 0 }: UsageSummaryVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')

  const [catalog, { data: response, error }] = await Promise.all([
    ensureMeterCatalog(client),
    get('/v2/organizations/{slug}/usage/summary', {
      params: { path: { slug }, query: { cycle_offset: cycleOffset } },
      signal,
      grant: unguarded.migrating,
    }),
  ])
  if (error) handleError(error)
  if (!response) throw new Error('Usage summary response is empty')

  // Variants with their own quotas (egress) need their own daily series, which the summary only
  // serves for the meter as a whole
  const variantSeries: Record<string, UsageMeterResponse> = {}
  await Promise.all(
    getMetersWithVariantQuotas(response).map(async (meter) => {
      const { data, error: meterError } = await get(
        '/v2/organizations/{slug}/usage/meters/{meter}',
        {
          params: {
            path: { slug, meter },
            query: {
              interval: 'daily',
              period_start: response.meta.cycle_start,
              period_end: response.meta.period_end,
            },
          },
          signal,
          grant: unguarded.migrating,
        }
      )
      if (meterError) handleError(meterError)
      if (!data) throw new Error(`Usage meter response is empty: ${meter}`)
      variantSeries[meter] = data
    })
  )

  return toUsageSummary(response, catalog, { cycleOffset, variantSeries })
}

export type UsageSummaryData = Awaited<ReturnType<typeof getUsageSummary>>
export type UsageSummaryError = StudioError

export const usageSummaryQueryOptions = ({ slug, cycleOffset = 0 }: UsageSummaryVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.usageSummary(slug, { cycle_offset: cycleOffset }),
    queryFn: ({ client, signal }) => getUsageSummary(client, { slug, cycleOffset }, signal),
    enabled: typeof slug !== 'undefined',
  })
