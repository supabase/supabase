import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import type { UsageCostSeriesRequest } from './usage-insights.types'
import { getMockUsageCosts, type MockOrganizationHint } from './usage-summary.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageCostsVariables = {
  slug?: string
  request: UsageCostSeriesRequest
  /** Only steers the mock. The real endpoint knows the organization's plan. */
  hint?: MockOrganizationHint
}

async function getUsageCosts(client: QueryClient, { slug, request, hint }: UsageCostsVariables) {
  if (!slug) throw new Error('slug is required')
  if (!hint) throw new Error('hint is required')
  // TODO(usage-insights): call the usage API once it exists:
  //   GET /v1/organizations/{slug}/usage/costs?cycle_start&project_ids[]&meters[]&group_by
  //     &series_limit
  // Daily estimated costs before credits, priced by the cost layer: quota meters only add the
  // overage accrued each day, hourly-priced meters add cost in proportion to usage.
  return getMockUsageCosts(await ensureMeterCatalog(client), request, hint)
}

export type UsageCostsData = Awaited<ReturnType<typeof getUsageCosts>>
export type UsageCostsError = StudioError

export const usageCostsQueryOptions = ({ slug, request, hint }: UsageCostsVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.usageCosts(slug, request), hint] as const,
    queryFn: ({ client }) => getUsageCosts(client, { slug, request, hint }),
    enabled: typeof slug !== 'undefined' && typeof hint !== 'undefined',
  })
