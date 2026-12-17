import type { ExplorerSnippetFolder } from './useExplorerSnippetFolders'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'

export type ExplorerSnippetRow =
  | { kind: 'folder'; folder: ExplorerSnippetFolder }
  | { kind: 'snippet'; snippet: SnippetWithContent; isNested: boolean }
  | { kind: 'empty-folder'; folderId: string }

export const getSnippetRowKey = (row: ExplorerSnippetRow) => {
  if (row.kind === 'folder') return `folder-${row.folder.folder.id}`
  if (row.kind === 'empty-folder') return `empty-${row.folderId}`
  return `snippet-${row.snippet.id}`
}

/**
 * Folders first, each followed by its snippets when open, then the snippets outside any
 * folder. The flat list also returns foldered snippets; they show only under their folder.
 */
export const buildSnippetRows = ({
  folders,
  snippets,
}: {
  folders: ExplorerSnippetFolder[]
  snippets: SnippetWithContent[]
}): ExplorerSnippetRow[] => {
  const rows: ExplorerSnippetRow[] = []

  for (const folder of folders) {
    rows.push({ kind: 'folder', folder })
    if (!folder.isExpanded || folder.isLoading) continue
    if (folder.snippets.length === 0) {
      rows.push({ kind: 'empty-folder', folderId: folder.folder.id })
      continue
    }
    for (const snippet of folder.snippets) rows.push({ kind: 'snippet', snippet, isNested: true })
  }

  for (const snippet of snippets) {
    if (!snippet.folder_id) rows.push({ kind: 'snippet', snippet, isNested: false })
  }

  return rows
}
