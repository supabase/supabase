import { queryOptions, useQuery, type QueryClient } from '@tanstack/react-query'

import type { ReplicationClustersData } from './clusters-query'
import { replicationKeys } from './keys'
import { pipelineIdSchema } from './pipeline-id'
import { replicationPollingOptions } from './polling'
import { checkReplicationFeatureFlagRetry } from './utils'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

type ReplicationPipelinesParams = { projectRef?: string; clusterId?: string }

/** Lifecycle states the platform can leave on its own, so pipelines in them are polled. */
export const CHANGING_LIFECYCLE_STATES: readonly string[] = ['creating', 'deleting', 'moving']

async function fetchReplicationPipelines(
  { projectRef, clusterId }: ReplicationPipelinesParams,
  signal?: AbortSignal,
  queryClient?: QueryClient
) {
  if (!projectRef) throw new Error('projectRef is required')

  const { data, error } = await get('/platform/replication/{ref}/pipelines', {
    params: { path: { ref: projectRef }, query: { cluster_id: clusterId } },
    signal,
  })

  if (error) handleError(error)
  const previous = queryClient?.getQueryData<ReplicationPipelinesData>(
    replicationKeys.pipelines(projectRef, clusterId)
  )
  const moveChanged =
    data.pipelines.some(({ id, lifecycle_state }) => {
      const prior = previous?.pipelines.find((pipeline) => pipeline.id === String(id))
      return (
        (lifecycle_state === 'moving' && prior?.lifecycle_state !== 'moving') ||
        (lifecycle_state === 'moved' && prior?.lifecycle_state !== 'moved')
      )
    }) ||
    previous?.pipelines.some(
      ({ id, lifecycle_state }) =>
        lifecycle_state === 'moving' &&
        !data.pipelines.some(
          (pipeline) => String(pipeline.id) === id && pipeline.lifecycle_state === 'moving'
        )
    )
  if (queryClient && moveChanged) {
    const discovery = queryClient.getQueryData<ReplicationClustersData>(replicationKeys.clusters())
    const clusterIds = new Set<string | undefined>([
      clusterId,
      ...(discovery?.regions.map((region) =>
        region.cluster_id === discovery.default_cluster_id ? undefined : region.cluster_id
      ) ?? []),
    ])
    // Load the target destination before removing the moved source from the visible list.
    await Promise.all(
      [...clusterIds].map((id) =>
        queryClient.invalidateQueries({
          queryKey: replicationKeys.destinations(projectRef, id),
          refetchType: 'all',
        })
      )
    )
    for (const id of clusterIds) {
      if (id === clusterId) continue
      // The other cluster may be responding to the same move. Do not await or cancel that fetch.
      void queryClient.invalidateQueries(
        {
          queryKey: replicationKeys.pipelines(projectRef, id),
          refetchType: 'all',
        },
        { cancelRefetch: false }
      )
    }
  }
  return {
    ...data,
    pipelines: data.pipelines.map((pipeline) => ({
      ...pipeline,
      id: pipelineIdSchema.parse(pipeline.id),
    })),
  }
}

export type ReplicationPipelinesData = Awaited<ReturnType<typeof fetchReplicationPipelines>>
export type Pipeline = ReplicationPipelinesData['pipelines'][0]

export const replicationPipelinesQueryOptions = ({
  projectRef,
  clusterId,
}: ReplicationPipelinesParams) =>
  queryOptions<ReplicationPipelinesData, StudioError>({
    queryKey: replicationKeys.pipelines(projectRef, clusterId),
    queryFn: ({ signal, client }) =>
      fetchReplicationPipelines({ projectRef, clusterId }, signal, client),
    select: (data) => ({
      ...data,
      pipelines: data.pipelines.filter(({ lifecycle_state }) => lifecycle_state !== 'moved'),
    }),
    enabled: typeof projectRef !== 'undefined',
    refetchOnWindowFocus: false,
    retry: checkReplicationFeatureFlagRetry,
    // The platform finishes creating, deleting and moving pipelines without a user action.
    refetchInterval: (query) => {
      if (query.state.error) return replicationPollingOptions.refetchInterval(query)
      return query.state.data?.pipelines.some(({ lifecycle_state }) =>
        CHANGING_LIFECYCLE_STATES.includes(lifecycle_state)
      )
        ? replicationPollingOptions.refetchInterval(query)
        : false
    },
  })

export const useReplicationPipelinesQuery = (
  variables: ReplicationPipelinesParams,
  { enabled = true, ...options }: UseCustomQueryOptions<ReplicationPipelinesData, StudioError> = {}
) => {
  const { projectRef, clusterId } = variables
  return useQuery<ReplicationPipelinesData, StudioError>({
    ...replicationPipelinesQueryOptions({ projectRef, clusterId }),
    enabled: enabled && typeof projectRef !== 'undefined',
    ...options,
  })
}
