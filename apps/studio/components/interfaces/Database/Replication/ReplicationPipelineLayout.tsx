import { useQueryClient } from '@tanstack/react-query'
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  ArrowUpCircleIcon,
  CircleStopIcon,
  EditIcon,
  MoreVerticalIcon,
  PlayIcon,
  RotateCcwIcon,
  TrashIcon,
} from 'lucide-react'
import { PropsWithChildren, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'ui'
import { PageBreadcrumbs, PageBreadcrumbsActions } from 'ui-patterns/PageBreadcrumbs'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderAside,
  PageHeaderDescription,
  PageHeaderIcon,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'
import { GenericSkeletonLoader, ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { DeleteDestination } from './DeleteDestination'
import { DestinationLogo } from './DestinationLogo'
import { DestinationPanel } from './DestinationPanel/DestinationPanel'
import {
  getPipelineDeleteErrorMessage,
  getPipelineDisplayState,
  getPipelineLegacyLogsUrl,
  getPipelineLifecycleActions,
  getPipelineUnifiedLogsUrl,
  getRestartRequestStatus,
  getStatusName,
  isPipelineGoneError,
} from './Pipeline.utils'
import { useUrlReplicationClusterId } from './PipelineClusterScope'
import { PipelineStatePill } from './PipelineStatePill'
import { PipelineStatusName } from './Replication.constants'
import { canModifyDestination, getReplicationDestinationType } from './Replication.utils'
import { UnknownDestinationNotice } from './UnknownDestinationNotice'
import { UpdateVersionModal } from './UpdateVersionModal'
import { usePipelineLifecycleState } from './usePipelineLifecycleState'
import { useReplicationClusters } from './useReplicationClusters'
import { useUnifiedLogsPreview } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { AlertError } from '@/components/ui/AlertError'
import { DocsButton } from '@/components/ui/DocsButton'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { RegionFlag } from '@/components/ui/RegionFlag'
import {
  forgetDeletedPipeline,
  useDeleteDestinationPipelineMutation,
} from '@/data/replication/delete-destination-pipeline-mutation'
import { useReplicationDestinationByIdQuery } from '@/data/replication/destination-by-id-query'
import { useReplicationPipelineByIdQuery } from '@/data/replication/pipeline-by-id-query'
import { useReplicationPipelineStatusQuery } from '@/data/replication/pipeline-status-query'
import { useReplicationPipelineVersionQuery } from '@/data/replication/pipeline-version-query'
import { useRestartPipelineMutation } from '@/data/replication/restart-pipeline-mutation'
import { useStartPipelineMutation } from '@/data/replication/start-pipeline-mutation'
import { useStopPipelineMutation } from '@/data/replication/stop-pipeline-mutation'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { DOCS_URL } from '@/lib/constants'
import type { StudioError } from '@/lib/errors/studio-errors'
import {
  PipelineStatusRequestStatus,
  usePipelineRequestStatus,
} from '@/state/replication-pipeline-request-status'

type LifecycleAction = 'start' | 'stop' | 'restart'

const LIFECYCLE_BY_STATUS: Partial<
  Record<PipelineStatusName, { label: string; action: LifecycleAction; icon: ReactNode }>
> = {
  [PipelineStatusName.STOPPED]: { label: 'Start', action: 'start', icon: <PlayIcon /> },
  [PipelineStatusName.STARTED]: { label: 'Stop', action: 'stop', icon: <CircleStopIcon /> },
  [PipelineStatusName.FAILED]: { label: 'Restart', action: 'restart', icon: <RotateCcwIcon /> },
}

const pipelineDetailRoute = getRouteApi('/project/$ref/database/pipelines/$pipelineId')
const { useSetQueryState } = createQueryHooks(pipelineDetailRoute.id)

export const ReplicationPipelineLayout = ({ children }: PropsWithChildren) => {
  const navigate = useNavigate()
  const { ref: projectRef, pipelineId } = pipelineDetailRoute.useParams()
  const setEditDestination = useSetQueryState('edit', { history: 'push' })
  const clusterId = useUrlReplicationClusterId()
  const { clusters } = useReplicationClusters()
  const region = clusters.find(
    (cluster) => (cluster.isDefault ? undefined : cluster.clusterId) === clusterId
  )
  const { isEnabled: isUnifiedLogsEnabled } = useUnifiedLogsPreview()

  const queryClient = useQueryClient()
  const [showUpdateVersionModal, setShowUpdateVersionModal] = useState(false)
  const [showDeleteDestination, setShowDeleteDestination] = useState(false)

  const { getRequestStatus, isRequestPending, runWithRequestStatus } = usePipelineRequestStatus({
    clusterId,
  })
  const requestStatus = getRequestStatus(pipelineId)
  const isPipelineRequestPending = isRequestPending(pipelineId)

  const {
    data: pipeline,
    error: pipelineError,
    isPending: isPipelineLoading,
  } = useReplicationPipelineByIdQuery(
    { projectRef, clusterId, pipelineId },
    { enabled: !!pipelineId }
  )
  const {
    data: pipelineStatusData,
    error: pipelineStatusError,
    isLoading: isPipelineStatusLoading,
    isError: isPipelineStatusError,
    isSuccess: isPipelineStatusSuccess,
  } = useReplicationPipelineStatusQuery(
    { projectRef, clusterId, pipelineId },
    { enabled: !!pipelineId }
  )
  const { data: versionData } = useReplicationPipelineVersionQuery({
    projectRef,
    clusterId,
    pipelineId: pipeline?.id,
  })
  const {
    data: destination,
    error: destinationError,
    isPending: isDestinationLoading,
  } = useReplicationDestinationByIdQuery({
    projectRef,
    clusterId,
    destinationId: pipeline?.destination_id,
  })

  const { mutateAsync: startPipeline, isPending: isStartingPipeline } = useStartPipelineMutation({
    onError: () => {},
  })
  const { mutateAsync: stopPipeline, isPending: isStoppingPipeline } = useStopPipelineMutation({
    onError: () => {},
  })
  const { mutateAsync: restartPipeline, isPending: isRestartingPipeline } =
    useRestartPipelineMutation()
  const { mutateAsync: deleteDestinationPipeline } = useDeleteDestinationPipelineMutation({
    onError: () => {},
  })

  const statusName = getStatusName(pipelineStatusData?.status)
  const lifecycleState = usePipelineLifecycleState(projectRef, pipeline, clusterId)
  const displayState = getPipelineDisplayState(requestStatus, statusName, lifecycleState)
  const destinationType = getReplicationDestinationType(destination?.config)
  const isUnknownDestination = destinationType === 'Unknown'
  const canModify = canModifyDestination(destinationType)
  const lifecycleActions = getPipelineLifecycleActions(lifecycleState)
  const canChange = canModify && lifecycleActions.canChange
  const isPipelineIdentityLoading =
    isPipelineLoading || (pipeline !== undefined && isDestinationLoading)
  const hasUpdate = canChange && Boolean(versionData?.new_version)
  const isTransitioning = requestStatus !== PipelineStatusRequestStatus.None
  const isRunningOrFailed =
    statusName === PipelineStatusName.STARTED || statusName === PipelineStatusName.FAILED

  // What the primary button offers for each state it can act on. Anything not listed here (a
  // pipeline mid-transition, or one in an unknown state) has no action, so the button falls back
  // to the display state's own label and renders no icon.
  const lifecycle =
    isUnknownDestination && isRunningOrFailed
      ? LIFECYCLE_BY_STATUS[PipelineStatusName.STARTED]
      : LIFECYCLE_BY_STATUS[statusName as PipelineStatusName]
  const isActionable = lifecycle !== undefined
  const primaryAction: LifecycleAction | undefined = lifecycle?.action
  const canShowLifecycleAction =
    lifecycleActions.canChange && (canModify || primaryAction === 'stop')
  const lifecycleLabel = isTransitioning
    ? displayState.label
    : (lifecycle?.label ?? displayState.label)
  // No icon while Starting/Stopping/Restarting: those states have no entry above, and the
  // button's loading state carries the transition anyway.
  const lifecycleIcon = lifecycle?.icon

  // The overflow menu carries the lifecycle actions the primary button isn't already offering,
  // so the detail page has the same reach as the row menu on the list without repeating itself.
  const canUseMenuActions =
    lifecycleActions.canChange &&
    isRunningOrFailed &&
    !isTransitioning &&
    !isPipelineStatusError &&
    !!pipeline
  const canRestart =
    canModify && canUseMenuActions && !isPipelineRequestPending && primaryAction !== 'restart'
  const canStop = canUseMenuActions && !isPipelineRequestPending && primaryAction !== 'stop'

  const onLifecycleAction = async (action?: LifecycleAction) => {
    const resolvedAction = action ?? primaryAction
    if (!projectRef || !pipeline || resolvedAction === undefined) return
    if (!lifecycleActions.canChange || (!canModify && resolvedAction !== 'stop')) return

    try {
      if (resolvedAction === 'start') {
        await runWithRequestStatus(pipeline.id, PipelineStatusRequestStatus.StartRequested, () =>
          startPipeline({ projectRef, pipelineId: pipeline.id, clusterId })
        )
      } else if (resolvedAction === 'stop') {
        await runWithRequestStatus(pipeline.id, PipelineStatusRequestStatus.StopRequested, () =>
          stopPipeline({ projectRef, pipelineId: pipeline.id, clusterId })
        )
      } else {
        await runWithRequestStatus(pipeline.id, getRestartRequestStatus(statusName), () =>
          restartPipeline({ projectRef, pipelineId: pipeline.id, clusterId })
        )
      }
    } catch (error) {
      toast.error(`Failed to ${resolvedAction} pipeline: ${(error as StudioError).message}`)
    }
  }

  const onDeleteDestination = async () => {
    if (!projectRef || !pipeline || !lifecycleActions.canDelete) return

    const pipelineTarget = { projectRef, pipelineId: pipeline.id, clusterId }

    // The header shows "Deleting" from here until the pipeline is gone.
    setShowDeleteDestination(false)
    try {
      await runWithRequestStatus(
        pipeline.id,
        PipelineStatusRequestStatus.DeleteRequested,
        async () => {
          // The Pipelines API deletes only a stopped pipeline.
          await stopPipeline({ ...pipelineTarget, waitUntilStopped: true })
          await deleteDestinationPipeline({
            ...pipelineTarget,
            destinationId: pipeline.destination_id,
          })
        }
      )
    } catch (error) {
      if (!isPipelineGoneError(error)) {
        return toast.error(getPipelineDeleteErrorMessage(error as StudioError))
      }
      await forgetDeletedPipeline(queryClient, projectRef, clusterId, pipeline.id)
    }
    toast.success(`Deleted pipeline "${pipeline.destination_name}"`)
    void navigate({ to: '/project/$ref/database/pipelines', params: { ref: projectRef } })
  }

  const logsUrl = isUnifiedLogsEnabled
    ? getPipelineUnifiedLogsUrl({ projectRef, pipelineId })
    : getPipelineLegacyLogsUrl({ projectRef, pipelineId })

  return (
    <div className="flex min-h-full w-full flex-col items-stretch">
      <div className="bg-surface-75">
        <PageBreadcrumbs
          slotClassName="sticky top-0 z-20 bg-sidebar"
          actions={
            <PageBreadcrumbsActions>
              <DocsButton href={`${DOCS_URL}/guides/database/replication/pipelines`} />
              <Button asChild variant="default">
                <DynamicLink href={logsUrl}>View logs</DynamicLink>
              </Button>
            </PageBreadcrumbsActions>
          }
        >
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/project/$ref/database/pipelines" params={{ ref: projectRef }}>
                  Pipelines
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                {isPipelineLoading ? (
                  <span className="inline-flex items-center">
                    <span className="sr-only">Loading pipeline</span>
                    <ShimmeringLoader className="h-5 w-24 py-0" />
                  </span>
                ) : (
                  (pipeline?.destination_name ?? 'Pipeline')
                )}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </PageBreadcrumbs>

        <PageHeader size="full" className="border-b py-4 [&>div]:px-4 [&>div]:xl:px-4">
          <PageHeaderMeta>
            <PageHeaderIcon>
              {isPipelineIdentityLoading ? (
                <ShimmeringLoader className="h-14 w-14 rounded-lg py-0" />
              ) : destinationType !== undefined ? (
                <DestinationLogo type={destinationType} size="large" />
              ) : (
                <span className="block h-14 w-14 rounded-lg border bg-surface-100" />
              )}
            </PageHeaderIcon>
            <PageHeaderSummary>
              <PageHeaderTitle>
                {isPipelineLoading ? (
                  <span className="flex h-8 items-center">
                    <span className="sr-only">Loading pipeline</span>
                    <ShimmeringLoader className="h-6 w-40 py-0" />
                  </span>
                ) : (
                  (pipeline?.destination_name ?? 'Pipeline')
                )}
              </PageHeaderTitle>
              <PageHeaderDescription className="flex flex-row flex-wrap items-center gap-x-1.5 gap-y-1 text-sm!">
                <PipelineStatePill
                  pipelineStatus={pipelineStatusData?.status}
                  error={pipelineStatusError}
                  isLoading={isPipelineLoading || isPipelineStatusLoading}
                  isError={isPipelineStatusError}
                  isSuccess={isPipelineStatusSuccess}
                  requestStatus={requestStatus}
                  lifecycleState={lifecycleState}
                  projectRef={projectRef}
                  pipelineId={pipelineId}
                />
                <span aria-hidden className="text-foreground-lighter">
                  &middot;
                </span>
                <span className="flex items-center gap-x-1.5 text-foreground-light">
                  <span>Primary database</span>
                  <ArrowRightIcon size={14} strokeWidth={1.5} className="text-foreground-lighter" />
                  {isPipelineIdentityLoading ? (
                    <span className="inline-flex items-center">
                      <span className="sr-only">Loading destination</span>
                      <ShimmeringLoader className="h-5 w-20 py-0" />
                    </span>
                  ) : (
                    <span>{destinationType ?? pipeline?.destination_name ?? 'Unknown'}</span>
                  )}
                </span>
                {region?.regionName && (
                  <>
                    <span aria-hidden className="text-foreground-lighter">
                      &middot;
                    </span>
                    <span className="inline-flex items-center gap-1 text-foreground-light">
                      {region.regionCode && (
                        <RegionFlag className="w-4 shrink-0" region={region.regionCode} />
                      )}
                      <span>
                        {region.regionName}
                        {region.regionCode && (
                          <span className="text-foreground-lighter"> ({region.regionCode})</span>
                        )}
                      </span>
                    </span>
                  </>
                )}
              </PageHeaderDescription>
            </PageHeaderSummary>

            <PageHeaderAside>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {hasUpdate && (
                  <Button
                    variant="primary"
                    icon={<ArrowUpCircleIcon />}
                    onClick={() => setShowUpdateVersionModal(true)}
                    disabled={isPipelineRequestPending || isTransitioning}
                  >
                    Update available
                  </Button>
                )}
                {canShowLifecycleAction && (
                  <Button
                    variant={
                      !hasUpdate && statusName === PipelineStatusName.STOPPED
                        ? 'primary'
                        : 'default'
                    }
                    icon={lifecycleIcon}
                    onClick={() => onLifecycleAction()}
                    loading={
                      displayState.type === 'loading' ||
                      isTransitioning ||
                      isStartingPipeline ||
                      isStoppingPipeline ||
                      isRestartingPipeline
                    }
                    disabled={
                      Boolean(pipelineError) ||
                      isPipelineStatusError ||
                      !pipeline ||
                      isTransitioning ||
                      isPipelineRequestPending ||
                      !isActionable
                    }
                  >
                    {lifecycleLabel}
                  </Button>
                )}
                {!lifecycleActions.canChange && lifecycleActions.canDelete && (
                  <Button
                    variant="default"
                    icon={<TrashIcon />}
                    onClick={() => setShowDeleteDestination(true)}
                    loading={isTransitioning}
                    disabled={!pipeline || isPipelineRequestPending}
                  >
                    {isTransitioning ? displayState.label : 'Delete pipeline'}
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="default"
                      className="w-6.5 hit-area-1"
                      aria-label="Pipeline options"
                      icon={<MoreVerticalIcon />}
                      disabled={isPipelineRequestPending || isTransitioning}
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="bottom" align="end" className="w-52">
                    {canRestart && (
                      <DropdownMenuItem
                        className="gap-x-2 items-start"
                        onClick={() => onLifecycleAction('restart')}
                        aria-label="Restart pipeline"
                        aria-description="Resume saved progress. Unfinished initial syncs start over."
                      >
                        <RotateCcwIcon size={14} className="mt-0.5 shrink-0" />
                        <div>
                          <span>Restart pipeline</span>
                          <p className="text-xs text-foreground-lighter">
                            Resume saved progress. Unfinished initial syncs start over.
                          </p>
                        </div>
                      </DropdownMenuItem>
                    )}
                    {canStop && (
                      <DropdownMenuItem
                        className="gap-x-2"
                        onClick={() => onLifecycleAction('stop')}
                      >
                        <CircleStopIcon size={14} />
                        <span>Stop pipeline</span>
                      </DropdownMenuItem>
                    )}
                    {(canRestart || canStop) && <DropdownMenuSeparator />}
                    {canChange && (
                      <DropdownMenuItem
                        className="gap-x-2"
                        disabled={pipeline === undefined}
                        onClick={() => {
                          if (pipeline !== undefined) {
                            void setEditDestination(pipeline.destination_id)
                          }
                        }}
                      >
                        <EditIcon size={14} />
                        <span>Edit pipeline</span>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      className="gap-x-2"
                      disabled={pipeline === undefined || !lifecycleActions.canDelete}
                      onClick={() => setShowDeleteDestination(true)}
                    >
                      <TrashIcon size={14} />
                      <span>Delete pipeline</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </PageHeaderAside>
          </PageHeaderMeta>
        </PageHeader>
      </div>

      {isPipelineIdentityLoading && !pipelineError && (
        <PageContainer size="large">
          <GenericSkeletonLoader />
        </PageContainer>
      )}

      {isUnknownDestination && (
        <PageContainer size="large">
          <UnknownDestinationNotice />
        </PageContainer>
      )}

      {destinationError && (
        <PageContainer size="large">
          <AlertError
            error={destinationError}
            subject="Failed to retrieve destination information"
            projectRef={projectRef}
          />
        </PageContainer>
      )}

      {!isUnknownDestination && (canModify || pipelineError) && children}

      <DestinationPanel clusterId={clusterId} />

      <DeleteDestination
        visible={showDeleteDestination}
        setVisible={setShowDeleteDestination}
        onDelete={onDeleteDestination}
        name={pipeline?.destination_name ?? ''}
        lifecycleState={lifecycleState}
      />

      <UpdateVersionModal
        visible={canChange && showUpdateVersionModal}
        clusterId={clusterId}
        pipeline={pipeline}
        onClose={() => setShowUpdateVersionModal(false)}
      />
    </div>
  )
}
