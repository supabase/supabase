import { useParams } from 'common'
import { EyeOffIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import ConfirmationModal from 'ui-patterns/Dialogs/ConfirmationModal'

import { getContentById } from '@/data/content/content-id-query'
import { useContentUpsertMutation } from '@/data/content/content-upsert-mutation'
import { Snippet } from '@/data/content/sql-folders-query'
import { getErrorMessage } from '@/lib/get-error-message'
import { useOptionalSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'
import type { SqlSnippets } from '@/types'

export const UnshareSnippetModal = ({
  snippet,
  onClose,
  onSuccess,
}: {
  snippet?: Snippet
  onClose: () => void
  onSuccess?: () => void
}) => {
  const { ref: projectRef } = useParams()
  const coordinator = useOptionalSqlEditorSaveCoordinator()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { mutateAsync: upsertContent, isPending: isUpserting } = useContentUpsertMutation({
    onError: (error) => {
      toast.error(`Failed to update query: ${error.message}`)
    },
  })

  const onUnshareSnippet = async () => {
    if (!projectRef) return console.error('Project ref is required')
    if (!snippet) return console.error('Snippet ID is required')

    const liveStoreSnippet = sqlEditorState.snippets[snippet.id]?.snippet
    const loadedStoreContent = liveStoreSnippet?.content
    let snippetContent: SqlSnippets.Content | undefined =
      loadedStoreContent !== undefined
        ? 'chart' in loadedStoreContent && loadedStoreContent.chart !== undefined
          ? ({
              ...loadedStoreContent,
              chart: { ...loadedStoreContent.chart },
            } as SqlSnippets.Content)
          : ({ ...loadedStoreContent } as SqlSnippets.Content)
        : undefined
    const hasLoadedStoreContent = snippetContent !== undefined

    setIsSubmitting(true)
    try {
      if (snippetContent === undefined) {
        try {
          const { content } = await getContentById({ projectRef, id: snippet.id })
          snippetContent = content as unknown as SqlSnippets.Content
        } catch (error) {
          toast.error(
            `Failed to load snippet content: ${getErrorMessage(error) ?? 'an unexpected error occurred'}`
          )
          return
        }
      }

      // [Joshen] Just as a final check - to ensure that the content is minimally there (empty string is fine)
      if (snippetContent === undefined) {
        toast.error('Unable to update snippet visibility: Content is missing')
        return
      }

      const contentToPersist = snippetContent
      const submittedSql =
        'unchecked_sql' in contentToPersist ? contentToPersist.unchecked_sql : undefined
      let persistedChart: SqlSnippets.Content['chart'] | undefined =
        liveStoreSnippet?.type === 'sql' && 'chart' in contentToPersist
          ? contentToPersist.chart
          : undefined

      const runWrite = async () => {
        const currentSnippet = sqlEditorState.snippets[snippet.id]?.snippet
        const latestChart =
          currentSnippet?.type === 'sql' && currentSnippet.content?.chart !== undefined
            ? { ...currentSnippet.content.chart }
            : undefined
        const payloadContent: SqlSnippets.Content =
          latestChart !== undefined ? { ...contentToPersist, chart: latestChart } : contentToPersist
        persistedChart = payloadContent.chart

        await upsertContent({
          projectRef,
          payload: {
            ...snippet,
            name: currentSnippet?.name ?? snippet.name,
            description: currentSnippet?.description ?? snippet.description ?? undefined,
            favorite: currentSnippet?.favorite ?? snippet.favorite,
            visibility: 'user',
            folder_id: null,
            content: payloadContent,
          },
        })
        sqlEditorState.updateSnippet({
          id: snippet.id,
          snippet: { visibility: 'user', folder_id: null },
          skipSave: true,
        })
        toast.success('Snippet is now unshared from the project')
        onSuccess?.()
        onClose()
      }

      try {
        if (coordinator) {
          await coordinator.runSnippetWrite({
            id: snippet.id,
            persistsCurrentContent: hasLoadedStoreContent,
            submittedSql,
            getSubmittedChart: () => persistedChart,
            write: runWrite,
          })
        } else {
          await runWrite()
        }
      } catch {
        // Error toast is handled by useContentUpsertMutation's onError callback.
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ConfirmationModal
      size="medium"
      loading={isSubmitting || isUpserting}
      title={`Confirm to unshare query: ${snippet?.name}`}
      confirmLabel="Unshare query"
      confirmLabelLoading="Unsharing query"
      visible={snippet !== undefined}
      onCancel={() => onClose()}
      onConfirm={() => onUnshareSnippet()}
      alert={{
        title: 'This SQL query will no longer be public to all team members',
        description: 'Only you will have access to this query',
      }}
    >
      <ul
        data-testid="confirm-unshare-snippet-modal"
        className="text-sm text-foreground-light space-y-5"
      >
        <li className="flex gap-3">
          <EyeOffIcon />
          <span>Project members will no longer be able to view this query.</span>
        </li>
      </ul>
    </ConfirmationModal>
  )
}
