import { useQuery } from '@tanstack/react-query'

import { resourceKeys } from './keys'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type ResourceVariables = {
  projectRef?: string
  id?: string
}

export type ResourceResponse = {
  id: string
}

export async function getResource({ projectRef, id }: ResourceVariables, signal?: AbortSignal) {
  if (!projectRef) throw new Error('projectRef is required')

  // @ts-ignore Just a sample here, TS lint will validate if the endpoint is valid
  const { data, error } = await get(`/platform/projects/{ref}/resources/{id}`, {
    params: { path: { ref: projectRef, id } },
    signal,
  })
  if (error) handleError(error)
  return data
}

export type ResourceData = Awaited<ReturnType<typeof getResource>>
export type ResourceError = StudioError

export const useResourceQuery = <TData = ResourceData>(
  { projectRef, id }: ResourceVariables,
  { enabled = true, ...options }: UseCustomQueryOptions<ResourceData, ResourceError, TData> = {}
) =>
  useQuery<ResourceData, ResourceError, TData>({
    queryKey: resourceKeys.resource(projectRef, id),
    queryFn: ({ signal }) => getResource({ projectRef, id }, signal),
    enabled: enabled && typeof projectRef !== 'undefined' && typeof id !== 'undefined',
    ...options,
  })
