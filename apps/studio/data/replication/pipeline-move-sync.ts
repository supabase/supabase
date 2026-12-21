import type { QueryClient } from '@tanstack/react-query'

import type { ReplicationClustersData } from './clusters-query'
import { replicationKeys } from './keys'
import { hasMoveStateChanged } from './pipeline-move.utils'
import { getPipelineListMeta, type ReplicationPipelinesData } from './pipelines-query'

/**
 * A move changes pipelines and destinations in more than one cluster, but each cluster's pipelines
 * query only sees its own side. Watching the cache for move transitions keeps the fetcher pure and
 * runs the refresh once per fetch, however many components observe the query.
 *
 * Returns an unsubscribe function.
 */
export function subscribeToPipelineMoves(queryClient: QueryClient) {
  const lastSeen = new Map<string, ReplicationPipelinesData>()

  return queryClient.getQueryCache().subscribe((event) => {
    const { query } = event
    const meta = getPipelineListMeta(query)
    if (!meta) return

    if (event.type === 'removed') {
      lastSeen.delete(query.queryHash)
      return
    }
    if (event.type !== 'updated' || event.action.type !== 'success') return

    const next: ReplicationPipelinesData | undefined = query.state.data
    if (!next) return
    const previous = lastSeen.get(query.queryHash)
    lastSeen.set(query.queryHash, next)

    // Optimistic cache edits (e.g. dropping a deleted pipeline) are not platform transitions
    if (event.action.manual) return
    if (!hasMoveStateChanged(previous, next)) return

    const { projectRef, clusterId } = meta
    const discovery = queryClient.getQueryData<ReplicationClustersData>(replicationKeys.clusters())
    const clusterIds = new Set<string | undefined>([
      clusterId,
      ...(discovery?.regions.map((region) =>
        region.cluster_id === discovery.default_cluster_id ? undefined : region.cluster_id
      ) ?? []),
    ])

    for (const id of clusterIds) {
      void queryClient.invalidateQueries({
        queryKey: replicationKeys.destinations(projectRef, id),
        refetchType: 'all',
      })
      if (id === clusterId) continue
      // The other cluster may be responding to the same move. Do not cancel that fetch.
      void queryClient.invalidateQueries(
        { queryKey: replicationKeys.pipelines(projectRef, id), refetchType: 'all' },
        { cancelRefetch: false }
      )
    }
  })
}
