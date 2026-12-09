import { useFeatureFlags, useParams } from 'common'
import { parseAsInteger, parseAsStringEnum, useQueryState } from 'nuqs'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Button,
  DialogSectionSeparator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetSection,
  SheetTitle,
} from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { useEnsurePipelineRegionSource } from '../CreatePipeline/useEnsurePipelineRegionSource'
import { usePipelineCreationSourceAvailability } from '../CreatePipeline/usePipelineCreationSourceAvailability'
import { EnablePipelinesCallout } from '../EnablePipelinesCallout'
import { PipelineStatusName } from '../Replication.constants'
import { canModifyDestination } from '../ReplicationDiagram/Nodes.utils'
import { UnknownDestinationNotice } from '../UnknownDestinationNotice'
import { useDestinationInformation } from '../useDestinationInformation'
import { useIsPipelinesEnabled } from '../useIsPipelinesEnabled'
import { usePreferredPipelineClusterId } from '../usePreferredPipelineClusterId'
import { DestinationForm } from './DestinationForm'
import { NoDestinationsAvailable } from './DestinationForm/NoDestinationsAvailable'
import { DESTINATION_DOCS_PATHS } from './DestinationPanel.constants'
import { DestinationType } from './DestinationPanel.types'
import { DestinationTypeSelection } from './DestinationTypeSelection'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { AlertError } from '@/components/ui/AlertError'
import { DocsButton } from '@/components/ui/DocsButton'
import { useReplicationDestinationsQuery } from '@/data/replication/destinations-query'
import { checkLocalPipelinesNotSetUp } from '@/data/replication/utils'
import { useLatest } from '@/hooks/misc/useLatest'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { DOCS_URL, IS_PLATFORM } from '@/lib/constants'

interface DestinationPanelProps {
  /** The cluster of the destination being added or edited. `undefined` means the default cluster. */
  clusterId: string | undefined
}

