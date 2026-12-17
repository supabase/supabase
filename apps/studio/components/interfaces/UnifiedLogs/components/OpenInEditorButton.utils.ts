import { getUnifiedLogsQuery } from '../UnifiedLogs.queries'
import { QuerySearchParamsType } from '../UnifiedLogs.types'
import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { type SafeLogSqlFragment, safeSql } from '@/data/logs/safe-analytics-sql'
import { toLogsTimeRange } from '@/hooks/analytics/useOpenLogsQuery.utils'

/**
 * The row query behind the current view, without the page's cursor filter. The editors only
 * run logs SQL against the ClickHouse endpoint, so this is always the OTEL dialect.
 */
export const getUnifiedLogsEditorSql = (search: QuerySearchParamsType): SafeLogSqlFragment =>
  safeSql`${getUnifiedLogsQuery(search)}ORDER BY timestamp DESC
LIMIT 100`

/**
 * The view's time range travels as request params rather than SQL, so the editor needs it
 * separately. No date filter means the page's default window, which matches the editors'.
 */
export const getUnifiedLogsEditorTimeRange = (search: QuerySearchParamsType): TimeRange => {
  const [from, to] = search.date ?? []
  return toLogsTimeRange(from, to)
}
