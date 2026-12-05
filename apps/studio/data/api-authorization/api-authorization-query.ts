import { useQuery } from '@tanstack/react-query'

import { resourceKeys } from './keys'
import type { components } from '@/data/api'
import { get, handleError, unguarded } from '@/data/fetchers'
import { UseCustomQueryOptions } from '@/types'

export type ApiAuthorizationVariables = {
  id?: string
}

export type ApiAuthorizationResponse = components['schemas']['GetOAuthAuthorizationResponse_Output']

export async function getApiAuthorizationDetails(
  { id }: ApiAuthorizationVariables,
  signal?: AbortSignal
) {
  if (!id) throw new Error('Authorization ID is required')

  const { data, error } = await get('/platform/oauth/authorizations/{id}', {
    params: { path: { id } },
    signal,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)
  return data
}

export type ResourceData = Awaited<ReturnType<typeof getApiAuthorizationDetails>>
export type ResourceError = { errorEventId: string; message: string }

export const useApiAuthorizationQuery = <TData = ResourceData>(
  { id }: ApiAuthorizationVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<ResourceData, ResourceError, TData> = {}
) =>
  useQuery<ResourceData, ResourceError, TData>({
    queryKey: resourceKeys.resource(id),
    queryFn: ({ signal }) => getApiAuthorizationDetails({ id }, signal),
    enabled: enabled && typeof id !== 'undefined',
    ...options,
  })
