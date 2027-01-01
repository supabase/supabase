import { useNavigate } from '@tanstack/react-router'
import { useParams } from 'common'
import { toast } from 'sonner'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { useContentDeleteMutation } from '@/data/content/content-delete-mutation'
import { Snippet } from '@/data/content/sql-folders-query'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { navigateToUrl } from '@/lib/navigation'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'
import { createTabId, useTabsStateSnapshot } from '@/state/tabs'

export const DeleteSnippetsModal = ({
  snippets,
  visible,
  onClose,
  onDeleted,
}: {
  visible: boolean
  snippets: Snippet[]
  onClose: () => void
  /**
   * Runs once the snippets are gone, in place of the default, which moves the SQL Editor
   * to another open snippet when the one on screen was deleted.
   */
  onDeleted?: (ids: string[]) => void
}) => {
  const navigate = useNavigate()
  const { ref: projectRef, id } = useParams()
  const tabs = useTabsStateSnapshot()
  const snapV2 = useSqlEditorV2StateSnapshot()
  const { clearSnippetsFromHistory } = useDashboardHistory()

  const postDeleteCleanup = (ids: string[]) => {
    // Purge the deleted snippets from dashboard history first, so that navigating
    // to the SQL editor doesn't redirect back to a deleted snippet
    clearSnippetsFromHistory(ids)

    if (onDeleted) {
      onDeleted(ids)
    } else if (!!id && ids.includes(id)) {
      const openedSQLTabs = tabs.openTabs.filter((x) => x.startsWith('sql-') && !x.includes(id))
      if (openedSQLTabs.length > 0) {
        // [Joshen] For simplicity, just opening the first tab for now
        const firstTabId = openedSQLTabs[0].split('sql-')[1]
        void navigateToUrl(navigate, `/project/${projectRef}/sql/${firstTabId}`)
      } else {
        void navigateToUrl(navigate, `/project/${projectRef}/sql/new`)
      }
    }

    if (ids.length > 0) ids.forEach((id) => snapV2.removeSnippet(id))
  }

  const { mutate: deleteContent, isPending: isDeleting } = useContentDeleteMutation({
    onSuccess: (data) => {
      toast.success(
        `Successfully deleted ${snippets.length.toLocaleString()} quer${snippets.length > 1 ? 'ies' : 'y'}`
      )

      // Update Tabs state - currently unknown how to differentiate between sql and non-sql content
      // so we're just deleting all tabs for with matching IDs
      const tabIds = data.map((id) => createTabId('sql', { id }))
      tabs.removeTabs(tabIds)

      postDeleteCleanup(data)
      onClose()
    },
    onError: (error, data) => {
      if (error.message.includes('Contents not found')) {
        postDeleteCleanup(data.ids)
        onClose()
      } else {
        toast.error(`Failed to delete query: ${error.message}`)
      }
    },
  })

  const onConfirmDelete = () => {
    if (!projectRef) return console.error('Project ref is required')
    deleteContent({ projectRef, ids: snippets.map((x) => x.id) })
  }

  return (
    <ConfirmationModal
      size="small"
      visible={visible}
      title={`Confirm to delete ${snippets.length === 1 ? 'query' : `${snippets.length.toLocaleString()} quer${snippets.length > 1 ? 'ies' : 'y'}`}`}
      confirmLabel={`Delete ${snippets.length.toLocaleString()} quer${snippets.length > 1 ? 'ies' : 'y'}`}
      confirmLabelLoading="Deleting query"
      loading={isDeleting}
      variant="destructive"
      onCancel={onClose}
      onConfirm={onConfirmDelete}
      alert={
        (snippets[0]?.visibility as unknown as string) === 'project'
          ? {
              title: 'This SQL snippet will be lost forever',
              description:
                'Deleting this query will remove it for all members of the project team.',
            }
          : undefined
      }
    >
      <p className="text-sm">
        This action cannot be undone.{' '}
        {snippets.length === 1 ? (
          <span>{`Are you sure you want to delete '${snippets[0]?.name}'?`}</span>
        ) : (
          <span>{`Are you sure you want to delete the selected ${snippets.length} quer${snippets.length > 1 ? 'ies' : 'y'}?`}</span>
        )}
      </p>
    </ConfirmationModal>
  )
}
