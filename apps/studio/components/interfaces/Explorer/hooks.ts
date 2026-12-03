import { useNavigate } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useState } from 'react'

import {
  AUTH_USERS_ENTITY,
  buildEntitySelectSql,
  entityQueryId,
  type QueryEntityBinding,
  type TableView,
} from './entityQuery.utils'
import { useNotebookQuery } from '@/data/content/notebooks/notebook-query'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { generateUuid } from '@/lib/api/snippets.browser'
import { useProfile } from '@/lib/profile'
import type { AssistantModel } from '@/state/ai-assistant-state'
import { useAiAssistantState, whenAiAssistantInitialized } from '@/state/ai-assistant-state'
import { explorerQueryState, useExplorerQueryStateSnapshot } from '@/state/explorer-query'
import { readNotebookDraft } from '@/state/notebooks/notebook-drafts'
import { useNotebooksStateSnapshot } from '@/state/notebooks/notebooks-state'
import { type Notebook } from '@/state/notebooks/types'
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
    model,
  }: {
    name?: string
    initialMessage?: string
    model?: AssistantModel
  } = {}) => {
    if (!project) {
      console.error('Project is required')
      return undefined
    }

    setIsCreating(true)

    try {
      // Hydration replaces the chat map and the selected model wholesale, so wait it out before
      // creating anything — otherwise the new chat is dropped as soon as the persisted state lands.
      await whenAiAssistantInitialized(aiAssistantState)

      aiAssistantState.setContext({
        projectRef: project.ref,
        orgSlug: organization?.slug,
        connectionString: project.connectionString ?? '',
      })
      if (model) aiAssistantState.setModel(model)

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
 * Opens a database entity as an ordinary Explorer query — a `select *` draft keyed by the
 * entity, landing in the same tab, editor and result surface as any query the user types
 * themselves. An entity is not a separate kind of thing to open; it is a query with a known
 * origin, which is all the extra the draft records.
 */
export const useOpenEntityQuery = () => {
  const navigate = useNavigate()
  const { data: project } = useSelectedProjectQuery()

  const openEntityQuery = (
    entity: QueryEntityBinding,
    {
      filters,
      openRow,
    }: {
      /** Replaces the table's filters, keeping its sorts. */
      filters?: TableView['filters']
      /** A row to open in the details once the rows load, named by primary key. */
      openRow?: Record<string, unknown>
    } = {}
  ) => {
    if (!project) return console.error('Project is required')

    const id = entityQueryId(entity)

    // Reuses the draft when one already exists, so reopening a table returns the user to
    // whatever they had edited there rather than resetting it.
    if (!explorerQueryState.restoreDraft({ id, projectRef: project.ref })) {
      explorerQueryState.createDraft({
        id,
        projectRef: project.ref,
        name: `${entity.schema}.${entity.name}`,
        sql: buildEntitySelectSql(entity),
        entity,
      })
    }

    if (filters) {
      const draft = explorerQueryState.drafts[id]
      const sorts = draft?._tag === 'database' ? (draft.tableView?.sorts ?? []) : []
      explorerQueryState.setTableView({ id, tableView: { filters, sorts: [...sorts] } })
    }
    if (openRow) explorerQueryState.setPendingOpenRow({ id, rowIdentifiers: openRow })

    void navigate({ to: '/project/$ref/explorer/query/$id', params: { ref: project.ref, id } })

    return id
  }

  return { openEntityQuery }
}

/**
 * Opens Users on one user, such as the one behind a log: the Users tab filtered to them, with
 * their details open. Filtering, rather than finding them in the list, means they're there
 * however many users the project has; clearing the filter shows the rest.
 */
export const useOpenUser = () => {
  const { openEntityQuery } = useOpenEntityQuery()

  const openUser = (userId: string) =>
    openEntityQuery(AUTH_USERS_ENTITY, {
      filters: [{ column: 'id', operator: '=', value: userId }],
      openRow: { id: userId },
    })

  return { openUser }
}

export const useOpenSchemaVisualizer = () => {
  const navigate = useNavigate()
  const { data: project } = useSelectedProjectQuery()

  const openSchemaVisualizer = (schema: string) => {
    if (!project) return
    return navigate({
      to: '/project/$ref/explorer/schema',
      params: { ref: project.ref },
      search: { schema },
    })
  }

  return { openSchemaVisualizer }
}
