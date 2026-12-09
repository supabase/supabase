import { keepPreviousData } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { IS_PLATFORM, LOCAL_STORAGE_KEYS, useFlag, useParams } from 'common'
import { HeartIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { TreeView } from 'ui'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'
import {
  InnerSideBarEmptyPanel,
  InnerSideMenuCollapsible,
  InnerSideMenuCollapsibleContent,
  InnerSideMenuCollapsibleTrigger,
  InnerSideMenuSeparator,
} from 'ui-patterns/InnerSideMenu'

import { DeleteSnippetsModal } from './DeleteSnippetsModal'
import { LogsSnippetsSection } from './LogsSnippetsSection'
import { ReferenceSnippetsSection } from './ReferenceSnippetsSection'
import { ShareSnippetModal } from './ShareSnippetModal'
import { SQLEditorLoadingSnippets } from './SQLEditorLoadingSnippets'
import { DEFAULT_SECTION_STATE, type SectionState } from './SQLEditorNav.constants'
import {
  formatFolderResponseForTreeView,
  getLastItemIds,
  ROOT_NODE,
  withActiveSnippet,
} from './SQLEditorNav.utils'
import { SQLEditorTreeViewItem } from './SQLEditorTreeViewItem'
import { UnshareSnippetModal } from './UnshareSnippetModal'
import { DownloadSnippetModal } from '@/components/interfaces/SQLEditor/DownloadSnippetModal'
import { MoveQueryModal } from '@/components/interfaces/SQLEditor/MoveQueryModal'
import { getSnippetSource } from '@/components/interfaces/SQLEditor/querySource'
import { RenameQueryModal } from '@/components/interfaces/SQLEditor/RenameQueryModal'
import { generateSnippetTitle } from '@/components/interfaces/SQLEditor/SQLEditor.constants'
import { createSqlSnippetSkeletonV2 } from '@/components/interfaces/SQLEditor/SQLEditor.utils'
import { EmptyPrivateQueriesPanel } from '@/components/layouts/SQLEditorLayout/PrivateSqlSnippetEmpty'
import { EditorMenuListSkeleton } from '@/components/layouts/TableEditorLayout/EditorMenuListSkeleton'
import { canPruneSqlTabs, useSqlEditorTabsCleanup } from '@/components/layouts/Tabs/Tabs.utils'
import { useContentCountQuery } from '@/data/content/content-count-query'
import { useContentDeleteMutation } from '@/data/content/content-delete-mutation'
import { useSQLSnippetFoldersDeleteMutation } from '@/data/content/sql-folders-delete-mutation'
import { Snippet, SnippetFolder, useSQLSnippetFoldersQuery } from '@/data/content/sql-folders-query'
import { useSqlSnippetsQuery } from '@/data/content/sql-snippets-query'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { useLocalStorage } from '@/hooks/misc/useLocalStorage'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { navigateToUrl } from '@/lib/navigation'
import { useProfile } from '@/lib/profile'
import { isNewFolder } from '@/state/sql-editor/sql-editor-lifecycle'
import { useSnippetFolders, useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

interface SQLEditorNavProps {
  sort?: 'inserted_at' | 'name'
}

export const SQLEditorNav = ({ sort = 'inserted_at' }: SQLEditorNavProps) => {
  const navigate = useNavigate()
  const { ref: projectRef, id } = useParams()

  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()
  const tabs = useTabsStateSnapshot()
  const snapV2 = useSqlEditorV2StateSnapshot()
  const { clearSnippetsFromHistory } = useDashboardHistory()

  const [sectionVisibility, setSectionVisibility] = useLocalStorage<SectionState>(
    LOCAL_STORAGE_KEYS.SQL_EDITOR_SECTION_STATE(projectRef ?? ''),
    DEFAULT_SECTION_STATE
  )
  const {
    shared: showSharedSnippets,
    favorite: showFavoriteSnippets,
    private: showPrivateSnippets,
    logs: showLogsSnippets,
  } = sectionVisibility

  // Both flags gate the entry point: `sqlEditorLogsSource` enables the feature and
  // `otelLegacyLogs` confirms the org's logs live in the ClickHouse backend a logs
  // snippet queries.
  const isLogsSourceEnabled = useFlag('sqlEditorLogsSource')
  const isOtelLogsEnabled = useFlag('otelLegacyLogs')
  const canShowLogsSection = isLogsSourceEnabled && isOtelLogsEnabled

  const [showMoveModal, setShowMoveModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const [expandedFolderIds, setExpandedFolderIds] = useState<string[]>([])
  const [selectedSnippets, setSelectedSnippets] = useState<Snippet[]>([])
  const [selectedSnippetToShare, setSelectedSnippetToShare] = useState<Snippet>()
  const [selectedSnippetToUnshare, setSelectedSnippetToUnshare] = useState<Snippet>()
  const [selectedSnippetToRename, setSelectedSnippetToRename] = useState<Snippet>()
  const [selectedSnippetToDownload, setSelectedSnippetToDownload] = useState<Snippet>()
  const [selectedFolderToDelete, setSelectedFolderToDelete] = useState<SnippetFolder>()

  const snippet = snapV2.snippets[id as string]?.snippet

  // ==========================
  // Private snippets & folders
  // ==========================
  const {
    data: privateSnippetsPages,
    isSuccess,
    isLoading,
    isPlaceholderData,
    isFetching,
    isPaused,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    error: snippetsFoldersError,
  } = useSQLSnippetFoldersQuery({ projectRef, sort }, { placeholderData: keepPreviousData })

  const [subResults, setSubResults] = useState<{
    [id: string]: { snippets?: Snippet[]; isLoading: boolean }
  }>({})

  const filteredSnippets = useMemo(() => {
    const rootSnippets = privateSnippetsPages?.pages.flatMap((page) => page.contents ?? []) ?? []

    let snippetInfo = Object.values(subResults).reduce(
      (
        acc: {
          snippets: Snippet[]
          isLoading: boolean
          snippetIds: Set<string>
        },
        curr
      ) => {
        // filter out snippets that already exist
        const newSnippets = (curr.snippets ?? []).filter(
          (snippet) => !acc.snippetIds.has(snippet.id)
        )
        const newSnippetIds = new Set(newSnippets.map((snippet) => snippet.id))

        return {
          snippets: [...acc.snippets, ...newSnippets],
          isLoading: acc.isLoading || curr.isLoading,
          snippetIds: new Set<string>([...acc.snippetIds, ...newSnippetIds]),
        }
      },
      {
        snippets: rootSnippets,
        isLoading: isLoading || (isPlaceholderData && isFetching),
        snippetIds: new Set<string>(rootSnippets.map((snippet) => snippet.id)),
      }
    )

    snippetInfo.snippets = withActiveSnippet(
      snippetInfo.snippets,
      snippet,
      (s) => s.visibility === 'user' && getSnippetSource(s) !== 'logs'
    )

    return snippetInfo
  }, [privateSnippetsPages?.pages, subResults, isLoading, isPlaceholderData, isFetching, snippet])

  const privateSnippets = useMemo(
    () =>
      filteredSnippets.snippets
        ?.filter((snippet) => snippet.visibility === 'user')
        .sort((a, b) => {
          if (sort === 'name') return a.name.localeCompare(b.name)
          else return new Date(b.inserted_at).valueOf() - new Date(a.inserted_at).valueOf()
        }) ?? [],
    [filteredSnippets.snippets, sort]
  )
  const folders = useSnippetFolders(projectRef!)

  const { data: snippetCountData, error: snippetCountError } = useContentCountQuery({
    projectRef,
    type: 'sql',
  })

  useEffect(() => {
    if (snippetCountError || snippetsFoldersError) {
      toast.error(
        snippetCountError?.message || snippetsFoldersError?.message || 'Failed to load snippets'
      )
    }
  }, [snippetCountError, snippetsFoldersError])

  const numPrivateSnippets = snippetCountData?.private ?? 0

  const privateSnippetsTreeState = useMemo(
    () =>
      folders.length === 0 && privateSnippets.length === 0
        ? [ROOT_NODE]
        : formatFolderResponseForTreeView({ folders, contents: privateSnippets }),
    [folders, privateSnippets]
  )

  const privateSnippetsTreeNodeIds = useMemo(
    () => new Set(privateSnippetsTreeState.map((node) => node.id.toString())),
    [privateSnippetsTreeState]
  )

  const privateSnippetsLastItemIds = useMemo(
    () => getLastItemIds(privateSnippetsTreeState),
    [privateSnippetsTreeState]
  )

  // =================
  // Favorite snippets
  // =================
  const {
    data: favoriteSqlSnippetsData,
    isPending: isLoadingFavoriteSqlSnippets,
    hasNextPage: hasMoreFavoriteSqlSnippets,
    fetchNextPage: fetchNextFavoriteSqlSnippets,
    isFetchingNextPage: isFetchingMoreFavoriteSqlSnippets,
    isSuccess: isFavoriteSnippetsSuccess,
  } = useSqlSnippetsQuery(
    {
      projectRef,
      favorite: true,
      sort,
    },
    { enabled: showFavoriteSnippets, placeholderData: keepPreviousData }
  )

  const favoriteSnippets = useMemo(() => {
    const snippets = withActiveSnippet(
      favoriteSqlSnippetsData?.pages.flatMap((page) => page.contents ?? []) ?? [],
      snippet,
      (s) => !!s.favorite && getSnippetSource(s) !== 'logs'
    )

    return (
      snippets
        .map((snippet) => ({ ...snippet, folder_id: undefined }))
        .sort((a, b) => {
          if (sort === 'name') return a.name.localeCompare(b.name)
          else return new Date(b.inserted_at).valueOf() - new Date(a.inserted_at).valueOf()
        }) ?? []
    )
  }, [favoriteSqlSnippetsData?.pages, snippet, sort])

  const numFavoriteSnippets = snippetCountData?.favorites ?? 0

  const favoritesTreeState = useMemo(
    () =>
      favoriteSnippets.length === 0
        ? [ROOT_NODE]
        : formatFolderResponseForTreeView({ contents: favoriteSnippets, folders: [] }),
    [favoriteSnippets]
  )

  const favoriteSnippetsLastItemIds = useMemo(
    () => getLastItemIds(favoritesTreeState),
    [favoritesTreeState]
  )

  // =================
  // Shared snippets
  // =================
  const {
    data: sharedSqlSnippetsData,
    isLoading: isLoadingSharedSqlSnippets,
    hasNextPage: hasMoreSharedSqlSnippets,
    fetchNextPage: fetchNextSharedSqlSnippets,
    isFetchingNextPage: isFetchingMoreSharedSqlSnippets,
    isSuccess: isSharedSqlSnippetsSuccess,
  } = useSqlSnippetsQuery(
    {
      projectRef,
      visibility: 'project',
      sort,
    },
    { enabled: showSharedSnippets, placeholderData: keepPreviousData }
  )

  const sharedSnippets = useMemo(() => {
    const snippets = withActiveSnippet(
      sharedSqlSnippetsData?.pages.flatMap((page) => page.contents ?? []) ?? [],
      snippet,
      (s) => s.visibility === 'project' && getSnippetSource(s) !== 'logs'
    )

    return (
      snippets.sort((a, b) => {
        if (sort === 'name') return a.name.localeCompare(b.name)
        else return new Date(b.inserted_at).valueOf() - new Date(a.inserted_at).valueOf()
      }) ?? []
    )
  }, [sharedSqlSnippetsData?.pages, snippet, sort])

  const numProjectSnippets = snippetCountData?.shared ?? 0

  const projectSnippetsTreeState = useMemo(
    () =>
      sharedSnippets.length === 0
        ? [ROOT_NODE]
        : formatFolderResponseForTreeView({ contents: sharedSnippets, folders: [] }),
    [sharedSnippets]
  )

  const projectSnippetsLastItemIds = useMemo(
    () => getLastItemIds(projectSnippetsTreeState),
    [projectSnippetsTreeState]
  )

  // The Logs section owns its own query and bubbles loaded snippets here so tab
  // cleanup treats them as live (and prunes stale ones).
  const [logsSnippetsInView, setLogsSnippetsInView] = useState<{
    snippets: Snippet[]
    isComplete: boolean
    isSettled: boolean
  }>({ snippets: [], isComplete: false, isSettled: false })

  const allSnippetsInView = useMemo(
    () => [
      ...(privateSnippetsPages?.pages.flatMap((x) => x.contents ?? []) ?? []),
      ...(sharedSqlSnippetsData?.pages.flatMap((x) => x.contents ?? []) ?? []),
      ...logsSnippetsInView.snippets,
    ],
    [privateSnippetsPages, sharedSqlSnippetsData, logsSnippetsInView.snippets]
  )

  // ==========================
  // Snippet mutations from  RQ
  // ==========================

  const { mutate: deleteContent } = useContentDeleteMutation({
    onSuccess: (data) => {
      // Update Tabs state - currently unknown how to differentiate between sql and non-sql content
      // so we're just deleting all tabs for with matching IDs
      const tabIds = data.map((id) => createTabId('sql', { id }))
      tabs.removeTabs(tabIds)
    },
    onError: (error, data) => {
      if (error.message.includes('Contents not found')) {
        postDeleteCleanup(data.ids)
      } else {
        toast.error(`Failed to delete query: ${error.message}`)
      }
    },
  })

  const { mutate: deleteFolder, isPending: isDeletingFolder } = useSQLSnippetFoldersDeleteMutation({
    onSuccess: (_, vars) => {
      toast.success('Successfully deleted folder')
      const { ids } = vars
      snapV2.removeFolder(ids[0])
      setSelectedFolderToDelete(undefined)
    },
  })

  // ===============
  // UI functions
  // ===============

  const postDeleteCleanup = (ids: string[]) => {
    // Purge the deleted snippets from dashboard history first, so that navigating
    // to the SQL editor doesn't redirect back to a deleted snippet
    clearSnippetsFromHistory(ids)

    // [Refactor] To investigate - deleting a snippet while it's open, will have it in the side nav
    // for a bit, before it gets removed (assumingly invalidated)
    setShowDeleteModal(false)
    setSelectedSnippets([])
    const existingSnippetIds = Object.keys(snapV2.snippets).filter((x) => !ids.includes(x))

    if (existingSnippetIds.length === 0) {
      void navigateToUrl(navigate, `/project/${projectRef}/sql/new`)
    } else if (ids.includes(id as string)) {
      void navigateToUrl(navigate, `/project/${projectRef}/sql/${existingSnippetIds[0]}`)
    }

    if (ids.length > 0) ids.forEach((id) => snapV2.removeSnippet(id))
  }

  const onConfirmDeleteFolder = async () => {
    if (!projectRef) return console.error('Project ref is required')
    if (selectedFolderToDelete === undefined) return console.error('No folder is selected')

    const folderSnippets = privateSnippets.filter(
      (content) => content.folder_id === selectedFolderToDelete.id
    )
    if (folderSnippets.length > 0) {
      const ids = folderSnippets.map((x) => x.id)
      deleteContent(
        { projectRef, ids },
        {
          onSuccess: () => {
            ids.forEach((id) => snapV2.removeSnippet(id))
            postDeleteCleanup(ids)
            deleteFolder({ projectRef, ids: [selectedFolderToDelete?.id] })
          },
        }
      )
    } else {
      deleteFolder({ projectRef, ids: [selectedFolderToDelete?.id] })
    }
  }

  // [Joshen] Just FYI doing a controlled state instead of letting the TreeView component doing it because
  // 1. There seems to be no way of accessing the internal state of the TreeView to retrieve the selected nodes
  // 2. The component itself doesn't handle UUID for node IDs well - trying to multi select doesn't select the expected nodes
  // We're only supporting shift clicks (not cmd/control click) - this is even with the react tree view component itself
  const onMultiSelect = (selectedId: string) => {
    // The base is always the current query thats selected
    const contentIds = privateSnippets.map((x) => x.id)
    const baseIndex = contentIds.indexOf(id as string)
    const targetIndex = contentIds.indexOf(selectedId)

    const floor = Math.min(baseIndex, targetIndex)
    const ceiling = Math.max(baseIndex, targetIndex)

    const _selectedSnippets = []
    const sameFolder = privateSnippets[floor].folder_id === privateSnippets[ceiling].folder_id

    for (let i = floor; i <= ceiling; i++) {
      if (sameFolder) {
        if (privateSnippets[i].folder_id === privateSnippets[floor].folder_id)
          _selectedSnippets.push(privateSnippets[i])
      } else {
        // [Joshen] Temp don't allow selecting across folders for now
        // _selectedSnippets.push(contents[i])
      }
    }

    setSelectedSnippets(_selectedSnippets)
  }

  // ===============
  // useEffects
  // ===============

  useEffect(() => {
    if (snippet !== undefined && isSuccess) {
      // Source is checked before visibility: a logs snippet lives in the Logs section
      // whatever its visibility, so branching on visibility first would open Private
      // (or Shared) and leave the section the snippet is actually in collapsed.
      if (getSnippetSource(snippet) === 'logs') {
        setSectionVisibility({ ...sectionVisibility, logs: true })
      } else if (snippet.visibility === 'project') {
        setSectionVisibility({ ...sectionVisibility, shared: true })
      } else if (snippet.visibility === 'user') {
        setSectionVisibility({ ...sectionVisibility, private: true })
      }
      if (
        snippet.folder_id &&
        !expandedFolderIds.includes(snippet.folder_id) &&
        privateSnippetsTreeNodeIds.has(snippet.folder_id)
      ) {
        setExpandedFolderIds([...expandedFolderIds, snippet.folder_id])
      }
    }
  }, [snippet, sort, isSuccess])

  useEffect(() => {
    // Unselect all snippets whenever opening another snippet
    setSelectedSnippets([])
  }, [id])

  useEffect(() => {
    if (projectRef && privateSnippetsPages?.pages) {
      privateSnippetsPages.pages.forEach((page) => {
        page.contents?.forEach((snippet) => {
          snapV2.addSnippet({ projectRef, snippet })
        })
        page.folders?.forEach((folder) => snapV2.addFolder({ projectRef, folder }))
      })
    }
  }, [projectRef, privateSnippetsPages?.pages])

  useEffect(() => {
    if (projectRef === undefined || !isFavoriteSnippetsSuccess) return

    favoriteSqlSnippetsData.pages.forEach((page) => {
      page.contents?.forEach((snippet) => {
        snapV2.addSnippet({ projectRef, snippet })
      })
    })
  }, [projectRef, favoriteSqlSnippetsData?.pages])

  useEffect(() => {
    if (projectRef === undefined || !isSharedSqlSnippetsSuccess) return

    sharedSqlSnippetsData.pages.forEach((page) => {
      page.contents?.forEach((snippet) => {
        snapV2.addSnippet({ projectRef, snippet })
      })
    })
  }, [projectRef, sharedSqlSnippetsData?.pages])

  const sqlEditorTabsCleanup = useSqlEditorTabsCleanup()
  useEffect(() => {
    // Logs tabs are only prunable once every logs page has been fetched — until then
    // the list is partial and a tab whose snippet sits on an unfetched page would be
    // pruned as stale, so they're preserved instead.
    if (
      canPruneSqlTabs({
        isListSuccess: isSuccess,
        isListFetching: isFetching,
        isListPaused: isPaused,
        isLogsSectionVisible: canShowLogsSection,
        isLogsSettled: logsSnippetsInView.isSettled,
      })
    ) {
      sqlEditorTabsCleanup({
        snippets: allSnippetsInView,
        canPruneLogsTabs: canShowLogsSection && logsSnippetsInView.isComplete,
      })
    }
  }, [
    allSnippetsInView,
    isSuccess,
    isFetching,
    isPaused,
    canShowLogsSection,
    logsSnippetsInView.isComplete,
    logsSnippetsInView.isSettled,
    sqlEditorTabsCleanup,
  ])

  return (
    <>
      <InnerSideMenuSeparator />
      {IS_PLATFORM && (
        <>
          <InnerSideMenuCollapsible
            className="px-0"
            open={showSharedSnippets}
            onOpenChange={(value) => {
              setSectionVisibility({
                ...(sectionVisibility ?? DEFAULT_SECTION_STATE),
                shared: value,
              })
            }}
          >
            <InnerSideMenuCollapsibleTrigger
              title={`Shared ${numProjectSnippets > 0 ? ` (${numProjectSnippets})` : ''}`}
            />
            <InnerSideMenuCollapsibleContent className="group-data-open:pt-2">
              {isLoadingSharedSqlSnippets ? (
                <SQLEditorLoadingSnippets />
              ) : sharedSnippets.length === 0 ? (
                <InnerSideBarEmptyPanel
                  className="mx-2"
                  title="No shared queries"
                  description="Share queries with your team by right-clicking on the query."
                />
              ) : (
                <TreeView
                  data={projectSnippetsTreeState}
                  aria-label="project-level-snippets"
                  nodeRenderer={({ element, ...props }) => {
                    const isOpened = Object.values(tabs.tabsMap).some(
                      (tab) => tab.metadata?.sqlId === element.metadata?.id
                    )
                    const tabId = createTabId('sql', {
                      id: element?.metadata?.id as unknown as Snippet['id'],
                    })
                    const isPreview = tabs.previewTabId === tabId
                    const isActive = !isPreview && element.metadata?.id === id
                    const isSelected = selectedSnippets.some((x) => x.id === element.metadata?.id)

                    return (
                      <SQLEditorTreeViewItem
                        {...props}
                        isOpened={isOpened && !isPreview}
                        isSelected={isActive || isSelected}
                        isPreview={isPreview}
                        onDoubleClick={(e) => {
                          e.preventDefault()
                          tabs.makeTabPermanent(tabId)
                        }}
                        element={element}
                        onSelectDelete={() => {
                          setShowDeleteModal(true)
                          setSelectedSnippets([element.metadata as unknown as Snippet])
                        }}
                        onSelectRename={() => {
                          setSelectedSnippetToRename(element.metadata as Snippet)
                        }}
                        onSelectDownload={() => {
                          setSelectedSnippetToDownload(element.metadata as Snippet)
                        }}
                        onSelectUnshare={() => {
                          setSelectedSnippetToUnshare(element.metadata as Snippet)
                        }}
                        isLastItem={projectSnippetsLastItemIds.has(element.id as string)}
                        hasNextPage={hasMoreSharedSqlSnippets}
                        fetchNextPage={fetchNextSharedSqlSnippets}
                        isFetchingNextPage={isFetchingMoreSharedSqlSnippets}
                      />
                    )
                  }}
                />
              )}
            </InnerSideMenuCollapsibleContent>
          </InnerSideMenuCollapsible>

          <InnerSideMenuSeparator />

          <InnerSideMenuCollapsible
            className="px-0"
            open={showFavoriteSnippets}
            onOpenChange={(value) => {
              setSectionVisibility({
                ...(sectionVisibility ?? DEFAULT_SECTION_STATE),
                favorite: value,
              })
            }}
          >
            <InnerSideMenuCollapsibleTrigger
              title={`Favorites ${numFavoriteSnippets > 0 ? ` (${numFavoriteSnippets})` : ''}`}
            />
            <InnerSideMenuCollapsibleContent className="group-data-open:pt-2">
              {isLoadingFavoriteSqlSnippets ? (
                <SQLEditorLoadingSnippets />
              ) : favoriteSnippets.length === 0 ? (
                <InnerSideBarEmptyPanel
                  title="No favorite queries"
                  className="mx-2 px-3"
                  description={
                    <>
                      Save a query to favorites for easy accessibility by clicking the{' '}
                      <HeartIcon size={12} className="inline-block relative align-center -top-px" />{' '}
                      icon.
                    </>
                  }
                />
              ) : (
                <TreeView
                  data={favoritesTreeState}
                  aria-label="favorite-snippets"
                  nodeRenderer={({ element, ...props }) => {
                    const isOpened = Object.values(tabs.tabsMap).some(
                      (tab) => tab.metadata?.sqlId === element.metadata?.id
                    )
                    const tabId = createTabId('sql', {
                      id: element?.metadata?.id as unknown as Snippet['id'],
                    })
                    const isPreview = tabs.previewTabId === tabId
                    const isActive = !isPreview && element.metadata?.id === id
                    const isSelected = selectedSnippets.some((x) => x.id === element.metadata?.id)

                    return (
                      <SQLEditorTreeViewItem
                        {...props}
                        isSelected={isActive || isSelected}
                        isOpened={isOpened && !isPreview}
                        isPreview={isPreview}
                        onDoubleClick={(e) => {
                          e.preventDefault()
                          tabs.makeTabPermanent(tabId)
                        }}
                        element={element}
                        onSelectDelete={() => {
                          setShowDeleteModal(true)
                          setSelectedSnippets([element.metadata as unknown as Snippet])
                        }}
                        onSelectRename={() => {
                          setSelectedSnippetToRename(element.metadata as Snippet)
                        }}
                        onSelectDownload={() => {
                          setSelectedSnippetToDownload(element.metadata as Snippet)
                        }}
                        onSelectShare={() => setSelectedSnippetToShare(element.metadata as Snippet)}
                        onSelectUnshare={() => {
                          setSelectedSnippetToUnshare(element.metadata as Snippet)
                        }}
                        isLastItem={favoriteSnippetsLastItemIds.has(element.id as string)}
                        hasNextPage={hasMoreFavoriteSqlSnippets}
                        fetchNextPage={fetchNextFavoriteSqlSnippets}
                        isFetchingNextPage={isFetchingMoreFavoriteSqlSnippets}
                      />
                    )
                  }}
                />
              )}
            </InnerSideMenuCollapsibleContent>
          </InnerSideMenuCollapsible>

          <InnerSideMenuSeparator />
        </>
      )}
      <InnerSideMenuCollapsible
        open={showPrivateSnippets}
        onOpenChange={(value) => {
          setSectionVisibility({ ...(sectionVisibility ?? DEFAULT_SECTION_STATE), private: value })
        }}
        className="px-0"
      >
        <InnerSideMenuCollapsibleTrigger
          title={`PRIVATE
            ${numPrivateSnippets > 0 ? ` (${numPrivateSnippets})` : ''}`}
        />
        <InnerSideMenuCollapsibleContent className="group-data-open:pt-2">
          {isLoading ? (
            <EditorMenuListSkeleton />
          ) : folders.length === 0 && privateSnippets.length === 0 ? (
            <EmptyPrivateQueriesPanel />
          ) : (
            <TreeView
              multiSelect
              togglableSelect
              clickAction="EXCLUSIVE_SELECT"
              data={privateSnippetsTreeState}
              selectedIds={selectedSnippets.map((x) => x.id)}
              aria-label="private-snippets"
              onExpand={(props) => {
                const folderId = props.element.id.toString()
                if (props.isExpanded && !expandedFolderIds.includes(folderId)) {
                  setExpandedFolderIds([...expandedFolderIds, folderId])
                }
                if (!props.isExpanded && expandedFolderIds.includes(folderId)) {
                  setExpandedFolderIds(expandedFolderIds.filter((x) => x !== folderId))
                }
              }}
              expandedIds={expandedFolderIds}
              nodeRenderer={({ element, ...props }) => {
                const isOpened = Object.values(tabs.tabsMap).some(
                  (tab) => tab.metadata?.sqlId === element.metadata?.id
                )
                const tabId = createTabId('sql', {
                  id: element?.metadata?.id as unknown as Snippet['id'],
                })
                const isPreview = tabs.previewTabId === tabId
                const isActive = !isPreview && element.metadata?.id === id
                const isSelected = selectedSnippets.some((x) => x.id === element.metadata?.id)

                return (
                  <SQLEditorTreeViewItem
                    {...props}
                    element={element}
                    isOpened={isOpened && !isPreview}
                    isSelected={isActive || isSelected}
                    isPreview={isPreview}
                    isMultiSelected={selectedSnippets.length > 1}
                    isLastItem={privateSnippetsLastItemIds.has(element.id as string)}
                    status={props.isBranch ? snapV2.folders[element.id].status : 'idle'}
                    onMultiSelect={onMultiSelect}
                    onSelectCreate={() => {
                      if (profile && project) {
                        const snippet = createSqlSnippetSkeletonV2({
                          name: generateSnippetTitle(),
                          owner_id: profile?.id,
                          project_id: project?.id,
                          folder_id: element.id as string,
                          sql: '',
                        })
                        snapV2.addSnippet({ projectRef: project.ref, snippet })
                        void navigateToUrl(navigate, `/project/${projectRef}/sql/${snippet.id}`)
                      }
                    }}
                    onSelectDelete={() => {
                      if (props.isBranch) {
                        setSelectedFolderToDelete(element.metadata as SnippetFolder)
                      } else {
                        setShowDeleteModal(true)
                        if (selectedSnippets.length === 0) {
                          setSelectedSnippets([element.metadata as unknown as Snippet])
                        }
                      }
                    }}
                    onSelectRename={() => {
                      if (props.isBranch) {
                        snapV2.editFolder(element.id as string)
                      } else {
                        setSelectedSnippetToRename(element.metadata as Snippet)
                      }
                    }}
                    onSelectMove={() => {
                      setShowMoveModal(true)
                      if (selectedSnippets.length === 0) {
                        setSelectedSnippets([element.metadata as Snippet])
                      }
                    }}
                    onSelectDownload={() =>
                      setSelectedSnippetToDownload(element.metadata as Snippet)
                    }
                    onSelectShare={() => setSelectedSnippetToShare(element.metadata as Snippet)}
                    onEditSave={(name: string) => {
                      // [Joshen] Inline editing only for folders for now
                      const folderId = element.id as string
                      if (name.length === 0 && isNewFolder(snapV2.folders[folderId]?.status)) {
                        snapV2.removeFolder(folderId)
                      } else if (name.length > 0) {
                        snapV2.saveFolder({ id: folderId, name })
                      }
                    }}
                    hasNextPage={hasNextPage}
                    fetchNextPage={fetchNextPage}
                    isFetchingNextPage={isFetchingNextPage}
                    sort={sort}
                    onFolderContentsChange={({ isLoading, snippets }) => {
                      setSubResults((prev) => ({
                        ...prev,
                        [element.id as string]: { snippets, isLoading },
                      }))
                    }}
                    onDoubleClick={(e) => {
                      e.preventDefault()
                      tabs.makeTabPermanent(tabId)
                    }}
                  />
                )
              }}
            />
          )}
        </InnerSideMenuCollapsibleContent>
      </InnerSideMenuCollapsible>

      <InnerSideMenuSeparator />

      {canShowLogsSection && (
        <>
          <LogsSnippetsSection
            open={showLogsSnippets}
            onOpenChange={(value) =>
              setSectionVisibility({ ...(sectionVisibility ?? DEFAULT_SECTION_STATE), logs: value })
            }
            sort={sort}
            activeSnippet={snippet}
            selectedSnippetIds={selectedSnippets.map((x) => x.id)}
            onSnippetsLoaded={setLogsSnippetsInView}
            onSelectDelete={(snippet) => {
              setShowDeleteModal(true)
              setSelectedSnippets([snippet])
            }}
            onSelectRename={(snippet) => {
              setSelectedSnippetToRename(snippet)
            }}
          />

          <InnerSideMenuSeparator />
        </>
      )}

      <ReferenceSnippetsSection />

      <InnerSideMenuSeparator />

      <RenameQueryModal
        snippet={selectedSnippetToRename}
        visible={!!selectedSnippetToRename}
        onCancel={() => setSelectedSnippetToRename(undefined)}
        onComplete={() => setSelectedSnippetToRename(undefined)}
      />

      <MoveQueryModal
        snippets={selectedSnippets}
        visible={showMoveModal}
        onClose={() => {
          setShowMoveModal(false)
          setSelectedSnippets([])
        }}
      />

      <DownloadSnippetModal
        id={selectedSnippetToDownload?.id ?? ''}
        open={selectedSnippetToDownload !== undefined}
        onOpenChange={() => setSelectedSnippetToDownload(undefined)}
      />

      <ShareSnippetModal
        snippet={selectedSnippetToShare}
        onClose={() => setSelectedSnippetToShare(undefined)}
        onSuccess={() => setSectionVisibility({ ...sectionVisibility, shared: true })}
      />

      <UnshareSnippetModal
        snippet={selectedSnippetToUnshare}
        onClose={() => setSelectedSnippetToUnshare(undefined)}
        onSuccess={() => setSectionVisibility({ ...sectionVisibility, private: true })}
      />

      <DeleteSnippetsModal
        visible={showDeleteModal}
        snippets={selectedSnippets}
        onClose={() => {
          setShowDeleteModal(false)
          setSelectedSnippets([])
        }}
      />

      <ConfirmationModal
        size="small"
        title="Confirm to delete folder"
        confirmLabel="Delete folder"
        confirmLabelLoading="Deleting folder"
        loading={isDeletingFolder}
        visible={selectedFolderToDelete !== undefined}
        variant="destructive"
        onCancel={() => setSelectedFolderToDelete(undefined)}
        onConfirm={onConfirmDeleteFolder}
        alert={{
          title: 'This action cannot be undone',
          description:
            'All SQL snippets within the folder will be permanently removed, and cannot be recovered.',
        }}
      >
        <p className="text-sm">
          Are you sure you want to delete the folder '{selectedFolderToDelete?.name}'?
        </p>
      </ConfirmationModal>
    </>
  )
}
