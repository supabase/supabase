import { getUnifiedLogsQuery } from '../UnifiedLogs.queries'
import { QuerySearchParamsType } from '../UnifiedLogs.types'
import { type TimeRange } from '@/data/content/notebooks/notebook-schema'
import { type SafeLogSqlFragment, safeSql } from '@/data/logs/safe-analytics-sql'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'
import { toLogsTimeRange } from '@/hooks/analytics/useOpenLogsQuery.utils'

export const getUnifiedLogsEditorSql = (search: QuerySearchParamsType): SafeLogSqlFragment =>
  safeSql`${getUnifiedLogsQuery(search)}ORDER BY timestamp DESC
LIMIT 100`

export const getUnifiedLogsEditorTimeRange = (search: QuerySearchParamsType): TimeRange => {
  if (search.date?.length !== 2) return DEFAULT_LOG_TIME_RANGE
  const [from, to] = search.date
  return toLogsTimeRange(from, to)
}
