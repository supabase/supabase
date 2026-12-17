import { useNavigate } from '@tanstack/react-router'
import { HeartIcon, UserIcon, UsersIcon } from 'lucide-react'
import { cn } from 'ui'

import { ExplorerNavItem } from './ExplorerNavItem'
import {
  useDuplicateSnippet,
  useToggleSnippetFavorite,
} from '@/components/interfaces/SQLEditor/useSnippetActions'
import { type SnippetAction } from '@/components/layouts/SQLEditorLayout/SQLEditorNavV2/SnippetActionModals'
import { SnippetContextMenuItems } from '@/components/layouts/SQLEditorLayout/SQLEditorNavV2/SnippetContextMenuItems'
import { type RowComponentBaseProps } from '@/components/ui/InfiniteList'
import { type SnippetWithContent } from '@/data/content/sql-folders-query'
import { IS_PLATFORM } from '@/lib/constants'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

export type ExplorerNavSnippetItemProps = RowComponentBaseProps<SnippetWithContent> & {
  projectRef: string | undefined
  activeSnippetId: string | undefined
  canCreateSnippet: boolean
  /** Shown under its folder. */
  isNested?: boolean
  onSelectAction: (action: SnippetAction) => void
  onSelectMove: (snippet: SnippetWithContent) => void
  onSelectDelete: (snippet: SnippetWithContent) => void
}

const SnippetVisibilityIcon = ({
  snippet,
  isActive,
}: {
  snippet: SnippetWithContent
  isActive: boolean
}) => {
  const className = cn('shrink-0', isActive && 'text-foreground')

  if (snippet.visibility === 'project') {
    return (
      <>
        <UsersIcon size={14} aria-hidden className={className} />
        <span className="sr-only">Shared:</span>
      </>
    )
  }
  return (
    <>
      <UserIcon size={14} aria-hidden className={className} />
      <span className="sr-only">Private:</span>
    </>
  )
}

/** A snippet row with the SQL Editor's snippet actions. */
export const ExplorerNavSnippetItem = ({
  item: snippet,
  style,
  projectRef,
  activeSnippetId,
  canCreateSnippet,
  isNested = false,
  onSelectAction,
  onSelectMove,
  onSelectDelete,
}: ExplorerNavSnippetItemProps) => {
  const navigate = useNavigate()
  const tabs = useTabsStateSnapshot()
  const sqlEditorSnap = useSqlEditorV2StateSnapshot()
  const { toggleFavorite } = useToggleSnippetFavorite()
  const { duplicateSnippet } = useDuplicateSnippet()

  const tabId = createTabId('snippet', { id: snippet.id })
  const href = `/project/${projectRef}/explorer/snippet/${snippet.id}`
  const isActive = activeSnippetId === snippet.id
  // The store updates before the list refetches, so it shows a toggle straight away
  const isFavorite = sqlEditorSnap.snippets[snippet.id]?.snippet.favorite ?? snippet.favorite

  const handleDuplicate = async () => {
    const copyId = await duplicateSnippet(snippet)
    if (!copyId || !projectRef) return
    void navigate({
      to: '/project/$ref/explorer/snippet/$id',
      params: { ref: projectRef, id: copyId },
    })
  }

  return (
    <ExplorerNavItem
      name={snippet.name}
      icon={<SnippetVisibilityIcon snippet={snippet} isActive={isActive} />}
      suffix={
        isFavorite && (
          <>
            <HeartIcon
              size={14}
              aria-hidden
              className="shrink-0 fill-primary-bright text-primary-bright"
            />
            <span className="sr-only">Favorite</span>
          </>
        )
      }
      isActive={isActive}
      isNested={isNested}
      style={style}
      href={href}
      onDoubleClick={() => tabs.makeTabPermanent(tabId)}
      contextMenuItems={
        <SnippetContextMenuItems
          snippet={snippet}
          href={href}
          isFavorite={isFavorite}
          canCreateSnippet={canCreateSnippet}
          onToggleFavorite={() => toggleFavorite({ id: snippet.id, favorite: !isFavorite })}
          // Self-hosted renames change the snippet's id, which Explorer's tabs don't follow
          onSelectRename={
            IS_PLATFORM ? () => onSelectAction({ type: 'rename', snippet }) : undefined
          }
          // Folders hold only their owner's private snippets
          onSelectMove={snippet.visibility === 'user' ? () => onSelectMove(snippet) : undefined}
          onSelectShare={() => onSelectAction({ type: 'share', snippet })}
          onSelectUnshare={() => onSelectAction({ type: 'unshare', snippet })}
          onSelectDuplicate={handleDuplicate}
          onSelectDownload={() => onSelectAction({ type: 'export', snippet })}
          onSelectDelete={() => onSelectDelete(snippet)}
        />
      }
    />
  )
}
