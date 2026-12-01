import { PipelineStatusName } from './Replication.constants'
import { serializeUnifiedLogsSearchParams } from '@/components/interfaces/UnifiedLogs/UnifiedLogs.utils'
import { ReplicationPipelineStatusData } from '@/data/replication/pipeline-status-query'
import type { Pipeline } from '@/data/replication/pipelines-query'
import { PipelineStatusRequestStatus } from '@/state/replication-pipeline-request-status'

export const getPipelineUnifiedLogsUrl = ({
  projectRef = '_',
  pipelineId,
}: {
  projectRef?: string
  pipelineId?: string
}) =>
  serializeUnifiedLogsSearchParams(`/project/${projectRef}/logs`, {
    filter: ['log_type:eq:pipelines', ...(pipelineId ? [`pipeline_id:eq:${pipelineId}`] : [])],
  })

export const getPipelineLegacyLogsUrl = ({
  projectRef = '_',
  pipelineId,
}: {
  projectRef?: string
  pipelineId?: string
}) => {
  const path = `/project/${projectRef}/logs/pipelines-logs`
  if (!pipelineId) return path
  return `${path}?${new URLSearchParams({ f: JSON.stringify({ pipeline_id: pipelineId }) })}`
}

export const getStatusName = (
  status: ReplicationPipelineStatusData['status'] | undefined
): PipelineStatusName | undefined => {
  if (!status || typeof status !== 'object' || !('name' in status)) return undefined
  return normalizePipelineStatusName(status.name)
}

export const normalizePipelineStatusName = (statusName?: string): PipelineStatusName | undefined =>
  typeof statusName === 'string' &&
  (Object.values(PipelineStatusName) as string[]).includes(statusName)
    ? (statusName as PipelineStatusName)
    : undefined

export type PipelineDisplayStateKey =
  | 'starting'
  | 'stopping'
  | 'failed'
  | 'stopped'
  | 'running'
  | 'unknown'
  | 'deleting'
  | 'creating'
  | 'deletionInProgress'
  | 'moving'
  | 'moved'
  | 'untracked'

export type PipelineDisplayType = 'failure' | 'loading' | 'success' | 'idle' | 'attention'

/**
 * What the platform is doing to a pipeline's copy in its cluster: `ready` unless a create, delete or
 * move didn't finish. It decides which actions a pipeline accepts, whatever its runtime status.
 */
export type PipelineLifecycleState = Pipeline['lifecycle_state']

export interface PipelineDisplayState {
  key: PipelineDisplayStateKey
  label: string
  title: string
  message: string
  badge: string
  type: PipelineDisplayType
}

