import { useCallback, useMemo, useState } from 'react'

import { usePreferredPipelineClusterId } from '../usePreferredPipelineClusterId'
import { useSetUpPipelineRegionSource } from './useSetUpPipelineRegionSource'
import { useReplicationSourceId } from '@/data/replication/sources-query'
import { useLatest } from '@/hooks/misc/useLatest'

export const usePipelineCreationRegion = (projectRef: string | undefined) => {
  const preferred = usePreferredPipelineClusterId()
  const [placement, setPlacement] = useState<{
    clusterId: string | undefined
    databaseRegion: string | undefined
  }>()

  const clusterId = placement ? placement.clusterId : preferred.clusterId
  const databaseRegion = placement ? placement.databaseRegion : preferred.databaseRegion
  const isRegionReady = preferred.isReady
  const isRegionReadyRef = useLatest(isRegionReady)
  const canUseRegion = useCallback(() => isRegionReadyRef.current, [isRegionReadyRef])

  const sourceId = useReplicationSourceId({
    projectRef: isRegionReady ? projectRef : undefined,
    clusterId,
  })
  const {
    setUpRegionSource,
    isCreatingSource,
    error: regionError,
  } = useSetUpPipelineRegionSource(projectRef)

  const prepareRegion = useCallback(async () => {
    if (!canUseRegion()) return false

    // Validation and submission must keep using the region whose source we prepared.
    if (!placement) setPlacement({ clusterId, databaseRegion })
    return (await setUpRegionSource(clusterId)) && canUseRegion()
  }, [canUseRegion, placement, clusterId, databaseRegion, setUpRegionSource])

  return useMemo(
    () => ({
      preferred,
      clusterId,
      databaseRegion,
      isRegionReady,
      canUseRegion,
      sourceId,
      prepareRegion,
      isCreatingSource,
      regionError,
    }),
    [
      preferred,
      clusterId,
      databaseRegion,
      isRegionReady,
      canUseRegion,
      sourceId,
      prepareRegion,
      isCreatingSource,
      regionError,
    ]
  )
}
