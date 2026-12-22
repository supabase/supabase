import { useQueries } from '@tanstack/react-query'
import { useMemo } from 'react'

import { useReplicationClusters } from '@/components/interfaces/Database/Replication/useReplicationClusters'
import { replicationSourcesQueryOptions } from '@/data/replication/sources-query'
import { checkLocalPipelinesNotSetUp } from '@/data/replication/utils'

export const usePipelineCreationSourceAvailability = ({
  projectRef,
  enabled,
}: {
  projectRef: string | undefined
  enabled: boolean
}) => {
  const canQuerySources = !!projectRef && enabled

  const {
    clusters,
    isDiscovering,
    error: discoveryError,
    refetch,
  } = useReplicationClusters({ enabled: canQuerySources })

  // Sources cached before this point may be stale, so only data fetched after it counts as
  // verified. It restarts whenever querying (re)starts or the project changes, as the queries'
  // own mount does. A later failed refetch keeps its data and `dataUpdatedAt`, so a source that
  // was verified stays available when a background refresh errors.
  const queriedProjectRef = canQuerySources ? projectRef : undefined
  const verifiedAfter = useMemo(() => (queriedProjectRef ? Date.now() : 0), [queriedProjectRef])

  const sources = useQueries({
    queries: (canQuerySources ? clusters : []).map(({ clusterId, isDefault }) => ({
      ...replicationSourcesQueryOptions({
        projectRef,
        clusterId: isDefault ? undefined : clusterId,
      }),
      enabled: canQuerySources && !isDiscovering && !discoveryError,
      refetchOnMount: 'always' as const,
      staleTime: 0,
    })),
  })

  const hasSource = sources.some(
    (query) =>
      query.dataUpdatedAt > verifiedAfter &&
      query.data?.sources.some((source) => source.name === projectRef)
  )

  const isPending =
    canQuerySources &&
    !hasSource &&
    !discoveryError &&
    (isDiscovering ||
      sources.some((query) => !query.isFetchedAfterMount || query.isPending || query.isFetching))

  const failedSources = sources.filter(
    ({ error }) => error !== null && !checkLocalPipelinesNotSetUp(error)
  )

  const error =
    canQuerySources && !hasSource && !isPending
      ? (discoveryError ?? failedSources[0]?.error)
      : undefined

  const retry = () =>
    discoveryError ? refetch() : Promise.all(failedSources.map(({ refetch }) => refetch()))

  return { hasSource, isPending, error, retry }
}
