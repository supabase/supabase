import { useParams } from 'common'
import { SaveIcon } from 'lucide-react'
import { useCallback, useContext, useEffect, useEffectEvent, useRef, useState } from 'react'
import { Button } from 'ui'

import { ExplorerQueryMoreMenu } from './ExplorerQueryMoreMenu'
import { ExplorerTabLoading } from './ExplorerTabPlaceholder'
import { useLeaveMissingTab, useSaveQueryAsSnippet } from './hooks'
import { QueryEditor, type ExplorerQueryModel, type QueryEditorHandle } from './QueryEditor'
import { SaveQueryDropdown } from './SaveQueryDropdown'
import { type QueryDisplay, type QueryResult } from './types'
import { toQuerySourceBinding } from '@/data/query-sources/query-source-registry'
import {
  DEFAULT_QUERY_NAME,
  explorerQueryState,
  useExplorerQueryStateSnapshot,
} from '@/state/explorer-query'
import { useControlledRoleImpersonationState } from '@/state/role-impersonation-state'
import { createTabId, TabsStateContext } from '@/state/tabs'

/** Query-tab lifecycle adapter around the shared QueryEditor. */
export const ExplorerQueryTab = () => {
  const { id, ref } = useParams()
  const tabs = useContext(TabsStateContext)
  const querySnap = useExplorerQueryStateSnapshot()
  const { saveQueryAsSnippet, canSaveAsSnippet } = useSaveQueryAsSnippet()
  const { leaveMissingTab } = useLeaveMissingTab()

  const queryEditorRef = useRef<QueryEditorHandle>(null)

  const [restoredQueryKey, setRestoredQueryKey] = useState<string>()
  const [showQuery, setShowQuery] = useState(true)

  const stateDraft = id ? querySnap.drafts[id] : undefined
  const draft = stateDraft?.projectRef === ref ? stateDraft : undefined
  const result = draft && id ? querySnap.results[id] : undefined
  const queryKey = id && ref ? `${ref}:${id}` : undefined
  const isDraftReady = !!queryKey && restoredQueryKey === queryKey

  const roleImpersonationState = useControlledRoleImpersonationState(
    draft?._tag === 'database' ? draft.role : undefined,
    useCallback(
      (role) => {
        if (id) explorerQueryState.setRole({ id, role })
      },
      [id]
    )
  )

  const restoreDraft = useEffectEvent(() => {
    if (!id || !ref) return

    setShowQuery(true)
    const wasFound = explorerQueryState.restoreDraft({ id, projectRef: ref })
    setRestoredQueryKey(`${ref}:${id}`)

    // Only a draft that is missing on arrival counts. One that goes away later is being
    // closed, and its tab already knows where to go next.
    if (!wasFound) {
      leaveMissingTab({
        projectRef: ref,
        tabId: createTabId('query', { id }),
        message: 'The query you were trying to open is no longer saved in this browser',
      })
    }
  })
  useEffect(() => restoreDraft(), [id, ref])

  useEffect(() => {
    if (!id || !isDraftReady || !draft?.pendingAutoRun) return

    queryEditorRef.current?.run()
    explorerQueryState.clearPendingAutoRun({ id })
  }, [id, isDraftReady, draft?.pendingAutoRun])

  if (!queryKey || restoredQueryKey !== queryKey) {
    return <ExplorerTabLoading label="Loading query" />
  }

  if (!id || !draft) return <ExplorerTabLoading label="Loading query" />

  const display: QueryDisplay = {
    view: draft.view,
    chart: draft.chart ? { ...draft.chart, y_series: [...draft.chart.y_series] } : undefined,
  }

  const query: ExplorerQueryModel =
    draft._tag === 'logs'
      ? { ...toQuerySourceBinding(draft), uncheckedSql: draft.uncheckedSql }
      : {
          ...toQuerySourceBinding(draft),
          uncheckedSql: draft.uncheckedSql,
          rowLimit: draft.rowLimit,
        }

  const persistTab = () => tabs.makeTabPermanent(createTabId('query', { id }))

  const handleResultChange = (nextResult: QueryResult) => {
    explorerQueryState.setResult({
      id,
      result: { ...nextResult, executedAt: Date.now() },
    })
  }

  return (
    <QueryEditor
      ref={queryEditorRef}
      id={id}
      location={{ surface: 'query_tab', queryId: id }}
      variant="viewport"
      runVariant="primary"
      title={draft.name}
      query={query}
      result={result}
      display={display}
      showQuery={showQuery}
      onShowQueryChange={setShowQuery}
      roleImpersonationState={roleImpersonationState}
      onTitleChange={(value) => {
        persistTab()
        const name = value.trim() || DEFAULT_QUERY_NAME
        explorerQueryState.updateDraft({ id, name })
        tabs.updateTab(createTabId('query', { id }), { label: name })
      }}
      onSqlChange={(sql) => {
        persistTab()
        explorerQueryState.updateDraft({ id, sql })
      }}
      onSourceChange={(source) => {
        persistTab()
        explorerQueryState.updateDraft({ id, source })
      }}
      onRowLimitChange={(rowLimit) => {
        persistTab()
        explorerQueryState.updateDraft({ id, rowLimit })
      }}
      onResultChange={handleResultChange}
      onDisplayChange={(display) => {
        persistTab()
        explorerQueryState.setDisplay({ id, display })
      }}
      toolbarActions={
        <>
          <ExplorerQueryMoreMenu onPrettify={() => queryEditorRef.current?.prettify()} />
          <SaveQueryDropdown
            query={{ title: draft.name, sql: draft.uncheckedSql }}
            source={toQuerySourceBinding(draft)}
            onSaveAsSnippet={
              draft._tag === 'database' && canSaveAsSnippet
                ? () => saveQueryAsSnippet({ queryId: id })
                : undefined
            }
          >
            <Button
              type="button"
              variant="default"
              size="tiny"
              className="ml-1"
              icon={<SaveIcon />}
            >
              Save
            </Button>
          </SaveQueryDropdown>
        </>
      }
    />
  )
}
