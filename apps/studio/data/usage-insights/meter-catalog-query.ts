import { queryOptions, type QueryClient } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { toMeterCatalog } from './meter-catalog.adapter'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'

async function getMeterCatalog(signal?: AbortSignal) {
  const { data, error } = await get('/v2/usage/catalog', { signal })
  if (error) handleError(error)
  return toMeterCatalog(data)
}

export type MeterCatalogData = Awaited<ReturnType<typeof getMeterCatalog>>
export type MeterCatalogError = StudioError

export const meterCatalogQueryOptions = () =>
  queryOptions({
    queryKey: usageInsightsKeys.meterCatalog(),
    queryFn: ({ signal }) => getMeterCatalog(signal),
    // The catalog only changes with a new catalog version, so it doesn't change within a session.
    staleTime: Infinity,
  })

/** The catalog the mocked usage handlers are built against, from the real endpoint. */
export const ensureMeterCatalog = (client: QueryClient) =>
  client.ensureQueryData(meterCatalogQueryOptions())
