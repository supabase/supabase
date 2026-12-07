import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getMeterBreakdown } from './meter-breakdown-query'
import { toUpcomingLineBreakdown } from './upcoming-line-breakdown.adapter'
import type { StudioError } from '@/lib/errors/studio-errors'

export const UPCOMING_BREAKDOWN_PROJECT_LIMIT = 20

export type UpcomingLineBreakdownVariables = {
  slug?: string
  lineId?: string
  meter?: string | null
  sku?: string | null
  /** The billing period, ISO timestamps. `periodEnd` is exclusive. */
  periodStart?: string
  periodEnd?: string
  limit?: number
}

async function getUpcomingLineBreakdown(
  client: QueryClient,
  {
    slug,
    lineId,
    meter,
    sku = null,
    periodStart,
    periodEnd,
    limit = UPCOMING_BREAKDOWN_PROJECT_LIMIT,
  }: UpcomingLineBreakdownVariables,
  signal?: AbortSignal
) {
  if (!lineId) throw new Error('lineId is required')
  if (!periodStart || !periodEnd) throw new Error('periodStart and periodEnd are required')

  // The usage API clamps the window to the latest loaded hour, so this reads up to the watermark
  const breakdown = await getMeterBreakdown(
    client,
    { slug, meter: meter ?? undefined, sku, from: periodStart, to: periodEnd, limit },
    signal
  )
  return toUpcomingLineBreakdown(breakdown, { lineId, periodStart, periodEnd })
}

export type UpcomingLineBreakdownData = Awaited<ReturnType<typeof getUpcomingLineBreakdown>>
export type UpcomingLineBreakdownError = StudioError

export const upcomingLineBreakdownQueryOptions = ({
  slug,
  lineId,
  meter,
  sku = null,
  periodStart,
  periodEnd,
  limit = UPCOMING_BREAKDOWN_PROJECT_LIMIT,
}: UpcomingLineBreakdownVariables) =>
  queryOptions({
    queryKey: [
      ...usageInsightsKeys.upcomingLineBreakdown(slug, lineId, limit),
      meter,
      sku,
      periodStart,
      periodEnd,
    ] as const,
    queryFn: ({ client, signal }) =>
      getUpcomingLineBreakdown(
        client,
        { slug, lineId, meter, sku, periodStart, periodEnd, limit },
        signal
      ),
    enabled:
      typeof slug !== 'undefined' &&
      typeof lineId !== 'undefined' &&
      typeof meter === 'string' &&
      typeof periodStart !== 'undefined' &&
      typeof periodEnd !== 'undefined',
    // Breakdowns are expensive: keep a loaded one for the whole session, so collapsing and
    // expanding a line doesn't load it again
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  })
