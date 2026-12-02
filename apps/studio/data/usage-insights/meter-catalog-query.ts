import { queryOptions } from '@tanstack/react-query'

import { usageInsightsKeys } from './keys'
import { getMockMeterCatalog } from './usage-insights.mock'
import type { StudioError } from '@/lib/errors/studio-errors'

async function getMeterCatalog() {
  // TODO(usage-insights): read from the usage API catalog endpoint once it exists.
  return getMockMeterCatalog()
}

export type MeterCatalogData = Awaited<ReturnType<typeof getMeterCatalog>>
export type MeterCatalogError = StudioError

export const meterCatalogQueryOptions = () =>
  queryOptions({
    queryKey: usageInsightsKeys.meterCatalog(),
    queryFn: () => getMeterCatalog(),
    // The catalog is versioned with releases, so it doesn't change within a session.
    staleTime: Infinity,
  })
