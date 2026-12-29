import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { IS_PLATFORM, useParams } from 'common'
import { CheckIcon, CodeIcon, PlusIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import {
  Button,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogSection,
  DialogSectionSeparator,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  ScrollArea,
} from 'ui'
import * as z from 'zod'

import { getSqlSnippetById } from '@/data/content/content-id-query'
import { useContentUpsertMutation } from '@/data/content/content-upsert-mutation'
import { useSQLSnippetFolderCreateMutation } from '@/data/content/sql-folder-create-mutation'
import { Snippet } from '@/data/content/sql-folders-query'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'
import { getErrorMessage } from '@/lib/get-error-message'
import { navigateToUrl } from '@/lib/navigation'
import { useTrack } from '@/lib/telemetry/track'
import { useSnippetFolders, useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

interface MoveQueryModalProps {
  visible: boolean
  snippets?: Snippet[]
  onClose: () => void
}

/**
 * [Joshen] Just FYI react-accessible-tree-view doesn't support drag and drop for moving
 * files out of the box and we'll need to figure out a way to support this ideal UX. Same
 * thing for the Storage Explorer actually. So this is just a temporary UX till we can figure
 * out drag and drop that works nicely with the tree view. React beautiful dnd unfortunately
 * doesn't support drag drop into a folder kind of UX.
 */

export const MoveQueryModal = ({ visible, snippets: selection, onClose }: MoveQueryModalProps) => {
  const { ref } = useParams()
  const snapV2 = useSqlEditorV2StateSnapshot()
  const tabsSnap = useTabsStateSnapshot()
  const navigate = useNavigate()
  const track = useTrack()

  const [open, setOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<string>()

  const [failedSnippets, setFailedSnippets] = useState<Snippet[]>()
  const snippets = failedSnippets ?? selection ?? []

  const {
    mutateAsync: createFolder,
    data: createdFolder,
    reset: resetCreatedFolder,
  } = useSQLSnippetFolderCreateMutation()
  const { mutateAsync: moveSnippetAsync } = useContentUpsertMutation({
    // Report one error after all moves settle, including failures loading the snippet contents.
    onError: () => {},
  })

  const getFormSchema = () => {
    if (selectedId === 'new-folder') {
      return z
        .object({
          name: z.string().min(1, 'Please provide a name for the folder'),
        })
        .refine((data) => !snapV2.allFolderNames.includes(data.name), {
          message: 'This folder name already exists',
          path: ['name'],
        })
    } else {
      return z.object({})
    }
  }

  const FormSchema = getFormSchema()

  const form = useForm<z.infer<typeof FormSchema>>({
    mode: 'onSubmit',
    reValidateMode: 'onSubmit',
    resolver: zodResolver(FormSchema),
    defaultValues: { name: '' },
  })

  const { isSubmitting } = form.formState
  const snippetFolders = useSnippetFolders(ref as string)
  // The folder list may not have refreshed by the time a move fails.
  const folders =
    createdFolder && !snippetFolders.some((folder) => folder.id === createdFolder.id)
      ? [...snippetFolders, createdFolder]
      : snippetFolders
  const selectedFolder =
    selectedId === 'root'
      ? 'Root of the editor'
      : selectedId === 'new-folder'
        ? 'Create a new folder'
        : folders.find((f) => f.id === selectedId)?.name
  const isCurrentFolder =
    snippets.length === 1 &&
    ((!snippets[0].folder_id && selectedId === 'root') || snippets[0].folder_id === selectedId)

  const onConfirmMove = async (values: z.infer<typeof FormSchema>) => {
    if (!ref) return console.error('Project ref is required')

    let folderId = selectedId === 'root' ? null : selectedId
    let destination = selectedId === 'root' ? 'the root of the editor' : selectedFolder

    if (selectedId === 'new-folder' && 'name' in values) {
      try {
        const folder = await createFolder({ projectRef: ref, name: values.name })
        folderId = folder.id
        destination = folder.name
        setSelectedId(folder.id)
        form.resetField('name')
      } catch {
        // The mutation reports the error. Keep the name editable.
        return
      }
    }

    const results = await Promise.allSettled(
      snippets.map(async (snippet) => {
        const changedFolder = (snippet.folder_id ?? null) !== folderId
        let snippetContent = (snippet as SnippetWithContent)?.content
        if (snippetContent === undefined) {
          // Move only ever operates on database SQL snippets
          const { content } = await getSqlSnippetById({ projectRef: ref, id: snippet.id })
          snippetContent = content
        }

        if (snippetContent === undefined) {
          throw new Error('Unable to retrieve snippet contents')
        }

        const movedSnippet = await moveSnippetAsync({
          projectRef: ref,
          payload: {
            id: snippet.id,
            type: 'sql',
            name: snippet.name,
            description: snippet.description ?? undefined,
            visibility: snippet.visibility,
            project_id: snippet.project_id,
            owner_id: snippet.owner_id,
            folder_id: folderId,
            content: snippetContent,
          },
        })
        if (!movedSnippet) throw new Error('Unable to save snippet')

        if (IS_PLATFORM) {
          snapV2.updateSnippet({
            id: snippet.id,
            snippet: { ...snippet, folder_id: folderId },
            skipSave: true,
          })
        } else {
          // On selfhosted, we need to update the state with the moved snippet because the snippet depends on the
          // folder_id the moved snippet has a different id than the original snippet.

          // remove the old snippet from the state without saving to API
          snapV2.removeSnippet(snippet.id, true)

          snapV2.addSnippet({ projectRef: ref, snippet: movedSnippet })

          // remove the tab for the old snippet if the snippet was open. Moving can also happen when the tab is not open.
          const tabId = createTabId('sql', { id: snippet.id })
          if (tabsSnap.hasTab(tabId)) {
            tabsSnap.removeTab(tabId)
            await navigateToUrl(navigate, `/project/${ref}/sql/${movedSnippet.id}`)
          }
        }
        return changedFolder
      })
    )

    const movedSnippetCount = results.filter(
      (result) => result.status === 'fulfilled' && result.value
    ).length
    if (movedSnippetCount > 0) {
      track(
        'sql_editor_snippet_folder_updated',
        {
          snippetCount: movedSnippetCount,
          toNewFolder: selectedId === 'new-folder' || folderId === createdFolder?.id,
        },
        { project: ref }
      )
    }

    const failure = results.find((result) => result.status === 'rejected')
    if (failure) {
      const failed = snippets.filter((_, index) => results[index].status === 'rejected')
      setFailedSnippets(failed)
      toast.error(
        snippets.length === 1
          ? `Failed to move "${snippets[0].name}"`
          : `Failed to move ${failed.length} of ${snippets.length} queries`,
        { description: getErrorMessage(failure.reason) }
      )
      return
    }

    toast.success(
      `Successfully moved ${snippets.length === 1 ? `"${snippets[0].name}"` : `${snippets.length} snippets`} to ${destination}`
    )
    onClose()
  }

  useEffect(() => {
    if (visible) {
      setSelectedId(selection?.length === 1 ? (selection[0].folder_id ?? 'root') : 'root')
      setFailedSnippets(undefined)
      resetCreatedFolder()
      form.reset({ name: '' })
    }
  }, [visible, selection, resetCreatedFolder, form])

  return (
    <Dialog open={visible} onOpenChange={() => onClose()}>
      <DialogContent>
        <Form {...form}>
          <form id="move-snippet" onSubmit={form.handleSubmit(onConfirmMove)}>
            <DialogHeader>
              <DialogTitle>
                Move{' '}
                {snippets.length === 1 ? (
                  <span>{`"${snippets[0].name}"`}</span>
                ) : (
                  <span>{`${snippets.length}`}</span>
                )}{' '}
                <span>snippet</span>
                {snippets.length > 1 ? <span>s</span> : ''} <span>to a folder</span>
              </DialogTitle>
              <DialogDescription>
                Select which folder to move your quer
                {snippets.length > 1 ? <span>ies</span> : <span>y</span>} <span>to</span>
              </DialogDescription>
            </DialogHeader>

            <DialogSectionSeparator />

            <DialogSection className="py-5 flex flex-col gap-y-4">
              <div className="flex flex-col gap-y-2">
                <Label className="text-foreground-light">Select a folder</Label>
                <Popover open={open} onOpenChange={setOpen} modal={false}>
                  <PopoverTrigger asChild>
                    <Button
                      block
                      disabled={isSubmitting}
                      size="small"
                      className="pr-2 justify-between"
                      iconRight={
                        <CodeIcon
                          className="text-foreground-light rotate-90"
                          strokeWidth={2}
                          size={12}
                        />
                      }
                    >
                      <div className="flex items-center space-x-2">
                        {selectedFolder}
                        {isCurrentFolder && <span>{` (Current)`}</span>}
                      </div>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="p-0" side="bottom" align="start" sameWidthAsTrigger>
                    <Command>
                      <CommandInput placeholder="Find folder..." />
                      <CommandList>
                        <CommandEmpty>No folders found</CommandEmpty>
                        <CommandGroup>
                          <ScrollArea className={(folders || []).length > 6 ? 'h-[210px]' : ''}>
                            <CommandItem
                              key="root"
                              value="root"
                              className="cursor-pointer w-full justify-between"
                              onSelect={() => {
                                setOpen(false)
                                setSelectedId('root')
                              }}
                              onClick={() => {
                                setOpen(false)
                                setSelectedId('root')
                              }}
                            >
                              <span>
                                Root of the editor
                                {snippets.length === 1 && snippets[0].folder_id === null && (
                                  <span>{` (Current)`}</span>
                                )}
                              </span>
                              {selectedId === 'root' && <CheckIcon size={14} />}
                            </CommandItem>
                            {folders?.map((folder) => (
                              <CommandItem
                                key={folder.id}
                                value={folder.name}
                                className="cursor-pointer w-full justify-between"
                                onSelect={() => {
                                  setOpen(false)
                                  setSelectedId(folder.id)
                                }}
                                onClick={() => {
                                  setOpen(false)
                                  setSelectedId(folder.id)
                                }}
                              >
                                <span>
                                  {folder.name}
                                  {snippets.length === 1 && snippets[0].folder_id === folder.id && (
                                    <span>{` (Current)`}</span>
                                  )}
                                </span>
                                {folder.id === selectedId && <CheckIcon size={14} />}
                              </CommandItem>
                            ))}
                          </ScrollArea>
                        </CommandGroup>
                        <CommandSeparator />
                        <CommandGroup>
                          <CommandItem
                            className="cursor-pointer w-full justify-start gap-x-2"
                            onSelect={(_e) => {
                              setOpen(false)
                              setSelectedId('new-folder')
                            }}
                            onClick={() => {
                              setOpen(false)
                              setSelectedId('new-folder')
                            }}
                          >
                            <PlusIcon size={14} strokeWidth={1.5} />
                            <p>New folder</p>
                          </CommandItem>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {selectedId === 'new-folder' && (
                <div className="flex flex-col gap-y-2">
                  <FormField
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem className="flex flex-col gap-y-2">
                        <FormLabel>Provide a name for your new folder</FormLabel>
                        <FormControl>
                          <Input autoFocus {...field} autoComplete="off" disabled={isSubmitting} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </DialogSection>

            <DialogFooter>
              <Button disabled={isSubmitting} onClick={() => onClose()}>
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={isCurrentFolder || isSubmitting}
                loading={isSubmitting}
              >
                {failedSnippets ? 'Retry move' : 'Move file'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
