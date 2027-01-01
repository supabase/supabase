import { type SafeSqlFragment } from '@supabase/pg-meta'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { IS_PLATFORM, useParams } from 'common'
import { useCallback, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'

import type { PotentialIssues } from './SQLEditor.types'
import {
  analyzeQueryIssues,
  buildExecuteParams,
  getQueryErrorTelemetry,
  getResultSize,
  hasBlockingIssues,
  resolveConnectionString,
  shouldAutoGenerateTitle,
} from './SQLEditor.utils'
import { useSQLEditorContext } from './SQLEditorContext'
import { databaseEventTriggersQueryOptions } from '@/data/database-event-triggers/database-event-triggers-query'
import { isValidConnString, unguarded } from '@/data/fetchers'
import { lintKeys } from '@/data/lint/keys'
import { useReadReplicasQuery } from '@/data/read-replicas/replicas-query'
import { useExecuteSqlMutation } from '@/data/sql/execute-sql-mutation'
import { useOrgAiOptInLevel } from '@/hooks/misc/useOrgOptedIntoAi'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useGrant } from '@/lib/grants'
import { useTrack } from '@/lib/telemetry/track'
import { useDatabaseSelectorStateSnapshot } from '@/state/database-selector'
import { useGetImpersonatedRoleState } from '@/state/role-impersonation-state'
import { useSqlEditorSessionSnapshot } from '@/state/sql-editor/sql-editor-session-state'
import { getSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

type UseSqlEditorExecutionArgs = {
  id: string
  isDiffOpen: boolean
  hasSelection: boolean
  setAiTitle: (id: string, sql: string) => void
}

export function useSqlEditorExecution({
  id,
  isDiffOpen,
  hasSelection,
  setAiTitle,
}: UseSqlEditorExecutionArgs) {
  const { ref } = useParams()
  const { editor, clearPendingRunRefocus, refocusEditorAfterRunIfNeeded } = useSQLEditorContext()

  const { data: project } = useSelectedProjectQuery()
  const queryClient = useQueryClient()
  const track = useTrack()
  const sessionSnap = useSqlEditorSessionSnapshot()
  const limit = sessionSnap.limit
  const databaseSelectorState = useDatabaseSelectorStateSnapshot()
  const getImpersonatedRoleState = useGetImpersonatedRoleState()
  const { aiOptInLevel } = useOrgAiOptInLevel()

  const { data: databases } = useReadReplicasQuery(
    { projectRef: ref },
    { enabled: isValidConnString(project?.connectionString) }
  )
  const readGrant = useGrant(
    'POST /platform/pg-meta/{ref}/query',
    { projectRef: project?.ref },
    { variant: 'read' }
  )
  const { data: eventTriggers } = useQuery(
    databaseEventTriggersQueryOptions(
      {
        projectRef: project?.ref,
        connectionString: project?.connectionString,
        grant: readGrant.grant,
      },
      { enabled: isValidConnString(project?.connectionString) }
    )
  )

  const [potentialIssues, setPotentialIssues] = useState<PotentialIssues>()

  // The editor line the submitted SQL starts on, captured at submit: by the time an error comes
  // back the user may have moved the selection, and Postgres reports `LINE` relative to what ran.
  const runStartLineRef = useRef(1)

  const {
    mutate: execute,
    isPending: isExecuting,
    context: executingSnippetId,
  } = useExecuteSqlMutation({
    // The active snippet can change before the request finishes.
    onMutate: () => id,
    onSuccess(data, vars, snippetId) {
      const rowCount = Array.isArray(data.result) ? data.result.length : 0
      track(
        'sql_editor_query_completed',
        {
          source: 'database',
          result: 'success',
          resultSize: getResultSize(rowCount, vars.autoLimit),
        },
        { project: vars.projectRef }
      )

      if (typeof snippetId === 'string') {
        sessionSnap.addResult(snippetId, data.result, vars.autoLimit)
      }

      // revalidate lint query
      queryClient.invalidateQueries({ queryKey: lintKeys.lint(ref) })
      refocusEditorAfterRunIfNeeded()
    },
    onError(error, vars, snippetId) {
      track(
        'sql_editor_query_completed',
        { source: 'database', result: 'error', ...getQueryErrorTelemetry(error) },
        { project: vars.projectRef }
      )

      if (typeof snippetId === 'string') {
        if (snippetId === id) editor.highlightErrorLine(error, runStartLineRef.current)
        sessionSnap.addResultError(snippetId, error, vars.autoLimit)
      }

      refocusEditorAfterRunIfNeeded()
    },
  })

  const executeQuery = useCallback(
    async (sql: SafeSqlFragment, force: boolean = false) => {
      if (isDiffOpen) {
        clearPendingRunRefocus()
        return
      }

      if (!editor.isReady() || isExecuting || project === undefined) {
        clearPendingRunRefocus()
        return
      }

      const issues = analyzeQueryIssues(sql, eventTriggers)

      if (hasBlockingIssues(issues, force)) {
        setPotentialIssues(issues)
        return
      }

      // use the latest state for the title-generation check
      const snippet = getSqlEditorV2StateSnapshot().snippets[id]
      if (
        shouldAutoGenerateTitle({
          aiOptInLevel,
          snippetName: snippet?.snippet.name,
          isPlatform: IS_PLATFORM,
        })
      ) {
        // Intentionally don't await title gen (lazy)
        setAiTitle(id, sql)
      }

      editor.clearHighlights()

      const impersonatedRoleState = getImpersonatedRoleState()
      const connectionString = resolveConnectionString(
        databases,
        databaseSelectorState.selectedDatabaseId
      )
      if (!isValidConnString(connectionString)) {
        clearPendingRunRefocus()
        return toast.error('Unable to run query: Connection string is missing')
      }

      runStartLineRef.current = hasSelection ? (editor.getSelectionStartLine() ?? 1) : 1

      execute({
        ...buildExecuteParams({
          sql,
          limit,
          connectionString,
          projectRef: project.ref,
          impersonatedRoleState,
        }),
        handleError: (error) => {
          throw error
        },
        grant: unguarded.migrating,
      })

      track('sql_editor_query_run_button_clicked', { source: 'database', hasSelection })
    },
    [
      editor,
      clearPendingRunRefocus,
      isDiffOpen,
      id,
      isExecuting,
      project,
      aiOptInLevel,
      execute,
      getImpersonatedRoleState,
      setAiTitle,
      databaseSelectorState.selectedDatabaseId,
      databases,
      eventTriggers,
      limit,
      hasSelection,
      track,
    ]
  )

  const resetPotentialIssues = useCallback(() => setPotentialIssues(undefined), [])

  const isExecutingCurrentSnippet = isExecuting && executingSnippetId === id
  return useMemo(
    () => ({
      executeQuery,
      isExecuting,
      isExecutingCurrentSnippet,
      potentialIssues,
      resetPotentialIssues,
    }),
    [executeQuery, isExecuting, isExecutingCurrentSnippet, potentialIssues, resetPotentialIssues]
  )
}
