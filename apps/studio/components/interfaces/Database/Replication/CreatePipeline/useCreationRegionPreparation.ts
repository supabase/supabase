import { useEffect, useState } from 'react'

import { useEnsurePipelineRegionSource } from './useEnsurePipelineRegionSource'
import { useLatest } from '@/hooks/misc/useLatest'

interface UseCreationRegionPreparationArgs {
  projectRef: string | undefined
  /** Whether the creation form is allowed to render and the region can be prepared. */
  canPrepareRegion: boolean
  isDatabaseRegionBlocked: boolean
  /** The region currently preferred for the project's database. */
  preferredCluster: { clusterId: string | undefined; databaseRegion: string | undefined }
  /** False once the sheet closes or switches to edit mode, which resets all preparation state. */
  isActive: boolean
}

/** Prepares the source in the pipeline region a new pipeline will be created in. */
export const useCreationRegionPreparation = ({
  projectRef,
  canPrepareRegion,
  isDatabaseRegionBlocked,
  preferredCluster,
  isActive,
}: UseCreationRegionPreparationArgs) => {
  const [lockedPlacement, setLockedPlacement] = useState<{
    clusterId: string | undefined
    databaseRegion: string | undefined
  }>()
  const [hasFinishedInitialPreparation, setHasFinishedInitialPreparation] = useState(false)

  const creationClusterId = lockedPlacement ? lockedPlacement.clusterId : preferredCluster.clusterId
  const databaseRegion = lockedPlacement
    ? lockedPlacement.databaseRegion
    : preferredCluster.databaseRegion

  const {
    ensureRegionSource,
    isCreatingSource,
    hasAttemptedRegion,
    attemptedClusterId,
    error: sourcePreparationError,
    reset: resetRegionSource,
  } = useEnsurePipelineRegionSource(projectRef)

  const hasAttemptedCurrentRegion = hasAttemptedRegion && attemptedClusterId === creationClusterId
  const isPreparingRegion = canPrepareRegion && (!hasAttemptedCurrentRegion || isCreatingSource)
  const regionSourceError =
    canPrepareRegion && hasAttemptedCurrentRegion ? sourcePreparationError : null
  if (canPrepareRegion && !isPreparingRegion && !hasFinishedInitialPreparation) {
    setHasFinishedInitialPreparation(true)
  }
  const isInitialPreparation = isPreparingRegion && !hasFinishedInitialPreparation

  const latestPlacement = useLatest({
    creationClusterId,
    databaseRegion,
    isDatabaseRegionBlocked,
    isPreparingRegion,
    regionSourceError,
  })
  const lockCreationPlacement = (validatedClusterId: string | undefined) => {
    const current = latestPlacement.current
    if (
      current.creationClusterId !== validatedClusterId ||
      current.isDatabaseRegionBlocked ||
      current.isPreparingRegion ||
      current.regionSourceError
    ) {
      return false
    }
    // A late project lookup must not change the region after validation starts.
    setLockedPlacement({ clusterId: validatedClusterId, databaseRegion: current.databaseRegion })
    return true
  }

  useEffect(() => {
    if (canPrepareRegion && !isCreatingSource && !hasAttemptedCurrentRegion) {
      void ensureRegionSource(creationClusterId)
    }
  }, [
    canPrepareRegion,
    creationClusterId,
    ensureRegionSource,
    hasAttemptedCurrentRegion,
    isCreatingSource,
  ])

  useEffect(() => {
    if (isActive) return
    setLockedPlacement(undefined)
    setHasFinishedInitialPreparation(false)
    resetRegionSource()
  }, [isActive, resetRegionSource])

  return {
    creationClusterId,
    databaseRegion,
    isPreparingRegion,
    isInitialPreparation,
    hasFinishedInitialPreparation,
    regionSourceError,
    retryRegionPreparation: () => void ensureRegionSource(creationClusterId),
    lockCreationPlacement,
  }
}
