import { cn } from 'ui'

import { NESTED_ROW_PADDING } from './ExplorerLayout.constants'
import { ExplorerNavSnippetFolder } from './ExplorerNavSnippetFolder'
import { ExplorerNavSnippetItem, type ExplorerNavSnippetItemProps } from './ExplorerNavSnippetItem'
import type { ExplorerSnippetRow } from './ExplorerNavSnippets.utils'
import type { RowComponentBaseProps } from '@/components/ui/InfiniteList'
import type { SnippetFolder } from '@/data/content/sql-folders-query'

type ExplorerNavSnippetRowProps = RowComponentBaseProps<ExplorerSnippetRow> &
  Omit<ExplorerNavSnippetItemProps, keyof RowComponentBaseProps<unknown> | 'isNested'> & {
    onToggleFolder: (folderId: string) => void
    onSelectRenameFolder: (folder: SnippetFolder) => void
    onSelectDeleteFolder: (folder: SnippetFolder) => void
    onRenameFolder: (folder: SnippetFolder, name: string) => void
  }

/** One row of the Snippets list: a folder, a snippet, or an open folder's empty note. */
export const ExplorerNavSnippetRow = ({
  item: row,
  index,
  style,
  onToggleFolder,
  onSelectRenameFolder,
  onSelectDeleteFolder,
  onRenameFolder,
  ...snippetProps
}: ExplorerNavSnippetRowProps) => {
  if (row.kind === 'folder') {
    const { folder } = row.folder
    return (
      <ExplorerNavSnippetFolder
        folder={row.folder}
        style={style}
        onToggle={() => onToggleFolder(folder.id)}
        onSelectRename={() => onSelectRenameFolder(folder)}
        onSelectDelete={() => onSelectDeleteFolder(folder)}
        onRename={(name) => onRenameFolder(folder, name)}
      />
    )
  }

  if (row.kind === 'empty-folder') {
    return (
      <p
        className={cn('flex h-7 items-center text-xs text-foreground-lighter', NESTED_ROW_PADDING)}
        style={style}
      >
        No snippets
      </p>
    )
  }

  return (
    <ExplorerNavSnippetItem
      {...snippetProps}
      item={row.snippet}
      index={index}
      style={style}
      isNested={row.isNested}
    />
  )
}