const PIPELINE_DISPLAY_STATES: Record<PipelineDisplayStateKey, PipelineDisplayState> = {
  starting: {
    key: 'starting',
    label: 'Starting',
    title: 'Starting pipeline',
    message: 'Starting the pipeline. Replication will resume once running.',
    badge: 'Starting',
    type: 'loading',
  },
  stopping: {
    key: 'stopping',
    label: 'Stopping',
    title: 'Stopping pipeline',
    message: 'Stopping replication. Data transfer will stop after in-flight work finishes.',
    badge: 'Stopping',
    type: 'loading',
  },
  failed: {
    key: 'failed',
    label: 'Failed',
    title: 'Pipeline failed',
    message: 'Replication has encountered an error',
    badge: 'Failed',
    type: 'failure',
  },
  stopped: {
    key: 'stopped',
    label: 'Stopped',
    title: 'Pipeline stopped',
    message: 'Replication is stopped. Start the pipeline to resume data synchronization.',
    badge: 'Stopped',
    type: 'idle',
  },
  running: {
    key: 'running',
    label: 'Running',
    title: 'Pipeline running',
    message: 'Replication is active and processing changes',
    badge: 'Running',
    type: 'success',
  },
  unknown: {
    key: 'unknown',
    label: 'Unknown',
    title: 'Pipeline status unknown',
    message: 'Unable to determine pipeline status',
    badge: 'Unknown',
    type: 'idle',
  },
  deleting: {
    key: 'deleting',
    label: 'Deleting',
    title: 'Deleting pipeline',
    message: 'Stopping and deleting the pipeline. It disappears from the list once it is gone.',
    badge: 'Deleting',
    type: 'loading',
  },
  creating: {
    key: 'creating',
    label: 'Creating',
    title: 'Creating pipeline',
    message:
      "This pipeline is still being set up, so it can't be started or changed yet. If it stays like this, delete it and create it again.",
    badge: 'Creating',
    type: 'loading',
  },
  deletionInProgress: {
    key: 'deletionInProgress',
    label: 'Deleting',
    title: 'Deleting pipeline',
    message:
      "This pipeline is being deleted, so it can't be started or changed. If it stays like this, delete it again.",
    badge: 'Deleting',
    type: 'loading',
  },
  moving: {
    key: 'moving',
    label: 'Moving',
    title: 'Moving pipeline',
    message:
      'This pipeline is moving to another region. Changes are paused until the move finishes.',
    badge: 'Moving',
    type: 'loading',
  },
  moved: {
    key: 'moved',
    label: 'Moved',
    title: 'Pipeline moved',
    message:
      'This pipeline moved to another region. This copy is left over from the move and is removed separately.',
    badge: 'Moved',
    type: 'idle',
  },
  untracked: {
    key: 'untracked',
    label: 'Unknown',
    title: 'Pipeline state unknown',
    message:
      "We can't tell what state this pipeline is in, so it can't be changed. Contact support if this doesn't clear up.",
    badge: 'Unknown',
    type: 'attention',
  },
}

const RUNNING_STATUS_NAMES: (PipelineStatusName | undefined)[] = [
  PipelineStatusName.STARTING,
  PipelineStatusName.STARTED,
  PipelineStatusName.STOPPING,
  PipelineStatusName.FAILED,
]

const STILL_RUNNING = " It's still running, and deleting it stops it first."

/**
 * The status shown for a pipeline the platform is creating, deleting or moving. It wins over the
 * runtime status, which only adds detail: a pipeline still running is stopped by its deletion. The
 * platform may finish these on its own, or the user can delete the pipeline.
 */
const getLifecycleDisplayState = (
  lifecycleState: Exclude<PipelineLifecycleState, 'ready'>,
  statusName?: PipelineStatusName
): PipelineDisplayState => {
  const isRunning = RUNNING_STATUS_NAMES.includes(statusName)
  switch (lifecycleState) {
    case 'creating':
    case 'deleting': {
      const display =
        PIPELINE_DISPLAY_STATES[lifecycleState === 'creating' ? 'creating' : 'deletionInProgress']
      return isRunning ? { ...display, message: display.message + STILL_RUNNING } : display
    }
    case 'moving':
      return PIPELINE_DISPLAY_STATES.moving
    case 'moved':
      return PIPELINE_DISPLAY_STATES.moved
    case 'unknown':
    default:
      return PIPELINE_DISPLAY_STATES.untracked
  }
}

/**
 * The one status shown for a pipeline, merging what the platform is doing to it with whether its
 * replicator runs. In order: a deletion the user just asked for, then a create, delete or move the
 * platform is carrying out, then a start or stop the user just asked for, then the runtime status.
 */
