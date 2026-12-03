import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { ChevronRightIcon, MinusIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { cn, TableCell, TableRow, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { DeleteDestination } from './DeleteDestination'
import { DestinationLogo } from './DestinationLogo'
import { DetailSubtext } from './DetailSubtext'
import { PipelineStatePill } from './PipelineStatePill'
import { PipelineStatusName } from './Replication.constants'
import { canModifyDestination } from './ReplicationDiagram/Nodes.utils'
import { getOverviewDestination } from './ReplicationDiagram/Overview.utils'
import {
  getFormattedLagValue,
  getInitialSyncProgress,
} from './ReplicationPipelineStatus/ReplicationPipelineStatus.utils'
import { RowMenu } from './RowMenu'
import { UpdateVersionModal } from './UpdateVersionModal'
import { useDestinationInformation } from './useDestinationInformation'
import { AlertError } from '@/components/ui/AlertError'
import { RegionFlag } from '@/components/ui/RegionFlag'
import { useDeleteDestinationPipelineMutation } from '@/data/replication/delete-destination-pipeline-mutation'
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
  pipelineRegionCode?: string
}

export const DestinationRow = ({
  destinationId,
  clusterId,
  pipelineRegion,
  pipelineRegionCode,
}: DestinationRowProps) => {
  const navigate = useNavigate()
  const { ref: projectRef } = useParams()
  const [showDeleteDestinationForm, setShowDeleteDestinationForm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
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
  const destinationIdentity = getOverviewDestination({
    destination,
    destinationId,
    clusterId,
  })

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
  const { getRequestStatus } = usePipelineRequestStatus({ clusterId })
  const requestStatus = pipeline?.id
    ? getRequestStatus(pipeline.id)
    : PipelineStatusRequestStatus.None

  const { mutateAsync: stopPipeline } = useStopPipelineMutation({
    onError: () => {},
  })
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
  const isCaughtUp = lagBytes === 0
  // Hide old table errors while an optimistic lifecycle action is displayed.
  const isPipelineStopped = statusName === PipelineStatusName.STOPPED
  const isTransitioning = requestStatus !== PipelineStatusRequestStatus.None
  const hasTableErrors = errorCount > 0 && !isPipelineStopped && !isTransitioning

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
      return toast.error('No pipeline found')
    }

    const pipelineTarget = { projectRef, pipelineId: pipeline.id, clusterId }

    try {
      setIsDeleting(true)
      await stopPipeline({ ...pipelineTarget, waitUntilStopped: true })
      await deleteDestinationPipeline({
        ...pipelineTarget,
        destinationId,
      })
      // Close dialog after successful deletion
      setShowDeleteDestinationForm(false)
      toast.success(`Deleted pipeline "${destinationName}"`)
    } catch (error) {
      toast.error(`Failed to delete pipeline: ${(error as StudioError).message}`)
    } finally {
      setIsDeleting(false)
    }
  }

  // Five distinct states, so early returns rather than a ternary chain.
  const renderLag = () => {
    if (isReplicationStatusLoading) return <ShimmeringLoader />
    if (
      (statusName !== PipelineStatusName.STARTED || isReplicationStatusError) &&
      lagBytes !== undefined
    )
      return (
        <span className="flex flex-col gap-0.5">
          <span className="text-foreground-light">{lag.display}</span>
          <span className="text-xs text-foreground-lighter">Last reported</span>
        </span>
      )
    if (isInitialSyncRunning)
      return <span className="text-foreground-light whitespace-nowrap">Initial sync</span>
    if (isReplicationStatusError || !applyLag)
      return (
        <>
          <MinusIcon size={18} className="text-foreground-light" aria-hidden />
          <span className="sr-only">Lag unavailable</span>
        </>
      )
    if (isCaughtUp)
      return <span className="text-foreground-light whitespace-nowrap">Caught up</span>
    return <span className="text-foreground-light whitespace-nowrap">{lag.display}</span>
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
            {type && (
              <span role="img" aria-label={type} className="inline-flex">
                <DestinationLogo type={type} hasErrors={hasTableErrors} />
              </span>
            )}
          </TableCell>

          <TableCell className="max-w-xs">
            {isPipelineLoading && !destinationName ? (
              <ShimmeringLoader />
            ) : (
              <div className="flex flex-col gap-y-0.5">
                <p className="text-sm font-medium text-foreground truncate">
                  {destinationName || type}
                </p>
                {pipeline && (
                  <DetailSubtext className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span
                      className="block max-w-full truncate"
                      title={
                        type === 'BigQuery' || type === 'ClickHouse'
                          ? destinationIdentity.label
                          : undefined
                      }
                    >
                      {type === 'BigQuery' || type === 'ClickHouse'
                        ? destinationIdentity.label
                        : type}
                    </span>
                    {hasTableErrors && (
                      <>
                        <span aria-hidden>&middot;</span>
                        <span className="text-destructive">
                          {errorCount} table error
                          {errorCount === 1 ? '' : <span>s</span>}
                        </span>
                      </>
                    )}
                  </DetailSubtext>
                )}
              </div>
            )}
          </TableCell>

          <TableCell>
            {isPipelineLoading || !pipeline ? (
              <ShimmeringLoader />
            ) : (
              <PipelineStatePill
                shouldPulseRunning
                pipelineStatus={pipelineStatus?.status}
                error={pipelineStatusError}
                isLoading={isPipelineStatusLoading}
                isError={isPipelineStatusError}
                isSuccess={isPipelineStatusSuccess}
                requestStatus={requestStatus}
                projectRef={projectRef}
                pipelineId={pipeline?.id}
              />
            )}
          </TableCell>

          <TableCell className="text-foreground-light whitespace-nowrap">
            <div className="flex items-center gap-x-2">
              {pipelineRegionCode && (
                <RegionFlag className="w-4 shrink-0" region={pipelineRegionCode} />
              )}
              <div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={pipelineRegionCode ? 0 : undefined} className="block">
                      {pipelineRegion ?? 'Region unavailable'}
                    </span>
                  </TooltipTrigger>
                  {pipelineRegionCode && <TooltipContent>{pipelineRegionCode}</TooltipContent>}
                </Tooltip>
              </div>
            </div>
          </TableCell>

          <TableCell>
            <div aria-live="polite" aria-atomic="true">
              {isReplicationStatusLoading && <span className="sr-only">Loading lag</span>}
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
        isLoading={isDeleting}
        name={destinationName}
      />

      <UpdateVersionModal
        clusterId={clusterId}
        visible={canModifyDestination(type) && showUpdateVersionModal}
        pipeline={pipeline}
        onClose={() => setShowUpdateVersionModal(false)}
      />
    </>
  )
}
