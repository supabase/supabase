import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { ensureMeterCatalog } from './meter-catalog-query'
import { getMockUpcomingLineBreakdown } from './upcoming-invoice.mock'
import type { MockOrganizationHint } from './usage-summary.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

export const UPCOMING_BREAKDOWN_PROJECT_LIMIT = 20

export type UpcomingLineBreakdownVariables = {
  slug?: string
  lineId?: string
  limit?: number
  /** Only steers the mock. */
  hint?: MockOrganizationHint
}

async function getUpcomingLineBreakdown(
  client: QueryClient,
  { slug, lineId, limit = UPCOMING_BREAKDOWN_PROJECT_LIMIT, hint }: UpcomingLineBreakdownVariables
) {
  if (!slug) throw new Error('slug is required')
  if (!lineId) throw new Error('lineId is required')
  if (!hint) throw new Error('hint is required')
  // TODO(usage-insights): call the usage API once it exists (spec: "Build the Upcoming invoice
  // page"):
  //   GET /v1/organizations/{slug}/usage/upcoming/lines/{line_id}?limit
  // The daily running total with the projected path, and each project's so-far and projected
  // values from `usage_hourly` (expensive), top `limit` plus others.
  return getMockUpcomingLineBreakdown(await ensureMeterCatalog(client), { lineId, limit }, hint)
}

export type UpcomingLineBreakdownData = Awaited<ReturnType<typeof getUpcomingLineBreakdown>>
export type UpcomingLineBreakdownError = StudioError

export const upcomingLineBreakdownQueryOptions = ({
  slug,
  lineId,
  limit = UPCOMING_BREAKDOWN_PROJECT_LIMIT,
  hint,
}: UpcomingLineBreakdownVariables) =>
  queryOptions({
    queryKey: [...usageInsightsKeys.upcomingLineBreakdown(slug, lineId, limit), hint] as const,
    queryFn: ({ client }) => getUpcomingLineBreakdown(client, { slug, lineId, limit, hint }),
    enabled:
      typeof slug !== 'undefined' && typeof lineId !== 'undefined' && typeof hint !== 'undefined',
    // Breakdowns are expensive: keep a loaded one for the whole session, so collapsing and
    // expanding a line doesn't load it again
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  })
