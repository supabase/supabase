import { useQuery } from '@tanstack/react-query'

import { getPreferredClusterId } from '@/components/interfaces/Database/Replication/PipelineClusterScope.utils'
import { replicationClustersQueryOptions } from '@/data/replication/clusters-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { IS_PLATFORM } from '@/lib/constants'

const missingDatabaseRegion = { message: 'The project did not return a database region.' }

/** Selects a pipeline region once the available regions and database region are known. */
export const usePreferredPipelineClusterId = ({ enabled = true } = {}) => {
  const options = replicationClustersQueryOptions()

  const { data: clusters, isPending: isDiscovering } = useQuery({
    ...options,
    enabled: enabled && options.enabled,
  })
  const shouldLoadProject = enabled && IS_PLATFORM && clusters !== undefined

  const {
    data: project,
    isPending: isProjectPending,
    isFetched: hasFetchedProject,
    isFetching: isFetchingProject,
    error: projectError,
    refetch: retryDatabaseRegion,
  } = useSelectedProjectQuery({ enabled: shouldLoadProject })
  const databaseRegion = shouldLoadProject ? project?.region?.trim() || undefined : undefined
  const isWaitingForProject = shouldLoadProject && !databaseRegion

  // AlertError's telemetry also observes the project. Keep the alert mounted through a retry.
  const hasDatabaseRegionLookupFailed = isWaitingForProject && hasFetchedProject
  const databaseRegionError =
    hasDatabaseRegionLookupFailed && !isProjectPending
      ? (projectError ?? missingDatabaseRegion)
      : null

  return {
    databaseRegion,
    clusterId: getPreferredClusterId(clusters, databaseRegion),
    isReady: !enabled || ((!IS_PLATFORM || !isDiscovering) && !isWaitingForProject),
    hasDatabaseRegionLookupFailed,
    databaseRegionError,
    isFetchingDatabaseRegion: shouldLoadProject && isFetchingProject,
    retryDatabaseRegion,
  }
}
