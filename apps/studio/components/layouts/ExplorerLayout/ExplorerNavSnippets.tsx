import { keepPreviousData } from '@tanstack/react-query'
import { useLocation } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { useParams } from 'common'
import { useMemo, useState } from 'react'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'

import { DeleteSnippetFolderModal } from './DeleteSnippetFolderModal'
import {
  ExplorerNavResourceWrapper,
  SNIPPET_FILTERS,
  type SnippetFilter,
} from './ExplorerLayout.constants'
import { ExplorerNavSnippetRow } from './ExplorerNavSnippetRow'
import { buildSnippetRows, getSnippetRowKey } from './ExplorerNavSnippets.utils'
import { useExplorerSnippetFolders } from './useExplorerSnippetFolders'
import { MoveQueryModal } from '@/components/interfaces/SQLEditor/MoveQueryModal'
import { DeleteSnippetsModal } from '@/components/layouts/SQLEditorLayout/SQLEditorNavV2/DeleteSnippetsModal'
import {
  SnippetActionModals,
  type SnippetAction,
} from '@/components/layouts/SQLEditorLayout/SQLEditorNavV2/SnippetActionModals'
import { InfiniteListDefault, LoaderForIconMenuItems } from '@/components/ui/InfiniteList'
import { type SnippetFolder, type SnippetWithContent } from '@/data/content/sql-folders-query'
import { useSqlSnippetsQuery } from '@/data/content/sql-snippets-query'
import {
  FGA_PERMISSIONS,
  useAsyncCheckUserContentPermissions,
} from '@/hooks/misc/useCheckPermissionsV2'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { useLatest } from '@/hooks/misc/useLatest'
import { explorerSnippetSessionState } from '@/state/explorer-snippet-session'
import { isNewFolder } from '@/state/sql-editor/sql-editor-lifecycle'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'
import { createTabId, useTabRouter, useTabsStateSnapshot } from '@/state/tabs'

const SNIPPET_ROW_HEIGHT = 28

const FILTER_VARIABLES = {
  all: {},
  private: { visibility: 'user' },
  shared: { visibility: 'project' },
  favorite: { favorite: true },
} as const satisfies Record<
  SnippetFilter,
  { visibility?: SnippetWithContent['visibility']; favorite?: boolean }
>

/**
 * The project's SQL snippets, narrowed by the header's filter. Private snippets sit in their
 * folders, as in the SQL Editor; search, Shared and Favorites list snippets without folders.
 */
