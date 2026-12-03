import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import type { UsageSeriesRequest } from './usage-insights.types'
import { getMockUsageSeries } from './usage-series.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageSeriesVariables = { slug?: string; request?: UsageSeriesRequest }

async function getUsageSeries(client: QueryClient, { slug, request }: UsageSeriesVariables) {
  if (!slug) throw new Error('slug is required')
  if (!request || request.meters.length === 0) throw new Error('At least one meter is required')

  // TODO(usage-insights): call the usage API once it exists ("Meter · usage only" spec):
  //   GET /v1/organizations/{slug}/usage/series?meters[]&skus[]&breakdown_keys[]&project_ids[]
  //     &from&to&interval&group_by&limit&series_limit
  // `series_limit` is stubbed: the spec only names `limit`, but the chart colors the top 8
  // groups while the table lists the top 20, and the server must roll up "Other" kind-aware.
  return getMockUsageSeries(await ensureMeterCatalog(client), request)
}

export type UsageSeriesData = Awaited<ReturnType<typeof getUsageSeries>>
export type UsageSeriesError = StudioError

export const usageSeriesQueryOptions = ({ slug, request }: UsageSeriesVariables) =>
  queryOptions({
    queryKey: usageInsightsKeys.usageSeries(slug, request),
    queryFn: ({ client }) => getUsageSeries(client, { slug, request }),
    enabled: typeof slug !== 'undefined' && (request?.meters.length ?? 0) > 0,
  })
