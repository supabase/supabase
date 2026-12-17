import { useNavigate } from '@tanstack/react-router'
import { useContext, useEffect, useEffectEvent, useState } from 'react'
import { toast } from 'sonner'

import { useHasSnippets } from './useHasSnippets'
import { generateSnippetTitle } from '@/components/interfaces/SQLEditor/SQLEditor.constants'
import { createSqlSnippetSkeletonV2 } from '@/components/interfaces/SQLEditor/SQLEditor.utils'
import { useSqlSnippetByIdQuery } from '@/data/content/content-id-query'
import { useNotebookQuery } from '@/data/content/notebooks/notebook-query'
import {
  FGA_PERMISSIONS,
  useAsyncCheckUserContentPermissions,
} from '@/hooks/misc/useCheckPermissionsV2'
import { useDashboardHistory } from '@/hooks/misc/useDashboardHistory'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { generateUuid } from '@/lib/api/snippets.browser'
import { IS_PLATFORM } from '@/lib/constants'
import { useProfile } from '@/lib/profile'
import { useAiAssistantState, whenAiAssistantInitialized } from '@/state/ai-assistant-state'
import {
  DEFAULT_QUERY_NAME,
  explorerQueryState,
  useExplorerQueryStateSnapshot,
} from '@/state/explorer-query'
import {
  explorerSnippetSessionState,
  type ExplorerSnippetSession,
} from '@/state/explorer-snippet-session'
import { readNotebookDraft } from '@/state/notebooks/notebook-drafts'
import { useNotebooksStateSnapshot } from '@/state/notebooks/notebooks-state'
import { type Notebook } from '@/state/notebooks/types'
import { wasNeverPersisted } from '@/state/sql-editor/sql-editor-lifecycle'
import { useSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState, useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'
import { createTabId, TabsStateContext } from '@/state/tabs'
import { Notebooks } from '@/types'

/**
 * Fetches a notebook's content by id and merges it into the valtio store, so landing on
 * a notebook any way other than creating it in this session (direct link, hard refresh,
 * clicking it from the nav list) still hydrates `notebooksState`.
 *
 * A notebook that isn't in the store yet is also checked for a locally-persisted draft of unsaved edits
 * If the notebook loaded from the server, the draft is restored on top of it, otherwise if
 * the notebook was never saved at all, the draft — if present — is the only copy
 * that ever existed, so it's restored as a new local-only notebook instead.
 */
export const useLoadNotebook = ({ id, projectRef }: { id?: string; projectRef?: string }) => {
  const notebooksSnap = useNotebooksStateSnapshot()
  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()
  const currentNotebook = id ? notebooksSnap.notebooks[id] : undefined

  const isCurrentProjectNotebook = currentNotebook?.projectRef === projectRef
  const isNewLocalNotebook = isCurrentProjectNotebook && currentNotebook?.status === 'new'
  const hasLoadedNotebook =
    isCurrentProjectNotebook && currentNotebook?.notebook.content !== undefined

  const { data, error, isError, isLoading } = useNotebookQuery(
    { projectRef, id },
    {
      retry: false,
      enabled: !isNewLocalNotebook && !hasLoadedNotebook,
    }
  )

  const isNotFound = isError && error.code === 404

  const mergeNotebook = useEffectEvent(() => {
    if (!projectRef || !id) return

    if (data) {
      const isFreshLoad = !isCurrentProjectNotebook
      notebooksSnap.setNotebook({ projectRef, notebook: data })
      if (isFreshLoad) {
        notebooksSnap.restoreDraft({ projectRef, id, baseUpdatedAt: data.updated_at })
      }
      return
    }

    if (isNotFound && !isCurrentProjectNotebook && profile && project) {
      const draft = readNotebookDraft({ projectRef, id })
      if (!draft) return

      notebooksSnap.addNotebook({
        projectRef,
        notebook: {
          id,
          type: 'notebook',
          name: draft.name,
          description: '',
          visibility: 'project',
          favorite: false,
          content: draft.content,
          owner_id: profile.id,
          project_id: project.id,
        },
      })
    }
  })

  useEffect(() => {
    mergeNotebook()
  }, [projectRef, id, data, isNotFound, !!profile, !!project])

  return { isNotFound: isNotFound && !isCurrentProjectNotebook, isLoading }
}

export const useCreateNotebook = () => {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()
  const notebooksSnap = useNotebooksStateSnapshot()

  const createNotebook = ({
    id: idOverride,
    name,
    cells,
  }: { id?: string; name?: string; cells?: Notebooks.Content['cells'] } = {}) => {
    if (!profile) return console.error('Profile is required')
    if (!project) return console.error('Project is required')

    const id = idOverride ?? generateUuid()

    const notebook: Notebook = {
      id,
      type: 'notebook',
      name: name ?? 'New Notebook',
      description: '',
      visibility: 'project',
      favorite: false,
      content: {
        schema_version: 1,
        cells: cells ?? [],
      },
      owner_id: profile.id,
      project_id: project.id,
    }

    notebooksSnap.addNotebook({ projectRef: project.ref, notebook })
    notebooksSnap.addNeedsSaving(notebook.id)

    void navigate({
      to: '/project/$ref/explorer/notebook/$id',
      params: { ref: project.ref, id: notebook.id },
    })
  }

  return { createNotebook }
}

export const useCreateChat = () => {
  const navigate = useNavigate()
  const { data: project } = useSelectedProjectQuery()
  const { data: organization } = useSelectedOrganizationQuery()
  const aiAssistantState = useAiAssistantState()

  const [isCreating, setIsCreating] = useState(false)

  const openChat = (id: string) => {
    if (!project) {
      console.error('Project is required')
      return undefined
    }

    void navigate({
      to: '/project/$ref/explorer/chat/$id',
      params: { ref: project.ref, id },
    })
  }

  const createChat = async ({
    name,
    initialMessage,
  }: {
    name?: string
    initialMessage?: string
  } = {}) => {
    if (!project) {
      console.error('Project is required')
      return undefined
    }

    setIsCreating(true)

    try {
      // Wait for hydration so the persisted chat map does not overwrite the new chat.
      await whenAiAssistantInitialized(aiAssistantState)

      aiAssistantState.setContext({
        projectRef: project.ref,
        orgSlug: organization?.slug,
        connectionString: project.connectionString ?? '',
      })

      const id = aiAssistantState.createChat({ name, initialMessage })

      void navigate({
        to: '/project/$ref/explorer/chat/$id',
        params: { ref: project.ref, id },
      })
      return id
    } finally {
      setIsCreating(false)
    }
  }

  return { createChat, openChat, isCreating }
}

/** Opens a new Explorer chat that asks the assistant to run a saved notebook and summarize its results */
export const useAnalyzeNotebook = () => {
  const { createChat, isCreating } = useCreateChat()

  const analyzeNotebook = ({ id, name }: { id?: string; name?: string }) =>
    createChat({
      name: `Analyze ${name} notebook`,
      initialMessage: `Run the notebook "${name}" (id: ${id}) and analyze the results. Summarize the key findings per cell, calling out anomalies or trends, and use any markdown cells for context. Skip or flag any cell that would mutate data rather than running it.`,
    })

  return { analyzeNotebook, isCreating }
}

export const useCreateQuery = () => {
  const navigate = useNavigate()
  const { data: project } = useSelectedProjectQuery()
  const querySnap = useExplorerQueryStateSnapshot()

  const createQuery = ({
    sql,
    name,
    autoRun,
    replace = false,
  }: { sql?: string; name?: string; autoRun?: boolean; replace?: boolean } = {}) => {
    if (!project) return console.error('Project is required')

    const id = generateUuid()
    querySnap.createDraft({ id, projectRef: project.ref, sql, name, autoRun })

    void navigate({
      to: '/project/$ref/explorer/query/$id',
      params: { ref: project.ref, id },
      replace,
    })

    return id
  }

  return { createQuery, projectRef: project?.ref }
}

/**
 * Leaves a tab whose snippet or query no longer exists, the way the SQL Editor does: the
 * stale tab and last-visited entry are dropped and Explorer reopens at its start, so a
 * refresh never strands the user on a dead page.
 */
export const useLeaveMissingTab = () => {
  const navigate = useNavigate()
  const tabs = useContext(TabsStateContext)
  const { setLastVisitedExplorerTab } = useDashboardHistory()

  const leaveMissingTab = ({
    projectRef,
    tabId,
    message,
  }: {
    projectRef: string
    tabId: string
    message: string
  }) => {
    if (tabs.hasTab(tabId)) tabs.removeTab(tabId)
    setLastVisitedExplorerTab(undefined)
    // Keyed so a repeated call for the same tab doesn't stack toasts
    toast(message, { id: `explorer-missing-${tabId}` })
    void navigate({ to: '/project/$ref/explorer', params: { ref: projectRef }, replace: true })
  }

  return { leaveMissingTab }
}

/**
 * Fetches a snippet's content by id into the SQL editor store, so landing on a snippet any
 * way other than creating it in this session still loads it. A snippet from another
 * project is treated as missing rather than loaded into this one.
 */
export const useLoadSnippet = ({ id, projectRef }: { id?: string; projectRef?: string }) => {
  const snap = useSqlEditorV2StateSnapshot()
  const { data: project } = useSelectedProjectQuery()

  const stateSnippet = id ? snap.snippets[id] : undefined
  const snippet = stateSnippet?.projectRef === projectRef ? stateSnippet?.snippet : undefined

  const { data, error, isError } = useSqlSnippetByIdQuery(
    { projectRef, id },
    {
      retry: false,
      enabled: !!id && snippet?.content === undefined && !wasNeverPersisted(snippet?.status),
    }
  )

  const isFromOtherProject = IS_PLATFORM && !!data && !!project && data.project_id !== project.id
  const isMissing = isError && (error.code === 404 || error.code === 400)
  const isNotFound = (isMissing && snippet === undefined) || isFromOtherProject

  const loadSnippet = useEffectEvent(() => {
    if (projectRef && data && project && !isFromOtherProject) {
      sqlEditorState.setSnippet(projectRef, data)
    }
  })
  useEffect(() => loadSnippet(), [projectRef, data, project])

  return {
    snippet,
    isNotFound,
    // A failed load that isn't a missing snippet, such as a network or server error
    error: isError && !isMissing && snippet === undefined ? error : undefined,
  }
}

/**
 * Opens a new private SQL snippet in Explorer, resolving to its id once its tab is on
 * screen. Like the SQL Editor, an empty snippet isn't saved until its first edit; pass
 * `shouldSave` when it already has content worth keeping.
 */
export const useCreateSnippet = () => {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()
  const { requestSave } = useSqlEditorSaveCoordinator()
  const { can: canCreateSnippet } = useAsyncCheckUserContentPermissions(
    FGA_PERMISSIONS.PROJECT.SNIPPETS_WRITE,
    { mode: 'create', type: 'sql' }
  )

  const createSnippet = async ({
    name = generateSnippetTitle(),
    sql = '',
    session,
    shouldSave = false,
    replace = false,
  }: {
    name?: string
    sql?: string
    /** Run settings and results the snippet's tab opens with. */
    session?: Partial<ExplorerSnippetSession>
    shouldSave?: boolean
    replace?: boolean
  } = {}): Promise<string | undefined> => {
    if (!profile || !project) {
      console.error('Profile and project are required')
      return
    }
    if (!canCreateSnippet) {
      toast('Your queries will not be saved as you do not have sufficient permissions')
      return
    }

    const snippet = createSqlSnippetSkeletonV2({
      name,
      sql,
      owner_id: profile.id,
      project_id: project.id,
    })
    sqlEditorState.addSnippet({ projectRef: project.ref, snippet })
    if (session) explorerSnippetSessionState.update({ id: snippet.id, session })
    if (shouldSave) requestSave(snippet.id)

    await navigate({
      to: '/project/$ref/explorer/snippet/$id',
      params: { ref: project.ref, id: snippet.id },
      replace,
    })

    return snippet.id
  }

  return { createSnippet, canCreateSnippet }
}

/**
 * Turns a local database query draft into a saved SQL snippet and swaps its tab for the
 * snippet's, carrying the last result and run settings over so nothing on screen is lost.
 */
export const useSaveQueryAsSnippet = () => {
  const { data: project } = useSelectedProjectQuery()
  const { createSnippet, canCreateSnippet } = useCreateSnippet()
  const { hasSnippets } = useHasSnippets()
  const tabs = useContext(TabsStateContext)

  const saveQueryAsSnippet = async ({ queryId }: { queryId: string }) => {
    if (!project) return console.error('Project is required')

    const draft = explorerQueryState.drafts[queryId]
    if (draft?._tag !== 'database') return

    const snippetId = await createSnippet({
      // An unnamed draft's placeholder name says nothing as a snippet name
      name: draft.name === DEFAULT_QUERY_NAME ? undefined : draft.name,
      sql: draft.uncheckedSql,
      session: {
        result: explorerQueryState.results[queryId],
        display: { view: draft.view, chart: draft.chart },
        rowLimit: draft.rowLimit,
        databaseIdentifier: draft.database_identifier,
        role: draft.role,
      },
      shouldSave: true,
      replace: true,
    })
    if (!snippetId) return

    // The draft goes only once the snippet's tab has replaced it on screen
    tabs.removeTab(createTabId('query', { id: queryId }))
    explorerQueryState.removeDraft({ id: queryId, projectRef: project.ref })
  }

  // A project without snippets keeps its queries in notebooks instead of starting on snippets
  return { saveQueryAsSnippet, canSaveAsSnippet: canCreateSnippet && hasSnippets }
}
