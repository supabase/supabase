import { EyeIcon, MoreVerticalIcon, TrashIcon } from 'lucide-react'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  KeyboardShortcut,
} from 'ui'

import { useOperationQueueActions } from '@/components/grid/hooks/useOperationQueueActions'
import { useOperationQueueShortcuts } from '@/components/grid/hooks/useOperationQueueShortcuts'
import { useIsQueueOperationsEnabled } from '@/components/interfaces/Account/Preferences/useDashboardSettings'
import { DiscardChangesConfirmationDialog } from '@/components/ui-patterns/Dialogs/DiscardChangesConfirmationDialog'
import { FloatingActionBar } from '@/components/ui/FloatingActionBar'
import { useConfirmOnClose } from '@/hooks/ui/useConfirmOnClose'
import { useTableEditorStateSnapshot } from '@/state/table-editor'

export const SaveQueueActionBar = () => {
  const snap = useTableEditorStateSnapshot()
  const isQueueOperationsEnabled = useIsQueueOperationsEnabled()
  const { handleSave, handleCancel } = useOperationQueueActions()

  useOperationQueueShortcuts()

  const operationCount = snap.operationQueue.operations.length
  const isSaving = snap.operationQueue.status === 'saving'
  const isOperationQueuePanelOpen = snap.sidePanel?.type === 'operation-queue'

  const isVisible =
    isQueueOperationsEnabled && snap.hasPendingOperations && !isOperationQueuePanelOpen

  const { confirmOnClose, modalProps: closeConfirmationModalProps } = useConfirmOnClose({
    checkIsDirty: () => true,
    onClose: () => handleCancel(),
  })

  return (
    <>
      <FloatingActionBar
        visible={isVisible}
        status={
          <>
            {operationCount} pending change{operationCount !== 1 ? <span>s</span> : ''}
          </>
        }
      >
        <Button
          size="tiny"
          variant="primary"
          onClick={handleSave}
          disabled={isSaving}
          loading={isSaving}
          iconRight={
            isSaving ? undefined : <KeyboardShortcut keys={['Meta', 's']} variant="inline" />
          }
        >
          Save
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="w-7"
              icon={<MoreVerticalIcon />}
              aria-label="More options"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-40">
            <DropdownMenuItem
              className="justify-between"
              onClick={() => snap.toggleViewOperationQueue()}
            >
              <div className="flex items-center gap-x-2">
                <EyeIcon size={14} />
                <span>Review</span>
              </div>
              <KeyboardShortcut keys={['Meta', '.']} />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={confirmOnClose}>
              <div className="flex items-center gap-x-2">
                <TrashIcon size={14} />
                <span>Discard</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </FloatingActionBar>
      <DiscardChangesConfirmationDialog {...closeConfirmationModalProps} />
    </>
  )
}
