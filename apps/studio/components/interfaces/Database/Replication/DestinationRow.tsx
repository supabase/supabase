import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { ChevronRightIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { cn, TableCell, TableRow } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { DeleteDestination } from './DeleteDestination'
import { DestinationLogo } from './DestinationLogo'
import { DetailSubtext } from './DetailSubtext'
import {
  getPipelineDeleteErrorMessage,
  getPipelineLifecycleActions,
  isPipelineGoneError,
  type PipelineLifecycleState,
} from './Pipeline.utils'
import { PipelineStatePill } from './PipelineStatePill'
import { PipelineStatusName } from './Replication.constants'
import { canModifyDestination } from './Replication.utils'
import {
  getFormattedLagValue,
  getInitialSyncProgress,
} from './ReplicationPipelineStatus/ReplicationPipelineStatus.utils'
import { RowMenu } from './RowMenu'
import { UpdateVersionModal } from './UpdateVersionModal'
import { useDestinationInformation } from './useDestinationInformation'
import { AlertError } from '@/components/ui/AlertError'
import { RegionFlag } from '@/components/ui/RegionFlag'
import {
  forgetDeletedPipeline,
  useDeleteDestinationPipelineMutation,
} from '@/data/replication/delete-destination-pipeline-mutation'
import { useReplicationPipelineReplicationStatusQuery } from '@/data/replication/pipeline-replication-status-query'
import { useReplicationPipelineStatusQuery } from '@/data/replication/pipeline-status-query'
import { useReplicationPipelineVersionQuery } from '@/data/replication/pipeline-version-query'
import { useStopPipelineMutation } from '@/data/replication/stop-pipeline-mutation'
import type { StudioError } from '@/lib/errors/studio-errors'
import { createNavigationHandler } from '@/lib/navigation'
import {
  PipelineStatusRequestStatus,
  usePipelineRequestStatus,
} from '@/state/replication-pipeline-request-status'

interface DestinationRowProps {
  destinationId: number
  /** The cluster this destination belongs to. `undefined` means the default cluster. */
  clusterId: string | undefined
  pipelineRegion?: string
  pipelineRegionCode?: string | null
  /** The lifecycle state across clusters, when it differs from this cluster's own copy. */
  lifecycleState?: PipelineLifecycleState
}

export const DestinationRow = ({
  destinationId,
  clusterId,
  pipelineRegion,
  pipelineRegionCode,
  lifecycleState: lifecycleStateAcrossClusters,
}: DestinationRowProps) => {
  const navigate = useNavigate()
  const { ref: projectRef } = useParams()
  const [showDeleteDestinationForm, setShowDeleteDestinationForm] = useState(false)
  const [showUpdateVersionModal, setShowUpdateVersionModal] = useState(false)

  const { type, statusName, destination, pipeline, pipelineStatus, pipelineFetcher } =
    useDestinationInformation({
      id: destinationId,
      clusterId,
    })
  const {
    error: pipelineError,
    isPending: isPipelineLoading,
    isError: isPipelineError,
  } = pipelineFetcher
  const destinationName = destination?.name ?? pipeline?.destination_name ?? ''
  const lifecycleState = lifecycleStateAcrossClusters ?? pipeline?.lifecycle_state

  const {
    error: pipelineStatusError,
    isPending: isPipelineStatusLoading,
    isError: isPipelineStatusError,
    isSuccess: isPipelineStatusSuccess,
  } = useReplicationPipelineStatusQuery({
    projectRef,
    clusterId,
    pipelineId: pipeline?.id,
  })
  const queryClient = useQueryClient()
  const { getRequestStatus, runWithRequestStatus } = usePipelineRequestStatus({ clusterId })
  const requestStatus = pipeline?.id
    ? getRequestStatus(pipeline.id)
    : PipelineStatusRequestStatus.None

  const { mutateAsync: stopPipeline } = useStopPipelineMutation({ onError: () => {} })
  const { mutateAsync: deleteDestinationPipeline } = useDeleteDestinationPipelineMutation({
    onError: () => {},
  })

  // Fetch table-level replication status to surface errors in list view
  const {
    data: replicationStatusData,
    isPending: isReplicationStatusLoading,
    isError: isReplicationStatusError,
  } = useReplicationPipelineReplicationStatusQuery(
    { projectRef, clusterId, pipelineId: pipeline?.id },
    {}
  )
  const tableStatuses = replicationStatusData?.table_statuses ?? []
  const errorCount = tableStatuses.filter((t) => t.state?.name === 'error').length
  const applyLag = replicationStatusData?.apply_lag
  // Slot acknowledgment can trail local worker progress; missing lag is not a caught-up signal.
  const lagBytes = applyLag?.confirmed_flush_lsn_bytes
  const lag = getFormattedLagValue('bytes', lagBytes)
  // The lag figure only covers ongoing changes, so it reads as "Caught up" while an initial copy
  // is still running. Say what's actually happening instead.
  const { syncingCount } = getInitialSyncProgress(tableStatuses)
  const isInitialSyncRunning = syncingCount > 0
  // Hide old table errors while an optimistic lifecycle action is displayed.
  const isPipelineStopped = statusName === PipelineStatusName.STOPPED
  const isTransitioning = requestStatus !== PipelineStatusRequestStatus.None
  const hasTableErrors = errorCount > 0 && !isPipelineStopped && !isTransitioning
  const isMoving = lifecycleState === 'moving'
  const isLagLoading = !isMoving && (isPipelineStatusLoading || isReplicationStatusLoading)
  const isLagLive =
    (lifecycleState === undefined || lifecycleState === 'ready') &&
    statusName === PipelineStatusName.STARTED &&
    isPipelineStatusSuccess &&
    !isTransitioning &&
    !isReplicationStatusError

  // Check if a newer pipeline version is available (one-time check cached for session)
  const { data: versionData } = useReplicationPipelineVersionQuery({
    projectRef,
    clusterId,
    pipelineId: pipeline?.id,
  })
  const hasUpdate = Boolean(versionData?.new_version)

  const handleNavigation = pipeline
    ? createNavigationHandler(
        `/project/${projectRef}/database/pipelines/${pipeline.id}${clusterId ? `?cluster_id=${encodeURIComponent(clusterId)}` : ''}`,
        navigate
      )
    : undefined

  const onDeleteClick = async () => {
    if (!projectRef) {
      return console.error('Project ref is required')
    }
    if (!pipeline) {
      // The list no longer has it, for example because the platform finished deleting it while the
      // dialog was open.
      setShowDeleteDestinationForm(false)
      return toast.success(`Pipeline "${destinationName}" is already deleted`)
    }

    if (!getPipelineLifecycleActions(lifecycleState).canDelete) return
    const pipelineTarget = { projectRef, pipelineId: pipeline.id, clusterId }

    // The row shows "Deleting" from here until the pipeline leaves the list.
    setShowDeleteDestinationForm(false)
    try {
      await runWithRequestStatus(
        pipeline.id,
        PipelineStatusRequestStatus.DeleteRequested,
        async () => {
          // The Pipelines API deletes only a stopped pipeline.
          await stopPipeline({ ...pipelineTarget, waitUntilStopped: true })
          await deleteDestinationPipeline({ ...pipelineTarget, destinationId })
        }
      )
      toast.success(`Deleted pipeline "${destinationName}"`)
    } catch (error) {
      if (!isPipelineGoneError(error)) {
        return toast.error(getPipelineDeleteErrorMessage(error as StudioError))
      }
      await forgetDeletedPipeline(queryClient, projectRef, clusterId, pipeline.id)
      toast.success(`Deleted pipeline "${destinationName}"`)
    }
  }

  const renderLag = () => {
    if (isLagLoading) return <ShimmeringLoader className="h-5 w-20 py-0" />

    if (isLagLive && isInitialSyncRunning)
      return <span className="text-foreground-light whitespace-nowrap">Initial sync</span>

    if (isMoving || typeof lagBytes !== 'number' || !Number.isFinite(lagBytes))
      return (
        <>
          <span className="text-foreground-muted/50" aria-hidden>
            &mdash;
          </span>
          <span className="sr-only">Lag unavailable</span>
        </>
      )

    if (!isLagLive)
      return (
        <span className="flex flex-col gap-0.5 whitespace-nowrap">
          <span className="text-foreground-light">{lag.display}</span>
          <span className="text-xs text-foreground-lighter">Last reported</span>
        </span>
      )

    return (
      <span className="text-foreground-light whitespace-nowrap">
        {lagBytes === 0 ? 'Caught up' : lag.display}
      </span>
    )
  }

  return (
    <>
      {isPipelineError && (
        <TableRow>
          <TableCell colSpan={6}>
            <AlertError error={pipelineError} subject="Failed to retrieve pipeline information" />
          </TableCell>
        </TableRow>
      )}
      {(isPipelineLoading || pipeline) && (
        <TableRow
          className={cn('relative', pipeline && 'cursor-pointer focus-inset')}
          onClick={handleNavigation}
          onAuxClick={handleNavigation}
          onKeyDown={handleNavigation}
          tabIndex={pipeline ? 0 : undefined}
        >
          <TableCell className="!pr-1">
            {type ? <DestinationLogo type={type} hasErrors={hasTableErrors} /> : null}
          </TableCell>

          <TableCell className="max-w-[180px]">
            <div className="flex min-h-[37px] flex-col justify-center gap-y-0.5">
              {isPipelineLoading && !destinationName ? (
                <ShimmeringLoader className="h-5 py-0" />
              ) : (
                <>
                  <p className="text-sm font-medium text-foreground truncate">
                    {destinationName || type}
                  </p>
                  {pipeline && (
                    <DetailSubtext className="flex items-center gap-x-1.5">
                      <span>{type}</span>
                      {hasTableErrors && (
                        <>
                          <span aria-hidden>&middot;</span>
                          <span className="text-destructive">
                            {errorCount} table error{errorCount === 1 ? '' : <span>s</span>}
                          </span>
                        </>
                      )}
                    </DetailSubtext>
                  )}
                </>
              )}
            </div>
          </TableCell>

          <TableCell>
            {isPipelineLoading || !pipeline ? (
              <ShimmeringLoader className="h-5 w-20 py-0" />
            ) : (
              <PipelineStatePill
                pipelineStatus={pipelineStatus?.status}
                error={pipelineStatusError}
                isLoading={isPipelineStatusLoading}
                isError={isPipelineStatusError}
                isSuccess={isPipelineStatusSuccess}
                requestStatus={requestStatus}
                lifecycleState={lifecycleState}
                projectRef={projectRef}
                pipelineId={pipeline?.id}
              />
            )}
          </TableCell>

          <TableCell className="text-foreground-light whitespace-nowrap">
            <span className="inline-flex items-center gap-2">
              {pipelineRegion && pipelineRegionCode && (
                <RegionFlag className="w-4 shrink-0" region={pipelineRegionCode} />
              )}
              <span>{pipelineRegion ?? 'Unavailable'}</span>
            </span>
          </TableCell>

          <TableCell>
            <div aria-live="polite" aria-atomic="true">
              {isLagLoading && <span className="sr-only">Loading lag</span>}
              {renderLag()}
            </div>
          </TableCell>

          <TableCell>
            <div className="flex items-center justify-end gap-x-2">
              {pipeline ? (
                <>
                  <div
                    onClick={(event) => event.stopPropagation()}
                    onAuxClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    <RowMenu
                      destinationId={destinationId}
                      clusterId={clusterId}
                      destinationType={type}
                      pipeline={pipeline}
                      lifecycleState={lifecycleState}
                      pipelineStatus={pipelineStatus?.status}
                      error={pipelineStatusError}
                      isLoading={isPipelineStatusLoading}
                      isError={isPipelineStatusError}
                      onDeleteClick={() => setShowDeleteDestinationForm(true)}
                      hasUpdate={hasUpdate}
                      onUpdateClick={() => setShowUpdateVersionModal(true)}
                    />
                  </div>
                  <ChevronRightIcon
                    size={16}
                    strokeWidth={1.5}
                    className="text-foreground-lighter"
                    aria-hidden
                  />
                  <button tabIndex={-1} className="sr-only">
                    Go to pipeline details
                  </button>
                </>
              ) : (
                <ShimmeringLoader className="h-6 w-6 py-0" />
              )}
            </div>
          </TableCell>
        </TableRow>
      )}

      <DeleteDestination
        visible={showDeleteDestinationForm}
        setVisible={setShowDeleteDestinationForm}
        onDelete={onDeleteClick}
        name={destinationName}
        lifecycleState={lifecycleState}
      />

      <UpdateVersionModal
        clusterId={clusterId}
        visible={
          canModifyDestination(type) &&
          getPipelineLifecycleActions(lifecycleState).canChange &&
          showUpdateVersionModal
        }
        pipeline={pipeline}
        onClose={() => setShowUpdateVersionModal(false)}
      />
    </>
  )
}