export const DestinationPanel = ({ clusterId }: DestinationPanelProps) => {
  const { ref: projectRef } = useParams()
  const { hasLoaded: flagsLoaded } = useFeatureFlags()
  const { isPending: isOrganizationPending } = useSelectedOrganizationQuery()
  const hasPipelinesDestinationAccess = useIsPipelinesEnabled()
  const isAccessLoading = IS_PLATFORM && (!flagsLoaded || isOrganizationPending)
  const { error: destinationsError } = useReplicationDestinationsQuery({ projectRef, clusterId })
  const isLocalPipelinesNotSetUp = checkLocalPipelinesNotSetUp(destinationsError)

  const [urlDestinationType, setDestinationType] = useQueryState(
    'destinationType',
    parseAsStringEnum<DestinationType>([
      'BigQuery',
      'DuckLake',
      'Snowflake',
      'ClickHouse',
    ]).withOptions({
      history: 'push',
      clearOnDefault: true,
    })
  )

  const [edit, setEdit] = useQueryState(
    'edit',
    parseAsInteger.withOptions({
      history: 'push',
      clearOnDefault: true,
    })
  )

  const visible = urlDestinationType !== null || edit !== null
  const editMode = edit !== null

  const {
    sourceId,
    pipeline,
    statusName,
    replicationNotEnabled: isEditSourceMissing,
    type: existingDestinationType,
    destinationFetcher,
  } = useDestinationInformation({ id: edit, clusterId })
  const isUnknownDestination = editMode && existingDestinationType === 'Unknown'
  const destinationType =
    existingDestinationType === 'Unknown' ? null : (existingDestinationType ?? urlDestinationType)
  const invalidExistingDestination = destinationFetcher.error?.code === 404
  const hasDestinationError = editMode && destinationFetcher.isError && !invalidExistingDestination
  const showNoDestinations = !isAccessLoading && !hasPipelinesDestinationAccess
  const isEditLoading = editMode && destinationFetcher.isPending
  const canCheckCreation = visible && !editMode && !isAccessLoading && hasPipelinesDestinationAccess
  const {
    hasSource,
    isPending: isSourceAvailabilityPending,
    error: sourceAvailabilityError,
    retry: retrySourceAvailability,
  } = usePipelineCreationSourceAvailability({ projectRef, enabled: canCheckCreation })
  const preferredCluster = usePreferredPipelineClusterId({ enabled: canCheckCreation && hasSource })
  const [hasFinishedInitialPreparation, setHasFinishedInitialPreparation] = useState(false)
  const isDatabaseRegionBlocked = !editMode && !preferredCluster.isReady
  const isCreationLoading =
    isSourceAvailabilityPending ||
    (isDatabaseRegionBlocked &&
      !preferredCluster.hasDatabaseRegionLookupFailed &&
      !hasFinishedInitialPreparation)
  const replicationNotEnabled = editMode ? isEditSourceMissing : !hasSource
  const canRenderForm =
    visible &&
    !isAccessLoading &&
    !isSourceAvailabilityPending &&
    !sourceAvailabilityError &&
    hasPipelinesDestinationAccess
  const showEnablement = canRenderForm && replicationNotEnabled
  const showDestinationForm =
    canRenderForm &&
    !replicationNotEnabled &&
    (!isDatabaseRegionBlocked || hasFinishedInitialPreparation) &&
    (!editMode || canModifyDestination(existingDestinationType))

  const existingDestination = editMode
    ? {
        sourceId,
        destinationId: edit,
        pipelineId: pipeline?.id,
        statusName,
        enabled:
          statusName === PipelineStatusName.STARTED || statusName === PipelineStatusName.FAILED,
      }
    : undefined

  const checkIsDirtyRef = useRef<() => boolean>(() => false)

  const [lockedPlacement, setLockedPlacement] = useState<{
    clusterId: string | undefined
    databaseRegion: string | undefined
  }>()
  const creationClusterId = lockedPlacement ? lockedPlacement.clusterId : preferredCluster.clusterId
  const databaseRegion = lockedPlacement
    ? lockedPlacement.databaseRegion
    : preferredCluster.databaseRegion
  const {
    ensureRegionSource,
    isCreatingSource,
    hasAttemptedRegion,
    isRetryingRegion,
    attemptedClusterId,
    error: sourcePreparationError,
    reset: resetRegionSource,
  } = useEnsurePipelineRegionSource(projectRef)

  const canPrepareRegion = showDestinationForm && !editMode && !isDatabaseRegionBlocked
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

  let sourceStatus = ''
  if (isSourceAvailabilityPending) sourceStatus = 'Checking pipeline sources'
  else if (preferredCluster.hasDatabaseRegionLookupFailed)
    sourceStatus = 'Couldn’t load your database region.'
  else if (isDatabaseRegionBlocked) sourceStatus = 'Loading the database region'
  else if (isPreparingRegion) sourceStatus = 'Preparing pipeline region'
  else if (regionSourceError) sourceStatus = 'Failed to prepare pipeline region.'
  else if (canPrepareRegion) sourceStatus = 'Pipeline region is ready'

  useEffect(() => {
    if (visible && !editMode) return
    setLockedPlacement(undefined)
    setHasFinishedInitialPreparation(false)
    resetRegionSource()
  }, [visible, editMode, resetRegionSource])

  const onClose = () => {
    checkIsDirtyRef.current = () => false
    setDestinationType(null)
    setEdit(null)
  }

  const { confirmOnClose, handleOpenChange, modalProps } = useConfirmOnClose({
    checkIsDirty: () => checkIsDirtyRef.current(),
    onClose,
  })

  const destinationDocsPath = destinationType ? DESTINATION_DOCS_PATHS[destinationType] : undefined
  const docsUrl = `${DOCS_URL}${
    destinationDocsPath ?? '/guides/database/replication/pipelines#step-3-configure-a-destination'
  }`

  useEffect(() => {
    if (edit !== null && invalidExistingDestination) {
      toast(`Unable to find destination ID ${edit}`)
      setEdit(null)
    }
  }, [edit, invalidExistingDestination, setEdit])

  const typeSelection = (
    <>
      <DestinationTypeSelection clusterId={clusterId} />
      <DialogSectionSeparator />
    </>
  )

  const pipelinesTypeSelection = (
    <>
      {typeSelection}
      {destinationType != null && isLocalPipelinesNotSetUp && (
        <SheetSection className="pb-0!">
          <Admonition
            type="warning"
            title="Replication unavailable locally"
            description="Configure the replication API to manage pipelines in local development."
          />
        </SheetSection>
      )}
    </>
  )

  return (
    <>
      <Sheet open={visible} onOpenChange={handleOpenChange}>
        <SheetContent size="lg" showClose={false} className="max-w-3xl">
          <div className="flex flex-col h-full min-h-0" tabIndex={-1}>
            <SheetHeader className="flex items-center justify-between">
              <div>
                <SheetTitle>{editMode ? 'Edit pipeline' : 'Add pipeline'}</SheetTitle>
                <SheetDescription>
                  {editMode
                    ? 'Update how this pipeline sends data to its destination.'
                    : 'Send tables to an external destination for analytics workloads.'}
                </SheetDescription>
              </div>
              <DocsButton
                href={docsUrl}
                topic={`${destinationType ?? 'destination'} pipeline settings`}
              />
            </SheetHeader>

            <p role="status" aria-live="polite" className="sr-only">
              {sourceStatus}
            </p>
            {(isAccessLoading || isEditLoading || isCreationLoading || isInitialPreparation) && (
              <SheetSection>
                <GenericSkeletonLoader />
              </SheetSection>
            )}
            {isUnknownDestination && (
              <SheetSection>
                <UnknownDestinationNotice />
              </SheetSection>
            )}
            {sourceAvailabilityError && (
              <SheetSection>
                <AlertError
                  error={sourceAvailabilityError}
                  subject="Failed to retrieve pipeline sources"
                  showInstructions={false}
                  hideContactSupport
                  projectRef={projectRef}
                  additionalActions={
                    <Button onClick={() => void retrySourceAvailability()}>Retry</Button>
                  }
                />
              </SheetSection>
            )}
            {preferredCluster.hasDatabaseRegionLookupFailed && (
              <SheetSection>
                <AlertError
                  error={preferredCluster.databaseRegionError}
                  subject="Couldn’t load your database region"
                  showInstructions={false}
                  hideContactSupport
                  projectRef={projectRef}
                  additionalActions={
                    <Button
                      loading={preferredCluster.isFetchingDatabaseRegion}
                      onClick={() => void preferredCluster.retryDatabaseRegion()}
                    >
                      Retry
                    </Button>
                  }
                />
              </SheetSection>
            )}
            {hasDestinationError && (
              <SheetSection>
                <AlertError
                  error={destinationFetcher.error}
                  subject="Failed to retrieve destination information"
                  projectRef={projectRef}
                />
              </SheetSection>
            )}
            {showNoDestinations && (
              <div className="grow overflow-auto min-h-0">
                <NoDestinationsAvailable />
              </div>
            )}
            {showEnablement && (
              <div className="grow overflow-auto min-h-0">
                {pipelinesTypeSelection}
                <SheetSection>
                  <EnablePipelinesCallout type={destinationType} clusterId={clusterId} />
                </SheetSection>
              </div>
            )}
            {showDestinationForm && !isInitialPreparation && (
              <DestinationForm
                clusterId={editMode ? clusterId : creationClusterId}
                visible={visible}
                selectedType={destinationType ?? 'BigQuery'}
                existingDestination={existingDestination}
                typeSelection={pipelinesTypeSelection}
                checkIsDirtyRef={checkIsDirtyRef}
                onClose={onClose}
                onCancel={confirmOnClose}
                databaseRegion={editMode ? undefined : databaseRegion}
                isPreparingRegion={isPreparingRegion}
                isDatabaseRegionBlocked={isDatabaseRegionBlocked}
                isRetryingRegion={hasAttemptedCurrentRegion && isRetryingRegion}
                regionPreparationFailure={
                  regionSourceError
                    ? {
                        error: regionSourceError,
                        onRetry: () => void ensureRegionSource(creationClusterId),
                      }
                    : undefined
                }
                onStartCreationValidation={lockCreationPlacement}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
      <DiscardChangesConfirmationDialog {...modalProps} />
    </>
  )
}
