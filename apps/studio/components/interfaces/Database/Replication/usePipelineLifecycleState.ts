import { useQueries } from '@tanstack/react-query'

import { resolvePipelineCopies } from './Pipeline.utils'
import { useReplicationClusters } from './useReplicationClusters'
import {
  replicationPipelinesQueryOptions,
  type Pipeline,
  type ReplicationPipelinesData,
} from '@/data/replication/pipelines-query'

/** A ready source copy still cannot change while another cluster is preparing its move. */
export const usePipelineLifecycleState = (
  projectRef: string | undefined,
  pipeline: Pick<Pipeline, 'id' | 'lifecycle_state'> | undefined,
  clusterId: string | undefined
) => {
  const { clusters } = useReplicationClusters()
  const results = useQueries({
    queries: clusters.map(({ clusterId, isDefault }) => {
      const options = replicationPipelinesQueryOptions({
        projectRef,
        clusterId: isDefault ? undefined : clusterId,
      })
      return {
        ...options,
        select: (data: ReplicationPipelinesData) => data,
        enabled: options.enabled && pipeline !== undefined,
      }
    }),
  })
  if (!pipeline) return undefined
  if (
    pipeline.lifecycle_state === 'ready' &&
    results.some(({ isPending, isError, data }) => isPending || (isError && !data))
  )
    return 'unknown'
  const clusterIndex = clusters.findIndex(
    (cluster) => (cluster.isDefault ? undefined : cluster.clusterId) === clusterId
  )
  const listedPipeline = results[clusterIndex]?.data?.pipelines.find(({ id }) => id === pipeline.id)
  const localPipeline =
    pipeline.lifecycle_state !== 'ready' ? pipeline : (listedPipeline ?? pipeline)
  return resolvePipelineCopies([
    localPipeline,
    ...results.flatMap(({ data }) => data?.pipelines ?? []),
  ]).lifecycleStateOf(localPipeline)
}
