import { cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { getPipelineDisplayState, getStatusName } from './Pipeline.utils'
import type { PipelineDisplayType, PipelineLifecycleState } from './Pipeline.utils'
import { PipelineStatusName } from './Replication.constants'
import { StateDot, type StateDotVariant } from '@/components/ui/StateDot'
import { TOOLTIP_UNDERLINE_CLASS_NAME } from '@/components/ui/tooltip-styles'
import { ReplicationPipelineStatusData } from '@/data/replication/pipeline-status-query'
import type { StudioError } from '@/lib/errors/studio-errors'
import { PipelineStatusRequestStatus } from '@/state/replication-pipeline-request-status'

const VARIANT_BY_TYPE: Record<PipelineDisplayType, StateDotVariant> = {
  success: 'success',
  failure: 'destructive',
  loading: 'warning',
  attention: 'warning',
  idle: 'default',
}

interface PipelineStatePillProps {
  pipelineStatus: ReplicationPipelineStatusData['status'] | undefined
  error: StudioError | null
  isLoading: boolean
  isError: boolean
  isSuccess: boolean
  requestStatus: PipelineStatusRequestStatus
  lifecycleState?: PipelineLifecycleState
  projectRef?: string
  pipelineId?: string
}

/**
 * Status of a pipeline as a dot and label. The label carries a dotted underline because its
 * explanation lives in the tooltip. Tooltips stay plain text (no links).
 */
export const PipelineStatePill = ({
  pipelineStatus,
  error,
  isLoading,
  isError,
  isSuccess,
  requestStatus,
  lifecycleState,
}: PipelineStatePillProps) => {
  const statusName = getStatusName(pipelineStatus)
  const { type, message, label } = getPipelineDisplayState(
    requestStatus,
    statusName,
    lifecycleState
  )
  const isRequestPending = requestStatus !== PipelineStatusRequestStatus.None
  const hasLifecycleStatus = lifecycleState !== undefined && lifecycleState !== 'ready'
  const shouldShowError = isError && !isRequestPending && !hasLifecycleStatus

  const shouldShowLogsHint =
    isSuccess &&
    !isRequestPending &&
    [PipelineStatusName.UNKNOWN, PipelineStatusName.FAILED].includes(
      statusName as PipelineStatusName
    )

  if (isLoading && !isRequestPending && !hasLifecycleStatus) {
    return (
      <span className="inline-flex" aria-live="polite" aria-atomic="true">
        <span className="sr-only">Loading pipeline status</span>
        <ShimmeringLoader className="h-5 w-20 py-0" />
      </span>
    )
  }

  let tooltipMessage = message
  if (shouldShowError) {
    tooltipMessage = `Unable to retrieve status: ${error?.message}`
  } else if (shouldShowLogsHint) {
    tooltipMessage = `${message} Check the logs for more information.`
  }

  return (
    <span className="inline-flex" aria-live="polite" aria-atomic="true">
      <Tooltip>
        <TooltipTrigger asChild>
          <StateDot
            tabIndex={0}
            variant={shouldShowError ? 'default' : VARIANT_BY_TYPE[type]}
            isPulsing={!shouldShowError && type === 'loading'}
            labelClassName={cn(
              'text-foreground-light whitespace-nowrap',
              TOOLTIP_UNDERLINE_CLASS_NAME
            )}
          >
            {shouldShowError ? 'Unknown' : label}
          </StateDot>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-64">
          {tooltipMessage}
          {isError && (isRequestPending || hasLifecycleStatus) && (
            <span>{` Unable to refresh status: ${error?.message}.`}</span>
          )}
        </TooltipContent>
      </Tooltip>
    </span>
  )
}
