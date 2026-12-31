import { IS_PLATFORM } from 'common'
import { EditIcon, FileIcon, TrashIcon, TriangleAlertIcon } from 'lucide-react'
import {
  cn,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TreeViewItem,
  type INodeRendererProps,
} from 'ui'

import { FileData } from './FileExplorerAndEditor.types'

type FileExplorerAndEditorRowProps = INodeRendererProps & {
  files: FileData[]
  unimportedFileNames: string[]
  selectedFileId: number
  setSelectedFileId: (id: number) => void
  handleFileNameChange: (id: number, newName: string) => void
  handleStartRename: (id: number) => void
  handleFileDelete: (id: number) => void
}

export const FileExplorerAndEditorRow = ({
  element,
  isBranch,
  isExpanded,
  getNodeProps,
  level,
  files,
  unimportedFileNames,
  selectedFileId,
  setSelectedFileId,
  handleFileNameChange,
  handleStartRename,
  handleFileDelete,
}: FileExplorerAndEditorRowProps) => {
  const originalId =
    typeof element.metadata?.originalId === 'number' ? element.metadata.originalId : null
  const state = element.metadata?.state as FileData['state']
  const isEditing = Boolean(element.metadata?.isEditing)
  const isUnimported = !isEditing && unimportedFileNames.includes(element.name)
  const hasStateMarker = state !== 'unchanged'

  const selectFile = () => {
    if (originalId !== null && originalId !== selectedFileId && !isEditing && !isBranch) {
      setSelectedFileId(originalId)
    }
  }

  const { onClick, ...nodeProps } = getNodeProps({ onClick: selectFile })

  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild>
        <div>
          <TreeViewItem
            {...nodeProps}
            isExpanded={isExpanded}
            isBranch={isBranch}
            isSelected={files.find((f) => f.id === originalId)?.id === selectedFileId}
            level={level}
            xPadding={16}
            name={element.name}
            className={cn(
              isEditing
                ? ''
                : state === 'new'
                  ? 'text-brand-600'
                  : state === 'modified'
                    ? 'text-code_block-2'
                    : ''
            )}
            icon={<FileIcon size={14} className="text-foreground-light shrink-0" />}
            isEditing={isEditing}
            onEditSubmit={(value) => {
              if (IS_PLATFORM && originalId !== null) {
                handleFileNameChange(originalId, value)
              }
            }}
            onClick={isEditing ? undefined : onClick}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return
              if (event.ctrlKey || event.metaKey || event.altKey) return
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                event.stopPropagation()
                selectFile()
              }
            }}
            onDoubleClick={() => {
              if (IS_PLATFORM && originalId !== null) {
                handleStartRename(originalId)
              }
            }}
            actions={
              (isUnimported || hasStateMarker) && (
                <div className="flex items-center justify-center gap-x-1.5">
                  {isUnimported && (
                    <Tooltip>
                      <TooltipTrigger aria-label="Not imported">
                        <TriangleAlertIcon size={12} className="text-warning" />
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        Not imported, so it won’t be deployed
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {hasStateMarker && (
                    <Tooltip>
                      <TooltipTrigger className="text-xs">
                        {state === 'new' ? 'U' : 'M'}
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        {state === 'new' ? 'Unsaved' : 'Modified'}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
              )
            }
          />
        </div>
      </ContextMenuTrigger>
      {IS_PLATFORM && (
        <ContextMenuContent onCloseAutoFocus={(e) => e.stopPropagation()}>
          <ContextMenuItem
            className="gap-x-2"
            onSelect={() => {
              if (originalId !== null) handleStartRename(originalId)
            }}
            onFocusCapture={(e) => e.stopPropagation()}
          >
            <EditIcon size={14} />
            Rename file
          </ContextMenuItem>

          {files.length > 1 && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem
                className="gap-x-2"
                onSelect={() => {
                  if (originalId !== null) {
                    handleFileDelete(originalId)
                  }
                }}
                onFocusCapture={(e) => e.stopPropagation()}
              >
                <TrashIcon size={14} />
                Delete file
              </ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      )}
    </ContextMenu>
  )
}
