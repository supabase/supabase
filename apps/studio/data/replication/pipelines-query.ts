import { queryOptions, useQuery, type Query } from '@tanstack/react-query'
import { z } from 'zod'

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
    pipelines: data.pipelines.map((pipeline) => ({
      ...pipeline,
      id: pipelineIdSchema.parse(pipeline.id),
    })),
  }
}

export type ReplicationPipelinesData = Awaited<ReturnType<typeof fetchReplicationPipelines>>
export type Pipeline = ReplicationPipelinesData['pipelines'][0]

const PIPELINE_LIST_META_KEY = 'replicationPipelineList'
const pipelineListMetaSchema = z.object({
  projectRef: z.string(),
  clusterId: z.string().optional(),
})

/** Identifies a pipelines-list query (and its scope) from a cache event; undefined for others. */
export const getPipelineListMeta = (query: Pick<Query, 'meta'>) => {
  const result = pipelineListMetaSchema.safeParse(query.meta?.[PIPELINE_LIST_META_KEY])
  return result.success ? result.data : undefined
}

/** Drops the `moved` copy a move leaves behind in its source cluster. Pass it as `select`. */
export const excludeMovedPipelines = (
  data: ReplicationPipelinesData
): ReplicationPipelinesData => ({
  ...data,
  pipelines: data.pipelines.filter(({ lifecycle_state }) => lifecycle_state !== 'moved'),
})

export const replicationPipelinesQueryOptions = ({
  projectRef,
  clusterId,
}: ReplicationPipelinesParams) =>
  queryOptions<ReplicationPipelinesData, StudioError>({
    queryKey: replicationKeys.pipelines(projectRef, clusterId),
    queryFn: ({ signal }) => fetchReplicationPipelines({ projectRef, clusterId }, signal),
    meta: { [PIPELINE_LIST_META_KEY]: { projectRef, clusterId } },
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