export const ExplorerNavSnippets = ({ filter }: { filter: SnippetFilter }) => {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { ref, id } = useParams()
  const router = useTabRouter()
  const tabs = useTabsStateSnapshot()
  const { setLastVisitedExplorerTab } = useDashboardHistory()
  const { can: canCreateSnippet } = useAsyncCheckUserContentPermissions(
    FGA_PERMISSIONS.PROJECT.SNIPPETS_WRITE,
    { mode: 'create', type: 'sql' }
  )
  const [snippetAction, setSnippetAction] = useState<SnippetAction>()
  const [snippetToDelete, setSnippetToDelete] = useState<SnippetWithContent>()
  const [snippetToMove, setSnippetToMove] = useState<SnippetWithContent>()
  const [folderToDelete, setFolderToDelete] = useState<SnippetFolder>()
  const snapV2 = useSqlEditorV2StateSnapshot()
  // The row handlers read the store when they run, so typing in a snippet doesn't re-render every row
  const snapV2Ref = useLatest(snapV2)

  // The dialog clears the snippet from the SQL Editor; its Explorer tab and results go here
  const handleDeleted = (ids: string[]) => {
    for (const id of ids) {
      explorerSnippetSessionState.remove({ id })
      tabs.handleTabClose({
        id: createTabId('snippet', { id }),
        router,
        editor: 'explorer',
        onClearDashboardHistory: () => setLastVisitedExplorerTab(undefined),
      })
    }
  }

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)
  const name = search.length === 0 ? undefined : debouncedSearch

  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useSqlSnippetsQuery(
      { projectRef: ref, type: 'sql', name, ...FILTER_VARIABLES[filter] },
      { placeholderData: keepPreviousData }
    )

  const snippets = useMemo(() => data?.pages.flatMap((page) => page.contents) ?? [], [data?.pages])
  const activeSnippetId = pathname.includes('/explorer/snippet/') ? id : undefined

  const showFolders = (filter === 'all' || filter === 'private') && search.length === 0
  const activeFolderId = activeSnippetId
    ? (snapV2.snippets[activeSnippetId]?.snippet.folder_id ??
      snippets.find((snippet) => snippet.id === activeSnippetId)?.folder_id)
    : undefined
  const {
    folders,
    isLoading: isLoadingFolders,
    toggleFolder,
  } = useExplorerSnippetFolders({ enabled: showFolders, activeFolderId })

  const rows = useMemo(
    () =>
      showFolders
        ? buildSnippetRows({ folders, snippets })
        : snippets.map((snippet) => ({ kind: 'snippet' as const, snippet, isNested: false })),
    [showFolders, folders, snippets]
  )

  const itemProps = useMemo(
    () => ({
      projectRef: ref,
      activeSnippetId,
      canCreateSnippet,
      onSelectAction: setSnippetAction,
      onSelectMove: setSnippetToMove,
      onSelectDelete: setSnippetToDelete,
      onToggleFolder: toggleFolder,
      onSelectRenameFolder: (folder: SnippetFolder) => snapV2Ref.current.editFolder(folder.id),
      onSelectDeleteFolder: setFolderToDelete,
      onRenameFolder: (folder: SnippetFolder, name: string) => {
        const store = snapV2Ref.current
        if (name.length > 0) store.saveFolder({ id: folder.id, name })
        else if (isNewFolder(store.folders[folder.id]?.status)) store.removeFolder(folder.id)
        // An empty name leaves the folder as it was
        else store.saveFolder({ id: folder.id, name: folder.name })
      },
    }),
    [ref, activeSnippetId, canCreateSnippet, toggleFolder, snapV2Ref]
  )

  const isLoadingList = isPending || isLoadingFolders

  return (
    <ExplorerNavResourceWrapper type="snippet" search={search} setSearch={setSearch}>
      <div className="flex flex-1 min-h-0 flex-col p-3">
        {isLoadingList && <GenericSkeletonLoader />}
        {!isLoadingList && isError && rows.length === 0 && (
          <p className="px-2 py-2 text-xs text-foreground-lighter">Failed to load snippets</p>
        )}
        {!isLoadingList && !isError && rows.length === 0 && (
          <p className="px-2 py-2 text-xs text-foreground-lighter">
            {search
              ? 'No snippets found'
              : SNIPPET_FILTERS.find((entry) => entry.value === filter)?.emptyLabel}
          </p>
        )}
        {!isLoadingList && rows.length > 0 && (
          <InfiniteListDefault
            className="h-full w-full"
            items={rows}
            itemProps={itemProps}
            ItemComponent={ExplorerNavSnippetRow}
            LoaderComponent={LoaderForIconMenuItems}
            getItemKey={(index) => (rows[index] ? getSnippetRowKey(rows[index]) : `row-${index}`)}
            getItemSize={() => SNIPPET_ROW_HEIGHT}
            gap={1}
            hasNextPage={hasNextPage}
            isLoadingNextPage={isFetchingNextPage}
            onLoadNextPage={fetchNextPage}
          />
        )}
      </div>

      <SnippetActionModals action={snippetAction} onClose={() => setSnippetAction(undefined)} />
      <MoveQueryModal
        visible={snippetToMove !== undefined}
        snippets={snippetToMove ? [snippetToMove] : []}
        onClose={() => setSnippetToMove(undefined)}
      />
      <DeleteSnippetFolderModal
        folder={folderToDelete}
        onClose={() => setFolderToDelete(undefined)}
        onDeletedSnippets={handleDeleted}
      />
      <DeleteSnippetsModal
        visible={snippetToDelete !== undefined}
        snippets={snippetToDelete ? [snippetToDelete] : []}
        onClose={() => setSnippetToDelete(undefined)}
        onDeleted={handleDeleted}
      />
    </ExplorerNavResourceWrapper>
  )
}
