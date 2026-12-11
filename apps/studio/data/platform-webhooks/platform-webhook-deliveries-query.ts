import { useQuery } from '@tanstack/react-query'

import { platformWebhooksKeys } from './keys'
import { listWebhookDeliveries, type WebhookScopeParams } from './platform-webhooks-fetchers'
import { toWebhookDelivery } from './platform-webhooks-mappers'
import type { WebhookDelivery } from '@/components/interfaces/Platform/Webhooks/PlatformWebhooks.types'
import {
  buildDeliveryFilterParams,
  type DeliveryFilters,
} from '@/components/interfaces/Platform/Webhooks/PlatformWebhooksDeliveryFilters.utils'
import { getDeliveriesRefetchInterval } from '@/components/interfaces/Platform/Webhooks/PlatformWebhooksPage.utils'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

interface WebhookDeliveriesVariables {
  scope: WebhookScopeParams
  endpointId: string
  size?: number
  after?: string
  before?: string
  filters?: DeliveryFilters
}

async function getWebhookDeliveries(
  { scope, endpointId, size, after, before, filters }: WebhookDeliveriesVariables,
  signal?: AbortSignal
): Promise<WebhookDelivery[]> {
  // The filters are turned into request values here, at fetch time, so "last hour" is always
  // counted back from now, and the query key only holds the label the user picked.
  const result = await listWebhookDeliveries(
    scope,
    endpointId,
    { size, after, before },
    filters && buildDeliveryFilterParams(filters),
    signal
  )
  return (result?.data ?? []).map((delivery) => toWebhookDelivery(delivery, endpointId))
}

export type WebhookDeliveriesData = Awaited<ReturnType<typeof getWebhookDeliveries>>

export const useWebhookDeliveriesQuery = <TData = WebhookDeliveriesData>(
  variables: WebhookDeliveriesVariables,
  {
    enabled = true,
    isLive = false,
    isAwaitingDelivery = false,
    ...options
  }: UseCustomQueryOptions<WebhookDeliveriesData, StudioError, TData> & {
    isLive?: boolean
    isAwaitingDelivery?: boolean
  } = {}
) => {
  const { scope, endpointId, size, after, before, filters } = variables

  return useQuery<WebhookDeliveriesData, StudioError, TData>({
    queryKey: platformWebhooksKeys.deliveries(scope, endpointId, size, after, before, filters),
    queryFn: ({ signal }) =>
      getWebhookDeliveries({ scope, endpointId, size, after, before, filters }, signal),
    enabled: enabled && Boolean(endpointId),
    refetchInterval: (query) =>
      getDeliveriesRefetchInterval({
        isLive,
        isAwaitingDelivery,
        deliveries: query.state.data ?? [],
      }),
    ...options,
  })
}
