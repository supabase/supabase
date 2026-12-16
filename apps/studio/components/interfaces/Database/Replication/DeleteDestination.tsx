import { useEffect } from 'react'

import { getPipelineLifecycleActions, type PipelineLifecycleState } from './Pipeline.utils'
import { TextConfirmModal } from '@/components/ui/TextConfirmModalWrapper'

interface DeleteDestinationProps {
  visible: boolean
  isLoading: boolean
  name: string
  lifecycleState?: PipelineLifecycleState
  setVisible: (value: boolean) => void
  onDelete: () => void
}

export const DeleteDestination = ({
  visible,
  isLoading,
  name,
  lifecycleState,
  setVisible,
  onDelete,
}: DeleteDestinationProps) => {
  const isUnfinishedDeletion = lifecycleState === 'deleting'
  const canDelete = getPipelineLifecycleActions(lifecycleState).canDelete

  useEffect(() => {
    if (visible && !canDelete) setVisible(false)
  }, [visible, canDelete, setVisible])

  return (
    <TextConfirmModal
      variant="destructive"
      visible={visible && canDelete}
      loading={isLoading}
      title="Delete this pipeline"
      confirmLabel={isLoading ? 'Deleting…' : 'Delete pipeline'}
      confirmPlaceholder="Type the pipeline name"
      confirmString={name ?? 'Unknown'}
      text={
        isUnfinishedDeletion
          ? `An earlier deletion of "${name}" didn't finish. This stops the pipeline if it's still running, then deletes it. Already replicated data stays at the destination.`
          : `This will delete the pipeline "${name}" and stop replication. Already replicated data stays at the destination, and pipeline-hour billing ends when deletion completes.`
      }
      alert={{ description: 'You cannot recover this pipeline after deletion.' }}
      onCancel={() => setVisible(!visible)}
      onConfirm={onDelete}
    />
  )
}
