import { queryOptions, useQueries } from '@tanstack/react-query'
import { useParams } from 'common'
import { useCallback, useEffect, useEffectEvent, useMemo, useState } from 'react'

import { contentKeys } from '@/data/content/keys'
import { getSQLSnippetFolderContents } from '@/data/content/sql-folder-contents-query'
import {
  useSQLSnippetFoldersQuery,
  type SnippetFolder,
  type SnippetWithContent,
} from '@/data/content/sql-folders-query'
import type { FolderStatus } from '@/state/sql-editor/sql-editor-lifecycle'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

/**
 * Every snippet in a folder, across pages. The sidebar lists a folder's snippets in one go
 * when it opens, and deleting a folder needs all of their ids.
 */
export const snippetFolderSnippetsQueryOptions = ({
  projectRef,
  folderId,
}: {
  projectRef: string | undefined
  folderId: string
}) =>
  queryOptions({
    // Its own key under the folder's: the folder's paged query caches a different shape
    queryKey: [...contentKeys.folderContents(projectRef, folderId), 'all'],
    queryFn: async ({ signal }) => {
      const snippets: SnippetWithContent[] = []
      let cursor: string | undefined
      do {
        const page = await getSQLSnippetFolderContents({ projectRef, folderId, cursor }, signal)
        snippets.push(...(page.contents as SnippetWithContent[]))
        cursor = page.cursor ?? undefined
      } while (cursor)
      return snippets
    },
    enabled: projectRef !== undefined,
  })

const combineFolderContents = (
  results: Array<{ isPending: boolean; data: SnippetWithContent[] | undefined }>
) => results.map(({ isPending, data }) => ({ isPending, data }))

export type ExplorerSnippetFolder = {
  folder: SnippetFolder
  status: FolderStatus
  isExpanded: boolean
  isLoading: boolean
  snippets: SnippetWithContent[]
}

/**
 * The current user's snippet folders (private and one level deep, as in the SQL Editor), with
 * the snippets of each open folder. Folders are also loaded into the SQL Editor store, which
 * the move dialog reads and inline renames save through.
 */
export const useExplorerSnippetFolders = ({
  enabled,
  activeFolderId,
}: {
  enabled: boolean
  /** The folder of the snippet on screen, opened so the snippet stays visible. */
  activeFolderId: string | null | undefined
}) => {
  const { ref: projectRef } = useParams()
  const snapV2 = useSqlEditorV2StateSnapshot()
  const [expandedIds, setExpandedIds] = useState<string[]>([])

  const { data, isPending } = useSQLSnippetFoldersQuery({ projectRef }, { enabled })
  const queriedFolders = useMemo(
    () =>
      (data?.pages.flatMap((page) => page.folders ?? []) ?? []).sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    [data?.pages]
  )

  const addFoldersToStore = useEffectEvent((folders: SnippetFolder[]) => {
    if (projectRef === undefined) return
    folders.forEach((folder) => snapV2.addFolder({ projectRef, folder }))
  })

  useEffect(() => {
    if (!activeFolderId) return
    setExpandedIds((ids) => (ids.includes(activeFolderId) ? ids : [...ids, activeFolderId]))
  }, [activeFolderId])

  const contents = useQueries({
    queries: expandedIds.map((folderId) => ({
      ...snippetFolderSnippetsQueryOptions({ projectRef, folderId }),
      enabled: enabled && projectRef !== undefined,
    })),
    combine: combineFolderContents,
  })

  const folders = useMemo<ExplorerSnippetFolder[]>(
    () =>
      queriedFolders.map((folder) => {
        const expandedIndex = expandedIds.indexOf(folder.id)
        const query = expandedIndex === -1 ? undefined : contents[expandedIndex]
        // The store holds the name being edited or saved before the list refetches
        const storeFolder = snapV2.folders[folder.id]
        return {
          folder: storeFolder?.folder ?? folder,
          status: storeFolder?.status ?? 'idle',
          isExpanded: expandedIndex !== -1,
          isLoading: query?.isPending ?? false,
          snippets: query?.data ?? [],
        }
      }),
    [queriedFolders, expandedIds, contents, snapV2.folders]
  )

  const toggleFolder = useCallback((folderId: string) => {
    setExpandedIds((ids) =>
      ids.includes(folderId) ? ids.filter((id) => id !== folderId) : [...ids, folderId]
    )
  }, [])

  useEffect(() => {
    addFoldersToStore(queriedFolders)
  }, [queriedFolders])

  return useMemo(
    () => ({ folders, isLoading: enabled && isPending, toggleFolder }),
    [folders, enabled, isPending, toggleFolder]
  )
}
