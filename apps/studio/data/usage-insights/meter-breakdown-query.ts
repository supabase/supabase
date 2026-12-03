import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { getMockMeterBreakdown } from './usage-insights.mock'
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

async function getMeterBreakdown(
  client: QueryClient,
  {
    slug,
    meter,
    sku = null,
    from,
    to,
    limit = METER_BREAKDOWN_PROJECT_LIMIT,
  }: MeterBreakdownVariables
) {
  if (!slug) throw new Error('slug is required')
  if (!meter) throw new Error('meter is required')
  if (!from || !to) throw new Error('from and to are required')

  // TODO(usage-insights): call the usage API breakdown endpoint once it exists:
  //   GET /v1/organizations/{slug}/usage/meters/{meter}?sku&from&to&interval=day&group_by=project&limit
  // Org totals come from `usage_org_hourly` (cheap), the project split from `usage_hourly` (expensive).
  return getMockMeterBreakdown(await ensureMeterCatalog(client), { meter, sku, from, to, limit })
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
    queryFn: ({ client }) => getMeterBreakdown(client, { slug, meter, sku, from, to, limit }),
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
