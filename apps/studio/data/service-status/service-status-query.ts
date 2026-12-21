import { useQuery } from '@tanstack/react-query'
import { components } from 'api-types'
import { useIsLoggedIn } from 'common'

import { serviceStatusKeys } from './keys'
import { get, handleError, unguarded } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

export type ProjectServiceStatusVariables = {
  projectRef?: string
}

// Omit the 'healthy' field as it's equivalent to status = 'ACTIVE_HEALTHY'
export type ServiceHealthResponse = Omit<
  components['schemas']['V1ServiceHealthResponse_Output'],
  'healthy'
>
export type ProjectServiceStatus = ServiceHealthResponse['status']

export async function getProjectServiceStatus(
  { projectRef }: ProjectServiceStatusVariables,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')

  const { data, error } = await get(`/v1/projects/{ref}/health`, {
    params: {
      path: { ref: projectRef },
      query: {
        services: ['auth', 'realtime', 'rest', 'storage', 'db'],
      },
    },
    signal,
    grant: unguarded.migrating,
  })

  if (error) handleError(error)

  return data as readonly ServiceHealthResponse[]
}

export type ProjectServiceStatusData = Awaited<ReturnType<typeof getProjectServiceStatus>>
export type ProjectServiceStatusError = StudioError

export const useProjectServiceStatusQuery = <TData = ProjectServiceStatusData>(
  { projectRef }: ProjectServiceStatusVariables,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<ProjectServiceStatusData, ProjectServiceStatusError, TData> = {}
) => {
  const isLoggedIn = useIsLoggedIn()

  return useQuery<ProjectServiceStatusData, ProjectServiceStatusError, TData>({
    queryKey: serviceStatusKeys.serviceStatus(projectRef),
    queryFn: ({ signal }) => getProjectServiceStatus({ projectRef }, signal),
    enabled: enabled && isLoggedIn && typeof projectRef !== 'undefined',
    ...options,
  })
}
