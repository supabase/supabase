import { useQuery } from '@tanstack/react-query'
import type { components } from 'api-types'

import { get, handleError } from '@/data/fetchers'
import { organizationKeys } from '@/data/organizations/keys'
import type { StudioError } from '@/lib/errors/studio-errors'
import { EMPTY_ARR } from '@/lib/void'
import { UseCustomQueryOptions } from '@/types'

export type FeatureKey =
  components['schemas']['ListEntitlementsResponse_Output']['entitlements'][number]['feature']['key']

export type EntitlementsVariables = {
  slug: string
}

export type EntitlementConfig =
  components['schemas']['ListEntitlementsResponse_Output']['entitlements'][0]['config']
export type Entitlement =
  components['schemas']['ListEntitlementsResponse_Output']['entitlements'][0]
export type EntitlementType = Entitlement['type']

export async function getEntitlements(
  { slug }: EntitlementsVariables,
  signal?: AbortSignal,
  headers?: HeadersInit
) {
  if (!slug) throw new Error('slug is required')

  const { data, error } = await get('/platform/organizations/{slug}/entitlements', {
    params: { path: { slug } },
    signal,
    ...(headers && { headers }),
  })
  if (error) handleError(error)

  return {
    ...data,
    entitlements: Array.isArray(data?.entitlements) ? data.entitlements : EMPTY_ARR,
  }
}

export type EntitlementsData = Awaited<ReturnType<typeof getEntitlements>>
export type EntitlementsError = StudioError

export const useEntitlementsQuery = <TData = EntitlementsData>(
  { slug }: EntitlementsVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<EntitlementsData, EntitlementsError, TData> = {}
) => {
  return useQuery<EntitlementsData, EntitlementsError, TData>({
    queryKey: organizationKeys.entitlements(slug),
    queryFn: ({ signal }) => getEntitlements({ slug }, signal),
    enabled: enabled && typeof slug !== 'undefined',
    ...options,
    staleTime: 30 * 60 * 1000,
  })
}
