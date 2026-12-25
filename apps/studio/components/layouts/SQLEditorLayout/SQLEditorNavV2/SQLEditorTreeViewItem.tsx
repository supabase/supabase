import { keepPreviousData } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common/hooks/useParams'
import type { SqlEditorSnippetActionClickedEvent } from 'common/telemetry-constants'
import { EditIcon, MoveIcon, PlusIcon, TrashIcon } from 'lucide-react'
import { ComponentProps, useEffect } from 'react'
import {
  Button,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  TreeViewItem,
} from 'ui'

import { SnippetContextMenuItems } from './SnippetContextMenuItems'
import { getSnippetSource } from '@/components/interfaces/SQLEditor/querySource'
import {
  useDuplicateSnippet,
  useToggleSnippetFavorite,
} from '@/components/interfaces/SQLEditor/useSnippetActions'
import { LogsSnippetIcon } from '@/components/ui/EntityTypeIcon'
import { useSQLSnippetFolderContentsQuery } from '@/data/content/sql-folder-contents-query'
import { Snippet } from '@/data/content/sql-folders-query'
import {
  FGA_PERMISSIONS,
  useAsyncCheckUserContentPermissions,
} from '@/hooks/misc/useCheckPermissionsV2'
import { useLatest } from '@/hooks/misc/useLatest'
import { navigateToUrl } from '@/lib/navigation'
import { useProfile } from '@/lib/profile'
import { useTrack } from '@/lib/telemetry/track'
import {
  isFolderEditing,
  isFolderSaving,
  type FolderStatus,
} from '@/state/sql-editor/sql-editor-lifecycle'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

interface SQLEditorTreeViewItemProps extends Omit<
  ComponentProps<typeof TreeViewItem>,
  'name' | 'xPadding'
> {
  element: any
  isMultiSelected?: boolean
  status?: FolderStatus
  getNodeProps: () => any
  onSelectCreate?: () => void
  onSelectDelete?: () => void
  onSelectRename?: () => void
  onSelectMove?: () => void
  onSelectShare?: () => void
  onSelectUnshare?: () => void
  onSelectDownload?: () => void
  onSelectDeleteFolder?: () => void
  onEditSave?: (name: string) => void
  onMultiSelect?: (id: string) => void

  // Pagination/filtering options
  isLastItem: boolean
  hasNextPage?: boolean
  fetchNextPage?: () => void
  isFetchingNextPage?: boolean
  sort?: 'inserted_at' | 'name'
  name?: string
  onFolderContentsChange?: (info: { isLoading: boolean; snippets?: Snippet[] }) => void
}

