import { IS_PLATFORM } from 'common'
import type { SqlEditorSnippetActionClickedEvent } from 'common/telemetry-constants'
import {
  CopyIcon,
  DownloadIcon,
  EditIcon,
  ExternalLinkIcon,
  LockIcon,
  MoveIcon,
  ShareIcon,
  TrashIcon,
} from 'lucide-react'
import { type FocusEvent } from 'react'
import { ContextMenuItem, ContextMenuSeparator } from 'ui'

import { getSnippetSource } from '@/components/interfaces/SQLEditor/querySource'
import { SnippetFavoriteLabel } from '@/components/interfaces/SQLEditor/SnippetFavoriteLabel'
import { DynamicLink } from '@/components/ui/DynamicLink'
import { type Snippet } from '@/data/content/sql-folders-query'
import { useProfile } from '@/lib/profile'
import { isSnippetOwner } from '@/state/sql-editor/sql-editor-rules'

type SnippetAction = SqlEditorSnippetActionClickedEvent['properties']['action']

interface SnippetContextMenuItemsProps {
  snippet: Snippet
  /** Where "Open in new tab" leads. */
  href: string
  isFavorite: boolean
  canCreateSnippet: boolean
  /** Called with the chosen action before its handler, for the caller's own tracking. */
  onAction?: (action: SnippetAction) => void
  onToggleFavorite: () => void
  onSelectRename?: () => void
  onSelectMove?: () => void
  onSelectShare?: () => void
  onSelectUnshare?: () => void
  onSelectDuplicate?: () => void
  onSelectDownload?: () => void
  onSelectDelete?: () => void
}

// Keeps focus moving inside the menu from reaching a tree view the row may sit in
const stopFocusPropagation = (event: FocusEvent) => event.stopPropagation()

/**
 * The actions for one saved snippet, shared by every sidebar that lists snippets. An action
 * is offered when its handler is passed and the user is allowed to take it.
 */
export const SnippetContextMenuItems = ({
  snippet,
  href,
  isFavorite,
  canCreateSnippet,
  onAction,
  onToggleFavorite,
  onSelectRename,
  onSelectMove,
  onSelectShare,
  onSelectUnshare,
  onSelectDuplicate,
  onSelectDownload,
  onSelectDelete,
}: SnippetContextMenuItemsProps) => {
  const { profile } = useProfile()

  const isOwner = isSnippetOwner(snippet, profile?.id)
  const isShared = snippet.visibility === 'project'
  const isLogsSnippet = getSnippetSource(snippet) === 'logs'

  const select = (action: SnippetAction, handler: () => void) => () => {
    onAction?.(action)
    handler()
  }

  return (
    <>
      <ContextMenuItem
        asChild
        className="gap-x-2"
        onSelect={() => onAction?.('open_new_tab')}
        onFocusCapture={stopFocusPropagation}
      >
        <DynamicLink href={href}>
          <ExternalLinkIcon size={14} />
          Open in new tab
        </DynamicLink>
      </ContextMenuItem>
      <ContextMenuSeparator />
      {onSelectRename !== undefined && isOwner && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select('rename', onSelectRename)}
          onFocusCapture={stopFocusPropagation}
        >
          <EditIcon size={14} />
          Rename query
        </ContextMenuItem>
      )}
      {onSelectMove !== undefined && isOwner && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select('move', onSelectMove)}
          onFocusCapture={stopFocusPropagation}
        >
          <MoveIcon size={14} />
          Move query
        </ContextMenuItem>
      )}
      {onSelectShare !== undefined && !isShared && canCreateSnippet && IS_PLATFORM && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select('share', onSelectShare)}
          onFocusCapture={stopFocusPropagation}
        >
          <ShareIcon size={14} />
          Share query with team
        </ContextMenuItem>
      )}
      {onSelectUnshare !== undefined && isShared && isOwner && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select('unshare', onSelectUnshare)}
          onFocusCapture={stopFocusPropagation}
        >
          <LockIcon size={14} />
          Unshare query with team
        </ContextMenuItem>
      )}
      {onSelectDuplicate !== undefined && canCreateSnippet && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select('duplicate', onSelectDuplicate)}
          onFocusCapture={stopFocusPropagation}
        >
          <CopyIcon size={14} />
          Duplicate query
        </ContextMenuItem>
      )}
      {IS_PLATFORM && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select(isFavorite ? 'unfavorite' : 'favorite', onToggleFavorite)}
          onFocusCapture={stopFocusPropagation}
        >
          <SnippetFavoriteLabel isFavorite={isFavorite} />
        </ContextMenuItem>
      )}
      {onSelectDownload !== undefined && IS_PLATFORM && !isLogsSnippet && (
        <ContextMenuItem
          className="gap-x-2"
          onSelect={select('export', onSelectDownload)}
          onFocusCapture={stopFocusPropagation}
        >
          <DownloadIcon size={14} />
          Export query
        </ContextMenuItem>
      )}
      {onSelectDelete !== undefined && isOwner && (
        <>
          <ContextMenuSeparator />
          <ContextMenuItem className="gap-x-2" onSelect={select('delete', onSelectDelete)}>
            <TrashIcon size={14} />
            Delete query
          </ContextMenuItem>
        </>
      )}
    </>
  )
}
