import { useFlag, useParams } from 'common'
import { useCallback, useMemo } from 'react'

import { getResultSize } from './SQLEditor.utils'
import { resolveLogTimeRange } from '@/components/interfaces/QuerySources/LogTimeRange.utils'
import { useExecuteLogsSqlMutation } from '@/data/logs/execute-logs-sql-mutation'
import { type SafeLogSqlFragment } from '@/data/logs/safe-analytics-sql'
import {
  DEFAULT_LOG_TIME_RANGE,
  QUERY_SOURCE_REGISTRY,
} from '@/data/query-sources/query-source-registry'
import { useTrack } from '@/lib/telemetry/track'
import {
  getSqlEditorSessionSnapshot,
  useSqlEditorSessionSnapshot,
} from '@/state/sql-editor/sql-editor-session-state'

type UseLogsSqlExecutionArgs = { id: string; hasSelection: boolean }

/**
 * Logs counterpart to `useSqlEditorExecution`. Runs a promoted
 * `SafeLogSqlFragment` against the analytics OTEL endpoint with the snippet's
 * active time range attached as request params.
 */
export function useLogsSqlExecution({ id, hasSelection }: UseLogsSqlExecutionArgs) {
  const { ref: projectRef } = useParams()
  const isOtelLogsEnabled = useFlag('otelLegacyLogs')
  const track = useTrack()
  const sessionSnap = useSqlEditorSessionSnapshot()

  const {
    mutate,
    isPending: isExecuting,
    context: executingSnippetId,
  } = useExecuteLogsSqlMutation({
    onMutate: () => id,
    onSuccess: (data, vars, snippetId) => {
      track(
        'sql_editor_query_completed',
        { source: 'logs', result: 'success', resultSize: getResultSize(data.rows.length) },
        { project: vars.projectRef }
      )
      if (typeof snippetId === 'string') sessionSnap.addResult(snippetId, data.rows)
    },
    onError: (error, vars, snippetId) => {
      // The logs mutation normalizes every failure to a message, so there is no finer category.
      track(
        'sql_editor_query_completed',
        { source: 'logs', result: 'error', errorType: 'logs_query_error' },
        { project: vars.projectRef }
      )
      if (typeof snippetId === 'string') sessionSnap.addResultError(snippetId, error)
    },
  })

  const executeLogsQuery = useCallback(
    (sql: SafeLogSqlFragment) => {
      if (isExecuting || projectRef === undefined) return

      if (!isOtelLogsEnabled) {
        getSqlEditorSessionSnapshot().addResultError(id, {
          message: "Querying logs from the SQL editor isn't available for this project yet.",
        })
        return
      }

      // Re-read imperatively so a range picked immediately before the run is
      // honored; relative ranges re-resolve against `now` here.
      const range = resolveLogTimeRange(
        getSqlEditorSessionSnapshot().logRange[id] ?? DEFAULT_LOG_TIME_RANGE
      )

      mutate({ projectRef, sql, range, endpoint: QUERY_SOURCE_REGISTRY.logs.endpoint })

      track('sql_editor_query_run_button_clicked', { source: 'logs', hasSelection })
    },
    [id, hasSelection, isExecuting, isOtelLogsEnabled, mutate, projectRef, track]
  )

  const isExecutingCurrentSnippet = isExecuting && executingSnippetId === id
  return useMemo(
    () => ({ executeLogsQuery, isExecuting, isExecutingCurrentSnippet }),
    [executeLogsQuery, isExecuting, isExecutingCurrentSnippet]
  )
}
