import { describe, expect, it } from 'vitest'

import { buildSnippetRows } from './ExplorerNavSnippets.utils'
import type { ExplorerSnippetFolder } from './useExplorerSnippetFolders'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'

const snippet = (id: string, folderId: string | null = null) =>
  ({ id, name: id, folder_id: folderId, visibility: 'user' }) as unknown as SnippetWithContent

const folder = (
  id: string,
  overrides: Partial<Omit<ExplorerSnippetFolder, 'folder'>> = {}
): ExplorerSnippetFolder => ({
  folder: { id, name: id, owner_id: 1, project_id: 1, parent_id: null },
  status: 'idle',
  isExpanded: false,
  isLoading: false,
  snippets: [],
  ...overrides,
})

const describeRows = (rows: ReturnType<typeof buildSnippetRows>) =>
  rows.map((row) => {
    if (row.kind === 'folder') return `folder:${row.folder.folder.id}`
    if (row.kind === 'empty-folder') return `empty:${row.folderId}`
    return `${row.isNested ? '  ' : ''}snippet:${row.snippet.id}`
  })

describe('buildSnippetRows', () => {
  it('shows a foldered snippet only under its open folder, not again at the root', () => {
    const rows = buildSnippetRows({
      folders: [folder('reports', { isExpanded: true, snippets: [snippet('weekly', 'reports')] })],
      // The flat list returns foldered snippets alongside root ones
      snippets: [snippet('weekly', 'reports'), snippet('scratch')],
    })

    expect(describeRows(rows)).toEqual(['folder:reports', '  snippet:weekly', 'snippet:scratch'])
  })

  it('keeps a closed folder’s snippets out of the list', () => {
    const rows = buildSnippetRows({
      folders: [folder('reports', { snippets: [snippet('weekly', 'reports')] })],
      snippets: [snippet('weekly', 'reports')],
    })

    expect(describeRows(rows)).toEqual(['folder:reports'])
  })

  it('says an open folder is empty once it has loaded, not while it loads', () => {
    const loading = buildSnippetRows({
      folders: [folder('admin', { isExpanded: true, isLoading: true })],
      snippets: [],
    })
    const loaded = buildSnippetRows({
      folders: [folder('admin', { isExpanded: true })],
      snippets: [],
    })

    expect(describeRows(loading)).toEqual(['folder:admin'])
    expect(describeRows(loaded)).toEqual(['folder:admin', 'empty:admin'])
  })
})
