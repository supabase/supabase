import { useNavigate } from '@tanstack/react-router'
import { useFlag, useParams } from 'common'

import { useIsExplorerEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { useCreateQuery } from '@/components/interfaces/Explorer/hooks'
import { generateSnippetTitle } from '@/components/interfaces/SQLEditor/SQLEditor.constants'
import { createSqlSnippetSkeletonV2 } from '@/components/interfaces/SQLEditor/SQLEditor.utils'
import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useProfile } from '@/lib/profile'
import { useSqlEditorSaveCoordinator } from '@/state/sql-editor/sql-editor-save-coordinator'
import { useSqlEditorSessionSnapshot } from '@/state/sql-editor/sql-editor-session-state'
import { useSqlEditorV2StateSnapshot } from '@/state/sql-editor/sql-editor-state'

/** Same gate the SQL editor and Explorer use for the logs source, so the query can run there */
export const useCanOpenLogsQuery = () => {
  const isLogsSourceEnabled = useFlag('sqlEditorLogsSource')
  const isOtelLogsEnabled = useFlag('otelLegacyLogs')
  return isLogsSourceEnabled && isOtelLogsEnabled
}

/** Where `useOpenLogsQuery` opens a query, for labels. */
export const useLogsQueryDestination = () =>
  useIsExplorerEnabled() ? ('Explorer' as const) : ('SQL editor' as const)

// Reports and the logs editors roll out independently. The same SQL must run in both.
export const useReportQueryDestination = () => {
  const reportsOtel = useFlag('otelReports')
  const logsOtel = useFlag('otelLegacyLogs')
  const canOpenLogsQuery = useCanOpenLogsQuery()
  const destination = useLogsQueryDestination()
  if (reportsOtel !== logsOtel) return null
  return canOpenLogsQuery ? destination : 'Logs Explorer'
}

/**
 * Opens a logs query as a new query in Explorer when it is enabled, otherwise in the SQL
 * editor. Explorer doesn't list saved logs queries yet, so the SQL editor stays the home for
 * those until it does.
 *
 * Mount it only behind `useCanOpenLogsQuery`: it needs the SQL editor's save coordinator, and
 * without the logs source the query can't run in either editor anyway.
 */
export const useOpenLogsQuery = () => {
  const navigate = useNavigate()
  const { ref } = useParams()
  const { profile } = useProfile()
  const { data: project } = useSelectedProjectQuery()
  const isExplorerEnabled = useIsExplorerEnabled()
  const { createQuery } = useCreateQuery()
  const sqlEditorSnap = useSqlEditorV2StateSnapshot()
  const sessionSnap = useSqlEditorSessionSnapshot()
  const { requestSave } = useSqlEditorSaveCoordinator()

  const openLogsQuery = ({
    sql,
    timeRange = DEFAULT_LOG_TIME_RANGE,
  }: {
    sql: string
    timeRange?: TimeRange
  }) => {
    const name = generateSnippetTitle()

    if (isExplorerEnabled) {
      createQuery({ sql, name, source: { _tag: 'logs', time_range: timeRange } })
      return
    }

    if (!ref || !project || !profile) return

    const snippet = createSqlSnippetSkeletonV2({
      name,
      sql,
      owner_id: profile.id,
      project_id: project.id,
      source: 'logs',
    })
    sqlEditorSnap.addSnippet({ projectRef: ref, snippet })
    sessionSnap.setLogRange(snippet.id, timeRange)
    requestSave(snippet.id)

    void navigate({ to: '/project/$ref/sql/$id', params: { ref, id: snippet.id } })
  }

  return { openLogsQuery }
}