export const getPipelineDisplayState = (
  requestStatus?: PipelineStatusRequestStatus,
  statusName?: PipelineStatusName,
  lifecycleState?: PipelineLifecycleState
): PipelineDisplayState => {
  if (requestStatus === PipelineStatusRequestStatus.DeleteRequested) {
    return PIPELINE_DISPLAY_STATES.deleting
  }
  if (lifecycleState !== undefined && lifecycleState !== 'ready') {
    return getLifecycleDisplayState(lifecycleState, statusName)
  }
  if (requestStatus === PipelineStatusRequestStatus.StartRequested) {
    return PIPELINE_DISPLAY_STATES.starting
  }
  if (requestStatus === PipelineStatusRequestStatus.StopRequested) {
    return PIPELINE_DISPLAY_STATES.stopping
  }

  switch (statusName) {
    case PipelineStatusName.STARTING:
      return PIPELINE_DISPLAY_STATES.starting
    case PipelineStatusName.FAILED:
      return PIPELINE_DISPLAY_STATES.failed
    case PipelineStatusName.STOPPED:
      return PIPELINE_DISPLAY_STATES.stopped
    case PipelineStatusName.STARTED:
      return PIPELINE_DISPLAY_STATES.running
    case PipelineStatusName.STOPPING:
      return PIPELINE_DISPLAY_STATES.stopping
    case PipelineStatusName.UNKNOWN:
    default:
      return PIPELINE_DISPLAY_STATES.unknown
  }
}

/** Resetting tables or applying settings must not imply starting an inactive pipeline. */
export const getRestartRequestStatus = (statusName?: PipelineStatusName) => {
  if (statusName === PipelineStatusName.STARTED || statusName === PipelineStatusName.FAILED) {
    return PipelineStatusRequestStatus.StopRequested
  }
  return PipelineStatusRequestStatus.None
}

/**
 * What a user can do with a pipeline in its lifecycle state, matching what the Management API
 * accepts. Only a ready pipeline can be started, stopped, edited or updated. A pipeline being created
 * or deleted can only be deleted, which stops it first. A pipeline being moved, a copy left by a
 * move and an untracked pipeline accept nothing.
 */
export const getPipelineLifecycleActions = (lifecycleState?: PipelineLifecycleState) => ({
  canChange: lifecycleState === undefined || lifecycleState === 'ready',
  canDelete:
    lifecycleState === undefined ||
    lifecycleState === 'ready' ||
    lifecycleState === 'creating' ||
    lifecycleState === 'deleting',
})

/** The lifecycle states the platform can leave on its own, so their pipelines are polled. */
export const isPipelineLifecycleChanging = (lifecycleState?: PipelineLifecycleState) =>
  lifecycleState === 'creating' || lifecycleState === 'deleting' || lifecycleState === 'moving'

/**
 * Whether a failed deletion means the pipeline is already gone, for example because the platform
 * finished deleting it first.
 */
export const isPipelineGoneError = (error: unknown) =>
  typeof error === 'object' && error !== null && 'code' in error && error.code === 404

/** What to tell the user when deleting a pipeline failed. */
export const getPipelineDeleteErrorMessage = (error: { code?: number; message: string }) =>
  error.code === 423
    ? 'Another operation is running on this pipeline, such as a deletion already in progress. Try again in a few minutes.'
    : `Failed to delete pipeline: ${error.message}`

type ListedPipeline = { id: string; lifecycle_state: PipelineLifecycleState }

/**
 * How pipelines that several clusters list are shown, given every cluster's list. Each cluster only
 * reports its own copy, so a pipeline is listed twice while it moves: its source copy, still
 * `ready`, and the `moving` copy being prepared in the target cluster. The source stands for the
 * pipeline and shows as moving; the target stays hidden until the swap, when the source becomes a
 * `moved` copy that is never listed.
 */
export const resolvePipelineCopies = (pipelines: readonly ListedPipeline[]) => {
  const copies = new Map<string, number>()
  const moving = new Set<string>()
  for (const { id, lifecycle_state } of pipelines) {
    copies.set(id, (copies.get(id) ?? 0) + 1)
    if (lifecycle_state === 'moving') moving.add(id)
  }
  return {
    isMoveTarget: ({ id, lifecycle_state }: ListedPipeline) =>
      lifecycle_state === 'moving' && (copies.get(id) ?? 0) > 1,
    lifecycleStateOf: ({ id, lifecycle_state }: ListedPipeline): PipelineLifecycleState =>
      moving.has(id) ? 'moving' : lifecycle_state,
  }
}
