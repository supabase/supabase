import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

import { getAddReadReplicaPath } from '@/components/interfaces/Settings/Infrastructure/Infrastructure.utils'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'
import { navigateToUrl } from '@/lib/navigation'

const LEGACY_READ_REPLICA_DESTINATION_TYPE = 'Read Replica'
const pipelinesIndexRoute = getRouteApi('/project/$ref/database/pipelines/')

/**
 * Bookmarks and old CTAs used `/database/replication?destinationType=Read+Replica`.
 * That type no longer exists on this page; send those users to Infrastructure.
 */
export const useRedirectLegacyReadReplicaDestination = () => {
  const navigate = useNavigate()
  const projectRef = useProjectRef()
  const destinationType = pipelinesIndexRoute.useSearch({
    select: (search) => search.destinationType,
  })
  const { infrastructureReadReplicas } = useIsFeatureEnabled(['infrastructure:read_replicas'])

  useEffect(() => {
    if (!infrastructureReadReplicas) return
    if (destinationType !== LEGACY_READ_REPLICA_DESTINATION_TYPE) return

    void navigateToUrl(navigate, getAddReadReplicaPath(projectRef), { replace: true })
  }, [destinationType, infrastructureReadReplicas, navigate, projectRef])
}
