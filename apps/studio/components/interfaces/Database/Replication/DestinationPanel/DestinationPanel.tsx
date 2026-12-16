import { useFeatureFlags, useParams } from 'common'
import { parseAsInteger, parseAsStringEnum, useQueryState } from 'nuqs'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import {
  Button,
  Card,
  CardFooter,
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

import { getCreationStatusText } from '../CreatePipeline/getCreationStatusText.utils'
import { useCreationRegionPreparation } from '../CreatePipeline/useCreationRegionPreparation'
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
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { DOCS_URL, IS_PLATFORM } from '@/lib/constants'

interface DestinationPanelProps {
  /** The cluster of the destination being added or edited. `undefined` means the default cluster. */
  clusterId: string | undefined
  inlineEdit?: { destinationId: number; onClose: () => void }
}

export const DestinationPanel = ({ clusterId, inlineEdit }: DestinationPanelProps) => {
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

  const [sheetEdit, setEdit] = useQueryState(
    'edit',
    parseAsInteger.withOptions({
      history: 'push',
      clearOnDefault: true,
    })
  )

  const edit = inlineEdit?.destinationId ?? sheetEdit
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
  const isDatabaseRegionBlocked = !editMode && !preferredCluster.isReady

  const replicationNotEnabled = editMode ? isEditSourceMissing : !hasSource
  const canRenderForm =
    visible &&
    !isAccessLoading &&
    !isSourceAvailabilityPending &&
    !sourceAvailabilityError &&
    hasPipelinesDestinationAccess
  const showEnablement = canRenderForm && replicationNotEnabled
  const isFormAllowed =
    canRenderForm &&
    !replicationNotEnabled &&
    (!editMode || canModifyDestination(existingDestinationType))

  const canPrepareRegion = isFormAllowed && !editMode && !isDatabaseRegionBlocked
  const {
    creationClusterId,
    databaseRegion,
    isPreparingRegion,
    isInitialPreparation,
    hasFinishedInitialPreparation,
    regionSourceError,
    retryRegionPreparation,
    lockCreationPlacement,
  } = useCreationRegionPreparation({
    projectRef,
    canPrepareRegion,
    isDatabaseRegionBlocked,
    preferredCluster,
    isActive: visible && !editMode,
  })

  const showDestinationForm =
    isFormAllowed &&
    (!isDatabaseRegionBlocked || hasFinishedInitialPreparation) &&
    !isInitialPreparation

  const isCreationLoading =
    isSourceAvailabilityPending ||
    (isDatabaseRegionBlocked &&
      !preferredCluster.hasDatabaseRegionLookupFailed &&
      !hasFinishedInitialPreparation)

  const creationStatusText = getCreationStatusText({
    isSourceAvailabilityPending,
    hasDatabaseRegionLookupFailed: preferredCluster.hasDatabaseRegionLookupFailed,
    isDatabaseRegionBlocked,
    isPreparingRegion,
    hasRegionPreparationFailed: regionSourceError !== null,
    canPrepareRegion,
  })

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

  const onClose = () => {
    checkIsDirtyRef.current = () => false
    if (inlineEdit) {
      inlineEdit.onClose()
    } else {
      setDestinationType(null)
      setEdit(null)
    }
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
      if (inlineEdit) inlineEdit.onClose()
      else setEdit(null)
    }
  }, [edit, inlineEdit, invalidExistingDestination, setEdit])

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

  const editor = (
    <>
      <p role="status" aria-live="polite" className="sr-only">
        {creationStatusText}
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
          {!inlineEdit && pipelinesTypeSelection}
          <SheetSection>
            <EnablePipelinesCallout type={destinationType} clusterId={clusterId} />
          </SheetSection>
        </div>
      )}
      {showDestinationForm && (
        <DestinationForm
          clusterId={editMode ? clusterId : creationClusterId}
          visible={visible}
          selectedType={destinationType ?? 'BigQuery'}
          existingDestination={existingDestination}
          typeSelection={inlineEdit ? undefined : pipelinesTypeSelection}
          checkIsDirtyRef={checkIsDirtyRef}
          onClose={onClose}
          onCancel={confirmOnClose}
          databaseRegion={editMode ? undefined : databaseRegion}
          isPreparingRegion={isPreparingRegion}
          isDatabaseRegionBlocked={isDatabaseRegionBlocked}
          regionPreparationFailure={
            regionSourceError
              ? {
                  error: regionSourceError,
                  onRetry: retryRegionPreparation,
                }
              : undefined
          }
          onStartCreationValidation={lockCreationPlacement}
        />
      )}
    </>
  )

  return (
    <>
      {inlineEdit ? (
        <Card className="overflow-hidden">
          {editor}
          {!showDestinationForm && (
            <CardFooter>
              <Button type="button" onClick={confirmOnClose}>
                Cancel
              </Button>
            </CardFooter>
          )}
        </Card>
      ) : (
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

              {editor}
            </div>
          </SheetContent>
        </Sheet>
      )}
      <DiscardChangesConfirmationDialog {...modalProps} />
    </>
  )
}