export const SQLEditorTreeViewItem = ({
  element,
  isBranch,
  isExpanded,
  level,
  status,
  isSelected,
  isMultiSelected,
  getNodeProps,
  onSelectCreate,
  onSelectDelete,
  onSelectRename,
  onSelectMove,
  onSelectShare,
  onSelectUnshare,
  onSelectDownload,
  onEditSave,
  onMultiSelect,
  isLastItem,
  hasNextPage: _hasNextPage,
  fetchNextPage: _fetchNextPage,
  isFetchingNextPage: _isFetchingNextPage,
  sort,
  name,
  onFolderContentsChange,
  ...props
}: SQLEditorTreeViewItemProps) => {
  const navigate = useNavigate()
  const { id, ref: projectRef } = useParams()
  const { profile } = useProfile()
  const { className, onClick } = getNodeProps()
  const snapV2 = useSqlEditorV2StateSnapshot()
  const { toggleFavorite } = useToggleSnippetFavorite()
  const { duplicateSnippet } = useDuplicateSnippet()
  const track = useTrack()

  const trackAction = (
    action: SqlEditorSnippetActionClickedEvent['properties']['action'],
    isBulk = false
  ) => {
    track('sql_editor_snippet_action_clicked', { action, isBulk })
  }

  const isOwner = profile?.id === element?.metadata.owner_id
  const isFavorite = element.metadata.favorite

  const isLogsSnippet = getSnippetSource(element.metadata) === 'logs'

  const isEditing = isFolderEditing(status)
  const isSaving = isFolderSaving(status)

  const { can: canCreateSQLSnippet } = useAsyncCheckUserContentPermissions(
    FGA_PERMISSIONS.PROJECT.SNIPPETS_WRITE,
    {
      mode: 'create',
      type: 'sql',
    }
  )

  const parentId = element.parent === 0 ? undefined : element.parent

  const isEnabled = isBranch && isExpanded

  const {
    data,
    isSuccess,
    isLoading,
    isFetchingNextPage: isFetchingNextPageInFolder,
    hasNextPage: hasNextPageInFolder,
    fetchNextPage: fetchNestPageInFolder,
    isPlaceholderData,
    isFetching,
  } = useSQLSnippetFolderContentsQuery(
    {
      projectRef,
      folderId: parentId ?? element.id,
      name,
      sort,
    },
    {
      enabled: isEnabled,
      placeholderData: keepPreviousData,
    }
  )
  useEffect(() => {
    if (projectRef && isSuccess) {
      data.pages.forEach((page) => {
        page.contents?.forEach((snippet) => {
          snapV2.addSnippet({
            projectRef,
            snippet,
          })
        })
      })
    }
  }, [projectRef, data?.pages])

  const onFolderContentsChangeRef = useLatest(onFolderContentsChange)
  useEffect(() => {
    if (isEnabled) {
      onFolderContentsChangeRef.current?.({
        isLoading: isLoading || (isPlaceholderData && isFetching),
        snippets: data?.pages.flatMap((page) => page.contents ?? []),
      })
    }
  }, [data?.pages, isFetching, isLoading, isPlaceholderData, isEnabled])

  const isInFolder = parentId !== undefined

  const hasNextPage = isInFolder ? hasNextPageInFolder : _hasNextPage

  function fetchNextPage() {
    if (isInFolder) {
      fetchNestPageInFolder()
    } else if (typeof _fetchNextPage === 'function') {
      _fetchNextPage()
    }
  }

  const onToggleFavorite = () => {
    const snippetId = element.metadata.id
    if (!snippetId) return
    void toggleFavorite({ id: snippetId, favorite: !isFavorite })
  }

  const onSelectDuplicate = async () => {
    const copyId = await duplicateSnippet(element.metadata)
    if (copyId) void navigateToUrl(navigate, `/project/${projectRef}/sql/${copyId}`)
  }

  return (
    <>
      <ContextMenu modal={false}>
        <ContextMenuTrigger asChild>
          <TreeViewItem
            className={className}
            level={level}
            isExpanded={isExpanded}
            isBranch={isBranch}
            isSelected={isSelected}
            isPreview={props.isPreview}
            isEditing={isEditing}
            isLoading={(isEnabled && isLoading) || isSaving}
            icon={
              isLogsSnippet ? (
                <LogsSnippetIcon
                  size={16}
                  className="w-5 h-5 shrink-0 text-foreground-muted group-aria-selected:text-foreground"
                />
              ) : undefined
            }
            onEditSubmit={(value) => {
              if (onEditSave !== undefined) onEditSave(value)
            }}
            onClick={(e) => {
              if (!isBranch) {
                if (!e.shiftKey) {
                  void navigateToUrl(navigate, `/project/${projectRef}/sql/${element.id}`)
                } else if (id !== 'new') {
                  onMultiSelect?.(element.id)
                } else {
                  void navigateToUrl(navigate, `/project/${projectRef}/sql/${element.id}`)
                }
              } else {
                // Prevent expanding folder while editing text
                // as the user may double click to select etc
                if (isEditing) {
                  return
                }
                // When the item is a folder, we want to expand/close it
                onClick(e)
              }
            }}
            {...props}
            name={element.name}
            nameForTitle={props.nameForTitle}
            description={element.metadata?.description || undefined}
            xPadding={16}
          />
        </ContextMenuTrigger>
        <ContextMenuContent onCloseAutoFocus={(e) => e.stopPropagation()}>
          {isBranch ? (
            <>
              {onSelectCreate !== undefined && (
                <ContextMenuItem
                  className="gap-x-2"
                  onSelect={() => {
                    trackAction('folder_create_snippet')
                    onSelectCreate()
                  }}
                  onFocusCapture={(e) => e.stopPropagation()}
                >
                  <PlusIcon size={14} />
                  Create new snippet
                </ContextMenuItem>
              )}
              {onSelectRename !== undefined && isOwner && (
                <ContextMenuItem
                  className="gap-x-2"
                  onSelect={() => {
                    trackAction('folder_rename')
                    onSelectRename()
                  }}
                  onFocusCapture={(e) => e.stopPropagation()}
                >
                  <EditIcon size={14} />
                  Rename folder
                </ContextMenuItem>
              )}
              {onSelectDelete !== undefined && isOwner && (
                <>
                  <ContextMenuSeparator />
                  <ContextMenuItem
                    className="gap-x-2"
                    onSelect={() => {
                      trackAction('folder_delete')
                      onSelectDelete()
                    }}
                    onFocusCapture={(e) => e.stopPropagation()}
                  >
                    <TrashIcon size={14} />
                    Delete folder
                  </ContextMenuItem>
                </>
              )}
            </>
          ) : isMultiSelected ? (
            <>
              {onSelectMove !== undefined && (
                <ContextMenuItem
                  className="gap-x-2"
                  onSelect={() => {
                    trackAction('move', true)
                    onSelectMove()
                  }}
                  onFocusCapture={(e) => e.stopPropagation()}
                >
                  <MoveIcon size={14} />
                  Move selected queries
                </ContextMenuItem>
              )}
              <ContextMenuSeparator />
              {onSelectDelete !== undefined && (
                <ContextMenuItem
                  className="gap-x-2"
                  onSelect={() => {
                    trackAction('delete', true)
                    onSelectDelete()
                  }}
                  onFocusCapture={(e) => e.stopPropagation()}
                >
                  <TrashIcon size={14} />
                  Delete selected queries
                </ContextMenuItem>
              )}
            </>
          ) : (
            <SnippetContextMenuItems
              snippet={element.metadata}
              href={`/project/${projectRef}/sql/${element.id}`}
              isFavorite={isFavorite}
              canCreateSnippet={canCreateSQLSnippet}
              onAction={trackAction}
              onToggleFavorite={onToggleFavorite}
              onSelectRename={onSelectRename}
              onSelectMove={onSelectMove}
              onSelectShare={onSelectShare}
              onSelectUnshare={onSelectUnshare}
              onSelectDuplicate={onSelectDuplicate}
              onSelectDownload={onSelectDownload}
              onSelectDelete={onSelectDelete}
            />
          )}
        </ContextMenuContent>
      </ContextMenu>

      {hasNextPage && typeof element.id === 'string' && isLastItem && (
        <div
          className="px-4 py-1"
          style={{
            paddingLeft:
              !element.isBranch && element.level > 1 ? 48 * (element.level - 1) : undefined,
          }}
        >
          <Button
            variant="outline"
            size="tiny"
            block
            loading={isInFolder ? isFetchingNextPageInFolder : _isFetchingNextPage}
            disabled={isInFolder ? isFetchingNextPageInFolder : _isFetchingNextPage}
            onClick={fetchNextPage}
          >
            Load More
          </Button>
        </div>
      )}
    </>
  )
}
