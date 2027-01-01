import { useNavigate } from '@tanstack/react-router'
import { useDebounce } from '@uidotdev/usehooks'
import { useParams } from 'common'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from 'ui'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { useCreateNotebook } from './hooks'
import { createLogCellSkeleton, createQueryCellSkeleton } from './utils'
import { getNotebook } from '@/data/content/notebooks/notebook-query'
import { useNotebooksInfiniteQuery } from '@/data/content/notebooks/notebooks-infinite-query'
import { type QuerySourceBinding } from '@/data/query-sources/query-source-registry'
import { useNotebooksStateSnapshot } from '@/state/notebooks/notebooks-state'

export interface AddToNotebookMenuItemsProps {
  query: { title: string; sql: string }
  /** Adds a log cell when the query targets logs. Defaults to a database cell. */
  source?: QuerySourceBinding
}

/** Dropdown menu items that copy a query into an existing or a new notebook. */
export const AddToNotebookMenuItems = ({ query, source }: AddToNotebookMenuItemsProps) => {
  const navigate = useNavigate()
  const { ref } = useParams()
  const { createNotebook } = useCreateNotebook()
  const notebooksSnap = useNotebooksStateSnapshot()

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)

  const { data: notebooksData, isPending } = useNotebooksInfiniteQuery({
    projectRef: ref,
    limit: 100,
    name: search.length === 0 ? search : debouncedSearch,
  })
  const notebooks = useMemo(
    () => notebooksData?.pages.flatMap((page) => page.content) ?? [],
    [notebooksData?.pages]
  )

  const createCell = () =>
    source?._tag === 'logs'
      ? createLogCellSkeleton({ ...query, time_range: source.time_range })
      : createQueryCellSkeleton(query)

  const onAddToNewNotebook = () => {
    createNotebook({
      cells: [createCell()],
    })
  }

  const onAddToExistingNotebook = async (notebookId: string) => {
    if (!ref) return
    try {
      if (!notebooksSnap.notebooks[notebookId]?.notebook.content) {
        const notebook = await getNotebook({ projectRef: ref, id: notebookId })
        notebooksSnap.setNotebook({ projectRef: ref, notebook })
      }

      notebooksSnap.insertCellAfter({
        id: notebookId,
        cell: createCell(),
      })
      notebooksSnap.requestScrollToBottom(notebookId)

      void navigate({
        to: '/project/$ref/explorer/notebook/$id',
        params: { ref, id: notebookId },
      })
    } catch (error) {
      toast.error('Failed to add query to notebook')
    }
  }

  return (
    <>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>Add to existing notebook</DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="p-0">
          <Command shouldFilter={false}>
            <CommandInput
              autoFocus
              placeholder="Search notebooks..."
              className="text-xs"
              value={search}
              onValueChange={setSearch}
            />
            <CommandList>
              <CommandGroup>
                {isPending && (
                  <div className="flex flex-col p-1 gap-y-1">
                    <ShimmeringLoader />
                    <ShimmeringLoader className="w-3/4" />
                  </div>
                )}
                {!isPending && notebooks.length === 0 && (
                  <p className="text-xs text-center text-foreground-lighter py-3">
                    No notebooks found
                  </p>
                )}
                {notebooks.map((notebook) => (
                  <CommandItem
                    key={notebook.id}
                    value={notebook.id}
                    className="cursor-pointer"
                    onSelect={() => onAddToExistingNotebook(notebook.id)}
                  >
                    {notebook.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
      <DropdownMenuItem onClick={onAddToNewNotebook}>Add to new notebook</DropdownMenuItem>
    </>
  )
}
