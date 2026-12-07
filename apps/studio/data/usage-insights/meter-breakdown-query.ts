import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { toMeterBreakdown } from './meter-breakdown.adapter'
import { ensureMeterCatalog } from './meter-catalog-query'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

export const METER_BREAKDOWN_PROJECT_LIMIT = 20

export type MeterBreakdownVariables = {
  slug?: string
  meter?: string
  sku?: string | null
  /** ISO timestamps. `to` is exclusive. */
  from?: string
  to?: string
  limit?: number
}

export async function getMeterBreakdown(
  client: QueryClient,
  {
    slug,
    meter,
    sku = null,
    from,
    to,
    limit = METER_BREAKDOWN_PROJECT_LIMIT,
  }: MeterBreakdownVariables,
  signal?: AbortSignal
) {
  if (!slug) throw new Error('slug is required')
  if (!meter) throw new Error('meter is required')
  if (!from || !to) throw new Error('from and to are required')

  const filter = sku ? { variant: sku } : undefined
  const window = { period_start: from, period_end: to }

  const [catalog, meterResult, projectsResult] = await Promise.all([
    ensureMeterCatalog(client),
    get('/v2/organizations/{slug}/usage/meters/{meter}', {
      params: { path: { slug, meter }, query: { ...window, interval: 'daily', filter } },
      grant: unguarded.migrating,
      signal,
    }),
    get('/v2/organizations/{slug}/usage/meters/{meter}/projects', {
      params: {
        path: { slug, meter },
        query: { ...window, filter, page: { size: String(limit) } },
      },
      grant: unguarded.migrating,
      signal,
    }),
  ])
  if (meterResult.error) handleError(meterResult.error)
  if (projectsResult.error) handleError(projectsResult.error)
  if (!meterResult.data || !projectsResult.data) throw new Error('Usage response is empty')

  const entry = catalog[meter]
  if (!entry) throw new Error(`Unknown meter: ${meter}`)

  return toMeterBreakdown({ meter: meterResult.data, projects: projectsResult.data }, entry, {
    sku,
    from,
    to,
  })
}

export type MeterBreakdownData = Awaited<ReturnType<typeof getMeterBreakdown>>
export type MeterBreakdownError = StudioError

export const meterBreakdownQueryOptions = ({
  slug,
  meter,
  sku = null,
  from,
  to,
  limit = METER_BREAKDOWN_PROJECT_LIMIT,
}: MeterBreakdownVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.meterBreakdown(slug, { meter, sku, from, to, limit }),
    queryFn: ({ client, signal }) =>
      getMeterBreakdown(client, { slug, meter, sku, from, to, limit }, signal),
    enabled:
      typeof slug !== 'undefined' &&
      typeof meter !== 'undefined' &&
      typeof from !== 'undefined' &&
      typeof to !== 'undefined',
    // Breakdowns are expensive and a closed invoice period never changes, so keep a loaded
    // breakdown for the whole session (collapsing and re-expanding a row doesn't refetch).
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  })
