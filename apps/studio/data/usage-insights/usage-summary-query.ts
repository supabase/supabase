import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import type { UsageSummaryRequest } from './usage-insights.types'
import { getMockUsageSummary, type MockOrganizationHint } from './usage-summary.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export type UsageSummaryVariables = {
  slug?: string
  request: UsageSummaryRequest
  /** Only steers the mock. The real endpoint knows the organization's plan. */
  hint?: MockOrganizationHint
}

async function getUsageSummary(
  client: QueryClient,
  { slug, request, hint }: UsageSummaryVariables
) {
  if (!slug) throw new Error('slug is required')
  if (!hint) throw new Error('hint is required')
  // TODO(usage-insights): call the usage API once it exists:
  //   GET /v1/organizations/{slug}/usage/summary?cycle_start&project_ids[]&meters[]
  // Per `(meter, sku)`: the cycle value (following the catalog's `cycle_aggregation`), quota,
  // share used, quota-used-up time, estimated cost (paid plans) and top projects with shares.
  return getMockUsageSummary(await ensureMeterCatalog(client), request, hint)
}

export type UsageSummaryData = Awaited<ReturnType<typeof getUsageSummary>>
export type UsageSummaryError = StudioError

export const usageSummaryQueryOptions = ({ slug, request, hint }: UsageSummaryVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.usageSummary(slug, request), hint] as const,
    queryFn: ({ client }) => getUsageSummary(client, { slug, request, hint }),
    enabled: typeof slug !== 'undefined' && typeof hint !== 'undefined',
  })
