import { useParams } from 'common'
import { toast } from 'sonner'

import { getSnippetSource } from './querySource'
import { createSqlSnippetSkeletonV2 } from './SQLEditor.utils'
import { getContentById, getSqlSnippetById } from '@/data/content/content-id-query'
import { type Snippet } from '@/data/content/sql-folders-query'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useProfile } from '@/lib/profile'
import { useSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'

/**
 * Adds a snippet to, or removes it from, favorites. The save writes the whole snippet, so
 * content that was never loaded (a row only listed in a sidebar) is fetched first, or the
 * update is rejected.
 */
export const useToggleSnippetFavorite = () => {
  const { ref: projectRef } = useParams()
  const { saveFavorite } = useSqlEditorSaveCoordinator()

  const toggleFavorite = async ({ id, favorite }: { id: string; favorite: boolean }) => {
    if (!projectRef) return console.error('Project ref is required')

    if (!sqlEditorState.snippets[id]?.snippet.content) {
      try {
        const snippet = await getSqlSnippetById({ projectRef, id })
        sqlEditorState.setSnippet(projectRef, snippet)
      } catch {
        return toast.error('Failed to update favorite')
      }
    }

    saveFavorite(id, favorite)
  }

  return { toggleFavorite }
}

/**
 * Copies a snippet into a new private one and queues it to save. Resolves to the copy's id
 * so the caller can open it wherever it shows snippets.
 */
export const useDuplicateSnippet = () => {
  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()

  const duplicateSnippet = async (snippet: Snippet): Promise<string | undefined> => {
    if (!profile || !project) {
      console.error('Profile and project are required')
      return
    }

    let sql: string = sqlEditorState.snippets[snippet.id]?.snippet.content?.unchecked_sql ?? ''
    if (!sql) {
      try {
        const { content } = await getContentById({ projectRef: project.ref, id: snippet.id })
        if ('unchecked_sql' in content) sql = content.unchecked_sql
      } catch {
        toast.error('Failed to duplicate query')
        return
      }
    }

    const copy = createSqlSnippetSkeletonV2({
      name: `${snippet.name} (Duplicate)`,
      sql,
      owner_id: profile.id,
      project_id: project.id,
      source: getSnippetSource(snippet),
    })
    sqlEditorState.addSnippet({ projectRef: project.ref, snippet: copy })
    sqlEditorState.addNeedsSaving(copy.id)

    return copy.id
  }

  return { duplicateSnippet }
}
