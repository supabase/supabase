import { queryOptions, useQuery } from '@tanstack/react-query'

import { replicationKeys } from './keys'
import { pipelineIdSchema } from './pipeline-id'
import { checkReplicationFeatureFlagRetry } from './utils'
import { get, handleError } from '@/data/fetchers'
import type { StudioError } from '@/lib/errors/studio-errors'
import type { UseCustomQueryOptions } from '@/types'

type ReplicationPipelinesParams = { projectRef?: string; clusterId?: string }

export const PIPELINE_LIFECYCLE_POLL_INTERVAL_MS = 5_000

/** Lifecycle states the platform can leave on its own, so pipelines in them are polled. */
export const CHANGING_LIFECYCLE_STATES: readonly string[] = ['creating', 'deleting', 'moving']

async function fetchReplicationPipelines(
  { projectRef, clusterId }: ReplicationPipelinesParams,
  signal?: AbortSignal
) {
  if (!projectRef) throw new Error('projectRef is required')

  const { data, error } = await get('/platform/replication/{ref}/pipelines', {
    params: { path: { ref: projectRef }, query: { cluster_id: clusterId } },
    signal,
  })

  if (error) handleError(error)
  return {
    ...data,
    // A copy a finished move left in its old cluster is not the user's pipeline anymore.
    pipelines: data.pipelines
      .filter(({ lifecycle_state }) => lifecycle_state !== 'moved')
      .map((pipeline) => ({
        ...pipeline,
        id: pipelineIdSchema.parse(pipeline.id),
      })),
  }
}

export type ReplicationPipelinesData = Awaited<ReturnType<typeof fetchReplicationPipelines>>
export type Pipeline = ReplicationPipelinesData['pipelines'][0]

export const replicationPipelinesQueryOptions = <TData = ReplicationPipelinesData>({
  projectRef,
  clusterId,
}: ReplicationPipelinesParams) =>
  queryOptions<ReplicationPipelinesData, StudioError, TData>({
    queryKey: replicationKeys.pipelines(projectRef, clusterId),
    queryFn: ({ signal }) => fetchReplicationPipelines({ projectRef, clusterId }, signal),
    enabled: typeof projectRef !== 'undefined',
    refetchOnWindowFocus: false,
    retry: checkReplicationFeatureFlagRetry,
    // The platform finishes creating, deleting and moving pipelines without a user action.
    refetchInterval: (query) =>
      query.state.data?.pipelines.some(({ lifecycle_state }) =>
        CHANGING_LIFECYCLE_STATES.includes(lifecycle_state)
      )
        ? PIPELINE_LIFECYCLE_POLL_INTERVAL_MS
        : false,
  })

export const useReplicationPipelinesQuery = <TData = ReplicationPipelinesData>(
  variables: ReplicationPipelinesParams,
  {
    enabled = true,
    ...options
  }: UseCustomQueryOptions<ReplicationPipelinesData, StudioError, TData> = {}
) => {
  const { projectRef, clusterId } = variables
  return useQuery<ReplicationPipelinesData, StudioError, TData>({
    ...replicationPipelinesQueryOptions<TData>({ projectRef, clusterId }),
    enabled: enabled && typeof projectRef !== 'undefined',
    ...options,
  })
}
