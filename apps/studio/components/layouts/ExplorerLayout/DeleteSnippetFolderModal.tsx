import { useQueryClient } from '@tanstack/react-query'
import { useParams } from 'common'
import { useState } from 'react'
import { toast } from 'sonner'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { snippetFolderSnippetsQueryOptions } from './useExplorerSnippetFolders'
import { useContentDeleteMutation } from '@/data/content/content-delete-mutation'
import { useSQLSnippetFoldersDeleteMutation } from '@/data/content/sql-folders-delete-mutation'
import type { SnippetFolder } from '@/data/content/sql-folders-query'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { getErrorMessage } from '@/lib/get-error-message'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

/** Deletes a folder and the snippets in it, as the SQL Editor does. */
export const DeleteSnippetFolderModal = ({
  folder,
  onClose,
  onDeletedSnippets,
}: {
  folder: SnippetFolder | undefined
  onClose: () => void
  /** Closes the Explorer tabs of the folder's snippets. */
  onDeletedSnippets: (ids: string[]) => void
}) => {
  const { ref: projectRef } = useParams()
  const queryClient = useQueryClient()
  const snapV2 = useSqlEditorV2StateSnapshot()
  const { clearSnippetsFromHistory } = useDashboardHistory()
  const [isLoadingSnippets, setIsLoadingSnippets] = useState(false)

  // Failures are reported once, below, rather than by each mutation
  const { mutateAsync: deleteContent, isPending: isDeletingSnippets } = useContentDeleteMutation({
    onError: () => {},
  })
  const { mutateAsync: deleteFolder, isPending: isDeletingFolder } =
    useSQLSnippetFoldersDeleteMutation({ onError: () => {} })

  const handleConfirm = async () => {
    if (!projectRef || !folder) return

    try {
      setIsLoadingSnippets(true)
      const snippets = await queryClient.fetchQuery(
        snippetFolderSnippetsQueryOptions({ projectRef, folderId: folder.id })
      )
      setIsLoadingSnippets(false)

      const ids = snippets.map((snippet) => snippet.id)
      if (ids.length > 0) {
        await deleteContent({ projectRef, ids })
        clearSnippetsFromHistory(ids)
        onDeletedSnippets(ids)
        ids.forEach((id) => snapV2.removeSnippet(id))
      }

      await deleteFolder({ projectRef, ids: [folder.id] })
      snapV2.removeFolder(folder.id)
      toast.success(`Deleted folder "${folder.name}"`)
      onClose()
    } catch (error) {
      setIsLoadingSnippets(false)
      toast.error(`Failed to delete folder: ${getErrorMessage(error)}`)
    }
  }

  return (
    <ConfirmationModal
      size="small"
      title="Delete folder"
      confirmLabel="Delete folder"
      confirmLabelLoading="Deleting folder"
      loading={isLoadingSnippets || isDeletingSnippets || isDeletingFolder}
      visible={folder !== undefined}
      variant="destructive"
      onCancel={onClose}
      onConfirm={handleConfirm}
      alert={{
        title: 'This cannot be undone',
        description: 'Every snippet in the folder is deleted with it.',
      }}
    >
      <p className="text-sm">Delete the folder "{folder?.name}" and its snippets?</p>
    </ConfirmationModal>
  )
}
