import { useParams } from '@tanstack/react-router'
import { useFeatureFlags } from 'common'

import { useIsPipelinesEnabled } from '@/components/interfaces/Database/Replication/useIsPipelinesEnabled'
import { useProjectDetailQuery } from '@/data/projects/project-detail-query'
import { useReplicationSourcesQuery } from '@/data/replication/sources-query'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'

/**
 * Whether to surface Pipelines logs (legacy logs sidebar and the unified logs filter). Only
 * projects with Pipelines enabled and at least one replication source produce these logs.
 */
export const useShowPipelinesLogs = () => {
  const projectRef = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const { hasLoaded: hasLoadedFlags, isConfigCatStale } = useFeatureFlags()
  const { isLoading: isLoadingProject } = useProjectDetailQuery({ ref: projectRef })
  const { isLoading: isLoadingOrganization } = useSelectedOrganizationQuery()

  const isPipelinesEnabled = useIsPipelinesEnabled()
  const isLoadingAccess =
    !hasLoadedFlags || !!isConfigCatStale || isLoadingProject || isLoadingOrganization

  const { data, isLoading: isLoadingSources } = useReplicationSourcesQuery(
    { projectRef },
    {
      enabled: isPipelinesEnabled,
      retry: false,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    }
  )

  return {
    showPipelinesLogs: isPipelinesEnabled && (data?.sources?.length ?? 0) > 0,
    isLoading: isLoadingAccess || (isPipelinesEnabled && isLoadingSources),
  }
}
