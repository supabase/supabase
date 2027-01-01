import { SaveIcon } from 'lucide-react'
import { type PropsWithChildren } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from 'ui'

import { AddToNotebookMenuItems, type AddToNotebookMenuItemsProps } from './AddToNotebookMenuItems'
import { ExplorerToolbarAction } from './ExplorerToolbar'

export const SaveQueryDropdown = ({
  children,
  query,
  source,
}: PropsWithChildren<AddToNotebookMenuItemsProps>) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      {children ?? (
        <ExplorerToolbarAction icon={<SaveIcon size={16} strokeWidth={2} />} tooltip="Save query" />
      )}
    </DropdownMenuTrigger>
    <DropdownMenuContent className="w-48" align="end">
      <AddToNotebookMenuItems query={query} source={source} />
    </DropdownMenuContent>
  </DropdownMenu>
)
