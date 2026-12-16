import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { useCallback, useContext, useEffect, useEffectEvent, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from 'ui'

import { isSameSavedChart, toQueryChart, toSavedChart } from './ExplorerSnippetTab.utils'
import { ExplorerSnippetTabActions } from './ExplorerSnippetTabActions'
import { ExplorerTabLoading, ExplorerTabPlaceholder } from './ExplorerTabPlaceholder'
import { ExplorerToolbarTitle } from './ExplorerToolbar'
import { useLeaveMissingTab, useLoadSnippet } from './hooks'
import { QueryEditor, type QueryEditorHandle } from './QueryEditor'
import { type QueryDisplay } from './types'
import { AlertError } from '@/components/ui/AlertError'
import { useContentUpsertMutation } from '@/data/content/content-upsert-mutation'
import { IS_PLATFORM } from '@/lib/constants'
import { useProfile } from '@/lib/profile'
import {
  explorerSnippetSessionState,
  useExplorerSnippetSession,
} from '@/state/explorer-snippet-session'
import { useControlledRoleImpersonationState } from '@/state/role-impersonation-state'
import { wasNeverPersisted } from '@/state/sql-editor/sql-editor-lifecycle'
import {
  buildUpsertPayload,
  canEditSnippet,
  isLoadedSnippet,
} from '@/state/sql-editor/sql-editor-rules'
import { useSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { sqlEditorState } from '@/state/sql-editor/sql-editor-state'
import { createTabId, TabsStateContext } from '@/state/tabs'

const DATABASE_SOURCE_ONLY = ['database'] as const

/**
 * Snippet-tab adapter around the shared QueryEditor. The snippet is loaded into, edited
 * in, and saved from the SQL editor store, so Explorer and the SQL Editor stay two views of
 * the same snippet with the same save behavior.
 */
export const ExplorerSnippetTab = () => {
  const { id, ref } = useParams()
  const tabs = useContext(TabsStateContext)
  const { profile } = useProfile()
  const session = useExplorerSnippetSession(id)
  const { requestSave } = useSqlEditorSaveCoordinator()
  const { leaveMissingTab } = useLeaveMissingTab()
  const { snippet, isNotFound, error } = useLoadSnippet({ id, projectRef: ref })
  const { mutate: upsertContent } = useContentUpsertMutation()

  const queryEditorRef = useRef<QueryEditorHandle>(null)
  const [showQuery, setShowQuery] = useState(true)

  const tabId = id ? createTabId('snippet', { id }) : undefined

  const roleImpersonationState = useControlledRoleImpersonationState(
    session.role,
    useCallback(
      (role) => {
        if (id) explorerSnippetSessionState.update({ id, session: { role } })
      },
      [id]
    )
  )

  const syncTab = useEffectEvent(() => {
    if (!id || !tabId) return
    const label = snippet?.name ?? 'Snippet'
    if (!tabs.hasTab(tabId)) {
      tabs.addTab({
        id: tabId,
        type: 'snippet',
        label,
        metadata: { sqlId: id, name: snippet?.name },
        isPreview: true,
      })
    } else if (snippet?.name !== undefined && tabs.tabsMap[tabId]?.label !== snippet.name) {
      tabs.updateTab(tabId, { label: snippet.name })
    }
  })
  useEffect(() => syncTab(), [id, snippet?.name])

  // A snippet that is gone (deleted, never saved before a refresh, or another project's)
  // shouldn't strand the user or be reopened by its tab
  const leaveMissingSnippet = useEffectEvent(() => {
    if (!ref || !tabId) return
    leaveMissingTab({
      projectRef: ref,
      tabId,
      message: 'The snippet you were trying to open no longer exists',
    })
  })
  useEffect(() => {
    if (isNotFound) leaveMissingSnippet()
  }, [isNotFound])

  if (error) {
    return (
      <div className="flex h-full items-center justify-center bg-surface-100 p-6">
        <AlertError
          className="max-w-xl"
          projectRef={ref}
          subject="Failed to load snippet"
          error={error}
        />
      </div>
    )
  }

  if (isNotFound || !id || !ref || !snippet || !isLoadedSnippet(snippet)) {
    return <ExplorerTabLoading label="Loading snippet" />
  }

  if (snippet.type !== 'sql') {
    return (
      <ExplorerTabPlaceholder
        title="Open this snippet in the SQL Editor"
        description="Explorer doesn't open logs snippets yet."
      >
        <Button asChild variant="default">
          <Link to="/project/$ref/sql/$id" params={{ ref, id }}>
            Open in SQL Editor
          </Link>
        </Button>
      </ExplorerTabPlaceholder>
    )
  }

  const canEdit = canEditSnippet(snippet, profile?.id)
  const persistTab = () => {
    if (tabId) tabs.makeTabPermanent(tabId)
  }

  // Renames save straight away rather than waiting on the save queue, like the SQL
  // Editor's rename dialog. Self-hosted renames change the snippet's id, which this tab
  // can't follow yet, so the title is only editable on the platform.
  const handleRename = (value: string) => {
    const name = value.trim()
    const current = sqlEditorState.snippets[id]?.snippet
    if (!name || !current || name === current.name || !isLoadedSnippet(current)) return

    persistTab()
    upsertContent(
      { projectRef: ref, payload: { ...buildUpsertPayload(current, id), name } },
      {
        onSuccess: () => {
          sqlEditorState.renameSnippet({
            id,
            name,
            description: current.description ?? undefined,
          })
        },
        onError: (error) => toast.error(`Failed to rename snippet: ${error.message}`),
      }
    )
  }

  // Which view is showing stays with this browser session, as it does in the SQL Editor.
  // The chart itself is part of the snippet, so a change to it is saved like a SQL edit.
  const handleDisplayChange = (display: QueryDisplay) => {
    explorerSnippetSessionState.update({ id, session: { display } })
    if (!display.chart || !canEdit) return

    const chart = toSavedChart(display.chart, snippet.content.chart)
    if (isSameSavedChart(snippet.content.chart, chart)) return

    persistTab()
    sqlEditorState.setChart({ id, chart })
  }

  // A chart with more than one series is only held for this session, so it wins over the
  // single-series chart the snippet was saved with
  const chart = session.display.chart ?? toQueryChart(snippet.content.chart)

  return (
    <QueryEditor
      ref={queryEditorRef}
      id={id}
      location={{ surface: 'snippet_tab', snippetId: id }}
      variant="viewport"
      runVariant="primary"
      isReadOnly={!canEdit}
      title={snippet.name}
      toolbarTitle={
        <ExplorerToolbarTitle onSaveTitle={IS_PLATFORM && canEdit ? handleRename : undefined}>
          {snippet.name}
        </ExplorerToolbarTitle>
      }
      query={{
        _tag: 'database',
        uncheckedSql: snippet.content.unchecked_sql,
        database_identifier: session.databaseIdentifier,
        rowLimit: session.rowLimit,
      }}
      sourceTags={DATABASE_SOURCE_ONLY}
      result={session.result}
      display={{
        view: session.display.view,
        chart: chart ? { ...chart, y_series: [...chart.y_series] } : undefined,
      }}
      showQuery={showQuery}
      onShowQueryChange={setShowQuery}
      roleImpersonationState={roleImpersonationState}
      onSqlChange={(sql) => {
        persistTab()
        // A first save adds the snippet, so the sidebar list needs refetching
        sqlEditorState.setSql({ id, sql, shouldInvalidate: wasNeverPersisted(snippet.status) })
      }}
      onSourceChange={(source) => {
        if (source._tag !== 'database') return
        explorerSnippetSessionState.update({
          id,
          session: { databaseIdentifier: source.database_identifier },
        })
      }}
      onRowLimitChange={(rowLimit) =>
        explorerSnippetSessionState.update({ id, session: { rowLimit } })
      }
      onResultChange={(result) => explorerSnippetSessionState.setResult({ id, result })}
      onDisplayChange={handleDisplayChange}
      onSave={() => requestSave(id)}
      toolbarActions={
        <ExplorerSnippetTabActions
          id={id}
          name={snippet.name}
          sql={snippet.content.unchecked_sql}
          isFavorite={snippet.favorite}
          canEdit={canEdit}
          onPrettify={() => queryEditorRef.current?.prettify()}
        />
      }
    />
  )
}
