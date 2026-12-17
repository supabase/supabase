import { BIGQUERY_LOG_TYPES, SEARCH_PARAMS_PARSER } from './UnifiedLogs.constants'
import { logsFilterGroupsToUrlParams } from './UnifiedLogs.filters'
import type { UnifiedLogType } from './UnifiedLogs.utils'

const servicePages = new Map<string, UnifiedLogType>([
  ['auth-logs', 'auth'],
  ['cron-logs', 'postgres'],
  ['pgcron-logs', 'postgres'],
  ['dedicated-pooler-logs', 'pgbouncer'],
  ['edge-functions-logs', 'edge function'],
  ['edge-logs', 'edge'],
  ['multigres-logs', 'multigres'],
  ['pg-upgrade-logs', 'pg_upgrade'],
  ['pipelines-logs', 'pipelines'],
  ['replication-logs', 'pipelines'],
  ['pooler-logs', 'supavisor'],
  ['postgres-logs', 'postgres'],
  ['postgrest-logs', 'postgrest'],
  ['realtime-logs', 'realtime'],
  ['storage-logs', 'storage'],
])

const cronFilters = logsFilterGroupsToUrlParams([
  {
    operator: 'or',
    filters: [
      { column: 'attribute.parsed.application_name', operator: '=', value: 'pg_cron' },
      { column: 'event_message', operator: '~~*', value: 'cron job' },
    ],
  },
])

// Keep bookmarked filters, selections and time ranges on the page that understands them.
export function getLegacyLogsRedirect(page: string, search: string, useOtel: boolean) {
  if (search) return null
  const type = servicePages.get(page)
  if (!type) return null

  const cron = page === 'cron-logs' || page === 'pgcron-logs'
  if (!useOtel && (cron || !BIGQUERY_LOG_TYPES.includes(type))) return null

  const filters = [`log_type:eq:${type}`]
  if (cron) filters.push(...cronFilters)
  return { filter: SEARCH_PARAMS_PARSER.filter.serialize(filters) }
}
