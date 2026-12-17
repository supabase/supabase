import {
  ChevronRightIcon,
  EditIcon,
  FolderClosedIcon,
  FolderOpenIcon,
  Loader2Icon,
  TrashIcon,
} from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  cn,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Input,
} from 'ui'

import { NESTED_ROW_PADDING, rowClassName } from './ExplorerLayout.constants'
import type { ExplorerSnippetFolder } from './useExplorerSnippetFolders'
import { isFolderEditing, isFolderSaving } from '@/state/sql-editor/sql-editor-lifecycle'

type ExplorerNavSnippetFolderProps = {
  folder: ExplorerSnippetFolder
  style?: CSSProperties
  onToggle: () => void
  onSelectRename: () => void
  onSelectDelete: () => void
  /** Called with the entered name, or the current one when the edit is cancelled. */
  onRename: (name: string) => void
}

/** A snippet folder row that expands in place, as in the SQL Editor. */
export const ExplorerNavSnippetFolder = ({
  folder: { folder, status, isExpanded, isLoading },
  style,
  onToggle,
  onSelectRename,
  onSelectDelete,
  onRename,
}: ExplorerNavSnippetFolderProps) => {
  const FolderIcon = isExpanded ? FolderOpenIcon : FolderClosedIcon

  if (isFolderEditing(status)) {
    return (
      <FolderNameInput style={style} initialName={folder.name} onSubmit={onRename}>
        <FolderIcon size={14} aria-hidden className="shrink-0" />
      </FolderNameInput>
    )
  }

  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild>
        <button
          type="button"
          tabIndex={0}
          aria-expanded={isExpanded}
          className={rowClassName(false)}
          style={style}
          onClick={onToggle}
        >
          {isLoading || isFolderSaving(status) ? (
            <Loader2Icon size={14} aria-hidden className="shrink-0 animate-spin" />
          ) : (
            <ChevronRightIcon
              size={14}
              aria-hidden
              className={cn('shrink-0 transition-transform', isExpanded && 'rotate-90')}
            />
          )}
          <FolderIcon size={14} aria-hidden className="shrink-0" />
          <span className="flex-1 truncate text-left">{folder.name}</span>
        </button>
      </ContextMenuTrigger>
      {/* Keeps focus off the row so the rename input that replaces it can take it */}
      <ContextMenuContent onCloseAutoFocus={(event) => event.preventDefault()}>
        <ContextMenuItem className="gap-x-2" onSelect={onSelectRename}>
          <EditIcon size={14} />
          Rename folder
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem className="gap-x-2" onSelect={onSelectDelete}>
          <TrashIcon size={14} />
          Delete folder
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}

const FolderNameInput = ({
  initialName,
  style,
  children,
  onSubmit,
}: {
  initialName: string
  style?: CSSProperties
  children: ReactNode
  onSubmit: (name: string) => void
}) => {
  const [name, setName] = useState(initialName)
  const inputRef = useRef<HTMLInputElement>(null)
  // Enter and the blur that follows when the input goes away would both submit
  const hasSubmittedRef = useRef(false)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  const submit = (value: string) => {
    if (hasSubmittedRef.current) return
    hasSubmittedRef.current = true
    onSubmit(value)
  }

  return (
    <form
      className={cn('flex h-7 w-full items-center gap-2 pr-1', NESTED_ROW_PADDING)}
      style={style}
      onSubmit={(event) => {
        event.preventDefault()
        submit(name.trim())
      }}
    >
      {children}
      <Input
        ref={inputRef}
        size="tiny"
        aria-label="Folder name"
        value={name}
        className="h-6 flex-1 px-1.5"
        onChange={(event) => setName(event.target.value)}
        onBlur={() => submit(name.trim())}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            submit(initialName)
          }
        }}
      />
    </form>
  )
}
