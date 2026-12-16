import { SaveIcon } from 'lucide-react'
import { type PropsWithChildren } from 'react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'ui'

import { AddToNotebookMenuItems, type AddToNotebookMenuItemsProps } from './AddToNotebookMenuItems'
import { ExplorerToolbarAction } from './ExplorerToolbar'

interface SaveQueryDropdownProps extends AddToNotebookMenuItemsProps {
  /** Offers saving the query as a SQL snippet. Omit where the query can't become one. */
  onSaveAsSnippet?: () => void
}

export const SaveQueryDropdown = ({
  children,
  query,
  source,
  onSaveAsSnippet,
}: PropsWithChildren<SaveQueryDropdownProps>) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      {children ?? (
        <ExplorerToolbarAction
          aria-label="Save query"
          icon={<SaveIcon size={16} strokeWidth={2} />}
          tooltip="Save query"
        />
      )}
    </DropdownMenuTrigger>
    <DropdownMenuContent className="w-48" align="end">
      {onSaveAsSnippet && (
        <>
          <DropdownMenuItem onClick={onSaveAsSnippet}>Save as snippet</DropdownMenuItem>
          <DropdownMenuSeparator />
        </>
      )}
      <AddToNotebookMenuItems query={query} source={source} />
    </DropdownMenuContent>
  </DropdownMenu>
)
