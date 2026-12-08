import { useParams } from '@tanstack/react-router'
import { toast } from 'sonner'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { getRestartRequestStatus, getStatusName } from './Pipeline.utils'
import { useReplicationPipelineStatusQuery } from '@/data/replication/pipeline-status-query'
import { useReplicationPipelineVersionQuery } from '@/data/replication/pipeline-version-query'
import { Pipeline } from '@/data/replication/pipelines-query'
import { useUpdatePipelineVersionMutation } from '@/data/replication/update-pipeline-version-mutation'
import {
  PipelineStatusRequestStatus,
  usePipelineRequestStatus,
} from '@/state/replication-pipeline-request-status'

interface UpdateVersionModalProps {
  visible: boolean
  /** The cluster this pipeline belongs to. `undefined` means the default cluster. */
  clusterId: string | undefined
  pipeline?: Pipeline
  onClose: () => void
}

export const UpdateVersionModal = ({
  visible,
  clusterId,
  pipeline,
  onClose,
}: UpdateVersionModalProps) => {
  const projectRef = useParams({ from: '/project/$ref', select: (p) => p.ref })
  const { runWithRequestStatus } = usePipelineRequestStatus({ clusterId })

  const { data: pipelineStatusData } = useReplicationPipelineStatusQuery({
    projectRef,
    clusterId,
    pipelineId: pipeline?.id,
  })
  const pipelineStatus = pipelineStatusData?.status
  const statusName = getStatusName(pipelineStatus)
  const requestStatus = getRestartRequestStatus(statusName)
  const shouldRestart = requestStatus === PipelineStatusRequestStatus.StopRequested

  const { data: versionData, isPending: isLoadingVersion } = useReplicationPipelineVersionQuery({
    projectRef,
    clusterId,
    pipelineId: pipeline?.id,
  })
  const currentVersionName = versionData?.version?.name
  const newVersionName = versionData?.new_version?.name

  const { mutateAsync: updatePipelineVersion, isPending: isUpdating } =
    useUpdatePipelineVersionMutation()

  const onConfirmUpdate = async () => {
    if (!pipeline?.id) return
    const versionId = versionData?.new_version?.id
    if (!versionId) return

    try {
      await runWithRequestStatus(pipeline.id, requestStatus, () =>
        updatePipelineVersion({
          projectRef,
          clusterId,
          pipelineId: pipeline.id,
          versionId,
          skipStatusInvalidation: true,
        })
      )
    } catch {
      // The mutation reports errors and refreshes version info if the default image changed.
      return
    }

    toast.success('Pipeline version updated.')

    onClose()
  }

  return (
    <ConfirmationModal
      size="small"
      variant={shouldRestart ? 'warning' : 'default'}
      visible={visible}
      title="Update available"
      confirmLabel={shouldRestart ? 'Update and restart' : 'Update version'}
      confirmLabelLoading="Updating version..."
      loading={isUpdating}
      onCancel={onClose}
      onConfirm={onConfirmUpdate}
    >
      <div className="flex flex-col gap-y-3">
        <p className="text-sm text-foreground-light">
          {shouldRestart
            ? 'A newer pipeline version is available with improvements and bug fixes. The pipeline will restart and continue from where it left off.'
            : 'A newer pipeline version is available with improvements and bug fixes.'}
        </p>
        <dl className="divide-y overflow-hidden rounded-md border text-sm" aria-live="polite">
          <div className="px-3 py-2">
            <dt className="text-foreground-lighter">Current</dt>
            <dd className="mt-1 break-all text-foreground" translate="no">
              {isLoadingVersion ? 'Loading…' : (currentVersionName ?? 'Unknown')}
            </dd>
          </div>
          <div className="px-3 py-2">
            <dt className="text-foreground-lighter">New</dt>
            <dd className="mt-1 break-all text-foreground" translate="no">
              {isLoadingVersion ? 'Loading…' : (newVersionName ?? 'Unknown')}
            </dd>
          </div>
        </dl>
      </div>
    </ConfirmationModal>
  )
}
