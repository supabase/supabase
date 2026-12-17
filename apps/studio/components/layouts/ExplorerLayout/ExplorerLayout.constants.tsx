import { FileCodeIcon, MessageSquareIcon, NotebookTextIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { type ComponentType, type PropsWithChildren } from 'react'
import { cn } from 'ui'
import { InnerSideBarFilters, InnerSideBarFilterSearchInput } from 'ui-patterns/InnerSideMenu'

export type ExplorerResourceType = 'snippet' | 'notebook' | 'chat'

export type SnippetFilter = 'all' | 'private' | 'shared' | 'favorite'

export const SNIPPET_FILTERS: Array<{ value: SnippetFilter; label: string; emptyLabel: string }> = [
  { value: 'all', label: 'All snippets', emptyLabel: 'No snippets saved yet' },
  { value: 'private', label: 'Private', emptyLabel: 'No private snippets' },
  { value: 'shared', label: 'Shared', emptyLabel: 'No shared snippets' },
  { value: 'favorite', label: 'Favorites', emptyLabel: 'No favorite snippets' },
]

export const LEVEL_OFFSET = 8
export const LEVEL_TRANSITION = { duration: 0.09, ease: 'easeOut' } as const

export const EXPLORER_SECTIONS: Array<{
  type: ExplorerResourceType
  label: string
  icon: ComponentType<{ size?: number; className?: string }>
  searchPlaceholder: string
}> = [
  { type: 'snippet', label: 'Snippets', icon: FileCodeIcon, searchPlaceholder: 'Search snippets' },
  {
    type: 'notebook',
    label: 'Notebooks',
    icon: NotebookTextIcon,
    searchPlaceholder: 'Search notebooks',
  },
  { type: 'chat', label: 'Chats', icon: MessageSquareIcon, searchPlaceholder: 'Search chats' },
]

export const rowClassName = (isActive: boolean) =>
  cn(
    'group relative flex h-7 w-full items-center gap-2 rounded-md pl-2 pr-2 text-sm',
    isActive
      ? 'bg-selection text-foreground'
      : 'text-foreground-light hover:bg-surface-200 hover:text-foreground'
  )

/** A folder row's padding, chevron and gap, so a nested row's icon sits under the folder's. */
export const NESTED_ROW_PADDING = 'pl-[30px]'

export const ExplorerNavResourceWrapper = ({
  type,
  label,
  className,
  children,
  search,
  setSearch,
}: PropsWithChildren<{
  type: ExplorerResourceType
  label?: string
  className?: string
  search?: string
  setSearch: (value: string) => void
}>) => {
  const searchPlaceholder = EXPLORER_SECTIONS.find((x) => x.type === type)?.searchPlaceholder

  return (
    <motion.div
      role="group"
      aria-label={label}
      initial={{ opacity: 0, x: LEVEL_OFFSET }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: LEVEL_OFFSET }}
      transition={LEVEL_TRANSITION}
      className={cn('absolute inset-0 flex flex-col', className)}
    >
      <div className="px-3 pt-3">
        <span id="explorer-sidebar-search-label" className="sr-only">
          {searchPlaceholder}
        </span>
        <InnerSideBarFilters className="w-full gap-0 p-0">
          <InnerSideBarFilterSearchInput
            name="explorer-sidebar-search"
            value={search}
            placeholder={searchPlaceholder}
            aria-labelledby="explorer-sidebar-search-label"
            onChange={(event) => setSearch(event.target.value)}
          />
        </InnerSideBarFilters>
      </div>
      {children}
    </motion.div>
  )
}
