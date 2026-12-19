import { groupBy } from 'lodash'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { useState } from 'react'
import {
  Button,
  cn,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  DialogTrigger,
  StatusIcon,
} from 'ui'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'
import { TimestampInfo } from 'ui-patterns/TimestampInfo'

import { ActionStatusBadge, ActionStatusBadgeCondensed, STATUS_TO_LABEL } from './ActionStatusBadge'
import BranchStatusBadge, { UNHEALTHY_STATUES, WAITING_STATUSES } from './BranchStatusBadge'
import { AlertError } from '@/components/ui/AlertError'
import { getActionRunStatus, type ActionRunData } from '@/data/actions/action-detail-query'
import { useActionRunLogsQuery } from '@/data/actions/action-logs-query'
import {
  useActionsQuery,
  type ActionRunStep,
  type ActionStatus,
} from '@/data/actions/action-runs-query'
import type { Branch } from '@/data/branches/branches-query'

interface WorkflowLogsProps {
  branch: Branch
}

const RUN_STATUS_TO_ICON_VARIANT = {
  SUCCESS: 'success',
  FAILED: 'destructive',
  RUNNING: 'default',
} as const

export const WorkflowLogs = ({ branch }: WorkflowLogsProps) => {
  const { project_ref: projectRef, preview_project_status: status, name } = branch
  const [isOpen, setIsOpen] = useState(false)

  const {
    data: workflowRuns,
    isSuccess: isWorkflowRunsSuccess,
    isPending: isWorkflowRunsLoading,
    isError: isWorkflowRunsError,
    error: workflowRunsError,
    refetch: refetchWorkflowRuns,
  } = useActionsQuery({ ref: projectRef })

  const [selectedWorkflowRun, setSelectedWorkflowRun] = useState<ActionRunData>()

  const {
    data: workflowRunLogs,
    isSuccess: isWorkflowRunLogsSuccess,
    isPending: isWorkflowRunLogsLoading,
    isError: isWorkflowRunLogsError,
    error: workflowRunLogsError,
  } = useActionRunLogsQuery(
    { projectRef, runId: selectedWorkflowRun?.id },
    { enabled: isOpen && Boolean(selectedWorkflowRun) }
  )

  const latestWorkflowRun = workflowRuns?.[0]
  const isLatestRunFailed =
    latestWorkflowRun !== undefined && getActionRunStatus(latestWorkflowRun.run_steps) === 'FAILED'
  const isUnhealthy =
    isLatestRunFailed || (status !== undefined && UNHEALTHY_STATUES.includes(status))
  const showStatusIcon = isUnhealthy || (status !== undefined && WAITING_STATUSES.includes(status))

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open)
        if (open) refetchWorkflowRuns()
      }}
    >
      <DialogTrigger asChild>
        <Button
          icon={
            showStatusIcon ? (
              <StatusIcon variant={isUnhealthy ? 'destructive' : 'default'} hideBackground />
            ) : undefined
          }
          onClick={(e) => e.stopPropagation()}
        >
          View Logs
        </Button>
      </DialogTrigger>

      <DialogContent size="xlarge">
        <DialogHeader>
          <DialogTitle>Workflow logs for {name}</DialogTitle>
          <DialogDescription>
            {!selectedWorkflowRun ? (
              'Select a workflow run to view logs'
            ) : (
              <>
                Run created at{' '}
                <TimestampInfo className="text-sm" utcTimestamp={selectedWorkflowRun.created_at} />
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogSectionSeparator />

        <DialogSection className={cn('px-0!', isWorkflowRunLogsSuccess ? 'py-0 pt-2' : 'py-0!')}>
          {!selectedWorkflowRun ? (
            <>
              {isWorkflowRunsLoading && <GenericSkeletonLoader className="py-4" />}
              {isWorkflowRunsError && (
                <div className="py-4">
                  <AlertError error={workflowRunsError} />
                </div>
              )}
              {isWorkflowRunsSuccess &&
                (workflowRuns.length > 0 ? (
                  <ul className="divide-y">
                    {workflowRuns.map((workflowRun) => (
                      <li key={workflowRun.id} className="flex justify-between px-4 py-3 gap-2">
                        <button
                          type="button"
                          tabIndex={workflowRun.id === projectRef ? -1 : 0}
                          disabled={workflowRun.id === projectRef}
                          onClick={() => setSelectedWorkflowRun(workflowRun)}
                          className="flex items-center gap-2 w-full justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <StatusIcon
                              variant={
                                RUN_STATUS_TO_ICON_VARIANT[
                                  getActionRunStatus(workflowRun.run_steps)
                                ]
                              }
                              hideBackground
                            />
                            {workflowRun.run_steps.length > 0 ? (
                              <RunSteps steps={workflowRun.run_steps} />
                            ) : (
                              <BranchStatusBadge status={status} />
                            )}

                            <TimestampInfo
                              className="text-sm"
                              utcTimestamp={workflowRun.created_at}
                            />
                          </div>
                          {workflowRun.id !== projectRef && <ArrowRightIcon size={16} />}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-center text-sm text-foreground-light py-4">
                    No workflow runs found.
                  </p>
                ))}
            </>
          ) : (
            <div className="px-4 flex flex-col gap-2 py-2">
              <Button
                onClick={() => setSelectedWorkflowRun(undefined)}
                variant="text"
                icon={<ArrowLeftIcon />}
                className="self-start"
              >
                Back to workflow runs
              </Button>

              {isWorkflowRunLogsLoading && <GenericSkeletonLoader className="py-2" />}
              {isWorkflowRunLogsError && (
                <div className="py-2">
                  <AlertError
                    className="rounded-none"
                    subject="Failed to retrieve workflow logs"
                    error={workflowRunLogsError}
                  />
                </div>
              )}
              {isWorkflowRunLogsSuccess && (
                <pre className="whitespace-pre max-h-[500px] overflow-scroll pb-5 text-sm">
                  {workflowRunLogs}
                </pre>
              )}
            </div>
          )}
        </DialogSection>
      </DialogContent>
    </Dialog>
  )
}

function RunSteps({ steps }: { steps: ReadonlyArray<ActionRunStep> }) {
  const stepsByStatus = groupBy(steps, 'status') as Record<ActionStatus, Array<ActionRunStep>>
  const firstFailedStep = stepsByStatus.DEAD?.[0]
  const numberFailedSteps = stepsByStatus.DEAD?.length ?? 0

  return (
    <>
      {firstFailedStep && (
        <ActionStatusBadge name={firstFailedStep.name} status={firstFailedStep.status} />
      )}
      {numberFailedSteps > 1 && (
        <ActionStatusBadgeCondensed status={'DEAD'} details={stepsByStatus.DEAD.slice(1)}>
          {numberFailedSteps - 1} more
        </ActionStatusBadgeCondensed>
      )}

      <div className="flex items-center gap-x-2">
        {(Object.keys(stepsByStatus) as Array<ActionStatus>)
          .filter((status) => status !== 'DEAD')
          .map((status) => (
            <ActionStatusBadgeCondensed
              key={status}
              status={status}
              details={stepsByStatus[status]}
            >
              {stepsByStatus[status].length} {STATUS_TO_LABEL[status]}
            </ActionStatusBadgeCondensed>
          ))}
      </div>
    </>
  )
}
