import { IS_PLATFORM } from 'common'
import dayjs from 'dayjs'

import type { DatetimeHelper, FilterTableSet, LogTemplate } from './Logs.types'
import { getPipelineIdBigQuerySql } from '@/data/logs/pipeline-logs'
import { analyticsLiteral, safeSql, type SafeLogSqlFragment } from '@/data/logs/safe-analytics-sql'
import { DOCS_URL } from '@/lib/constants'

export const LOGS_EXPLORER_DOCS_URL = `${DOCS_URL}/guides/platform/logs#querying-with-the-logs-explorer`

export const LOGS_LARGE_DATE_RANGE_DAYS_THRESHOLD = 2 // IN DAYS

export const TEMPLATES: LogTemplate[] = [
  {
    label: 'Recent Errors',
    mode: 'simple',
    searchString: '[Ee]rror|\\s[45][0-9][0-9]\\s',
    for: ['api'],
  },
  {
    label: 'Commits',
    mode: 'simple',
    searchString: 'COMMIT',
    for: ['database'],
  },
  {
    label: 'Commits By User',
    description: 'Count of commits made by users on the database',
    mode: 'custom',
    searchString: `select
  p.user_name,
  count(*) as count
from postgres_logs
  left join unnest(metadata) as m on true
  left join unnest(m.parsed) as p on true
where
  regexp_contains(event_message, 'COMMIT')
group by
  p.user_name
  `,
    for: ['database'],
  },
  {
    label: 'Metadata IP',
    description: 'List all IP addresses that used the Supabase API',
    mode: 'custom',
    searchString: `select
  cast(timestamp as datetime) as timestamp,
  h.x_real_ip
from edge_logs
  left join unnest(metadata) as m on true
  left join unnest(m.request) as r on true
  left join unnest(r.headers) as h on true
where h.x_real_ip is not null
`,
    for: ['api'],
  },
  {
    label: 'Requests by Geography',
    description: 'List all ISO 3166-1 alpha-2 country codes that used the Supabase API',
    mode: 'custom',
    searchString: `select
  cf.country,
  count(*) as count
from edge_logs
  left join unnest(metadata) as m on true
  left join unnest(m.request) as r on true
  left join unnest(r.cf) as cf on true
group by
  cf.country
order by
  count desc
`,
    for: ['api'],
  },
  {
    label: 'Slow Response Time',
    mode: 'custom',
    description: 'List all Supabase API requests that are slow',
    searchString: `select
  cast(timestamp as datetime) as timestamp,
  event_message,
  r.origin_time
from edge_logs
  cross join unnest(metadata) as m
  cross join unnest(m.response) as r
where
  r.origin_time > 1000
order by
  timestamp desc
limit 100
`,
    for: ['api'],
  },
  {
    label: '500 Request Codes',
    description: 'List all Supabase API requests that responded witha 5XX status code',
    mode: 'custom',
    searchString: `select
  cast(timestamp as datetime) as timestamp,
  event_message,
  r.status_code
from edge_logs
  cross join unnest(metadata) as m
  cross join unnest(m.response) as r
where
  r.status_code >= 500
order by
  timestamp desc
limit 100
`,
    for: ['api'],
  },
  {
    label: 'Top Paths',
    description: 'List the most requested Supabase API paths',
    mode: 'custom',
    searchString: `select
  r.path as path,
  r.search as params,
  count(timestamp) as c
from edge_logs
  cross join unnest(metadata) as m
  cross join unnest(m.request) as r
group by
  path,
  params
order by
  c desc
limit 100
`,
    for: ['api'],
  },
  {
    label: 'REST Requests',
    description: 'List all PostgREST requests',
    mode: 'custom',
    searchString: `select
  cast(timestamp as datetime) as timestamp,
  event_message
from edge_logs
  cross join unnest(metadata) as m
  cross join unnest(m.request) as r
where
  path like '%rest/v1%'
order by
  timestamp desc
limit 100
`,
    for: ['api'],
  },
  {
    label: 'Errors',
    description: 'List all Postgres error messages with ERROR, FATAL, or PANIC severity',
    mode: 'custom',
    searchString: `select
  cast(t.timestamp as datetime) as timestamp,
  p.error_severity,
  event_message
from postgres_logs as t
  cross join unnest(metadata) as m
  cross join unnest(m.parsed) as p
where
  p.error_severity in ('ERROR', 'FATAL', 'PANIC')
order by
  timestamp desc
limit 100
`,
    for: ['database'],
  },
  {
    label: 'Error Count by User',
    description: 'Count of errors by users',
    mode: 'custom',
    searchString: `select
  count(t.timestamp) as count,
  p.user_name,
  p.error_severity
from postgres_logs as t
  cross join unnest(metadata) as m
  cross join unnest(m.parsed) as p
where
  p.error_severity in ('ERROR', 'FATAL', 'PANIC')
group by
  p.user_name,
  p.error_severity
order by
  count desc
limit 100
`,
    for: ['database'],
  },
  {
    label: 'Auth Endpoint Events',
    description: 'Endpoint events filtered by path',
    mode: 'custom',
    searchString: `select
  t.timestamp,
  event_message
from auth_logs as t
where
  regexp_contains(event_message,"level.{3}(info|warning||error|fatal)")
  -- and regexp_contains(event_message,"path.{3}(/token|/recover|/signup|/otp)")
limit 100
`,
    for: ['database'],
  },
  {
    label: 'Auth Audit Logs',
    description: 'Audit logs for auth events',
    mode: 'custom',
    searchString: `select
  cast(timestamp as datetime) as timestamp,
  event_message, metadata 
from auth_audit_logs 
limit 10
`,
    for: ['database'],
  },
  {
    label: 'Storage Object Requests',
    description: 'Number of requests done on Storage Objects',
    mode: 'custom',
    searchString: `select
  r.method as http_verb,
  r.path as filepath,
  count(*) as num_requests
from edge_logs
  cross join unnest(metadata) as m
  cross join unnest(m.request) AS r
  cross join unnest(r.headers) AS h
where
  path like '%storage/v1/object/%'
group by
  r.path, r.method
order by
  num_requests desc
limit 100
`,
    for: ['api'],
  },
  {
    label: 'Storage Egress Requests',
    description: 'Check the number of requests done on Storage Affecting Egress',
    mode: 'custom',
    searchString: `select
  request.method as http_verb,
  request.path as filepath,
  (responseHeaders.cf_cache_status = 'HIT') as cached,
  count(*) as num_requests
from
  edge_logs
  cross join unnest(metadata) as metadata
  cross join unnest(metadata.request) as request
  cross join unnest(metadata.response) as response
  cross join unnest(response.headers) as responseHeaders
where
  (path like '%storage/v1/object/%' or path like '%storage/v1/render/%')
  and request.method = 'GET'
group by 1, 2, 3
order by num_requests desc
limit 100;
`,
    for: ['api'],
  },
  {
    label: 'Storage Top Cache Misses',
    description: 'The top Storage requests that miss caching',
    mode: 'custom',
    searchString: `select
  r.path as path,
  r.search as search,
  count(id) as count
from edge_logs f
  cross join unnest(f.metadata) as m
  cross join unnest(m.request) as r
  cross join unnest(m.response) as res
  cross join unnest(res.headers) as h
where starts_with(r.path, '/storage/v1/object')
  and r.method = 'GET'
  and h.cf_cache_status in ('MISS', 'NONE/UNKNOWN', 'EXPIRED', 'BYPASS', 'DYNAMIC')
group by path, search
order by count desc
limit 100;
`,
    for: ['api'],
  },
]

// ClickHouse rewrites of the custom BigQuery templates above, used when the OTEL
// logs engine is on. Keyed by template label. Simple-mode templates are plain
// event_message searches that work unchanged, so they have no entry here.
const OTEL_TEMPLATE_SEARCH_STRINGS: Record<string, string> = {
  'Commits By User': `select
  log_attributes['parsed.user_name'] as user_name,
  count() as count
from logs
where source = 'postgres_logs'
  and event_message like '%COMMIT%'
group by user_name
order by count desc
limit 100`,
  'Metadata IP': `select
  timestamp,
  log_attributes['request.headers.x_real_ip'] as x_real_ip
from logs
where source = 'edge_logs'
  and log_attributes['request.headers.x_real_ip'] != ''
order by timestamp desc
limit 100`,
  'Requests by Geography': `select
  log_attributes['request.cf.country'] as country,
  count() as count
from logs
where source = 'edge_logs'
group by country
order by count desc
limit 100`,
  'Slow Response Time': `select
  timestamp,
  event_message,
  toInt32OrZero(log_attributes['response.origin_time']) as origin_time
from logs
where source = 'edge_logs'
  and toInt32OrZero(log_attributes['response.origin_time']) > 1000
order by timestamp desc
limit 100`,
  '500 Request Codes': `select
  timestamp,
  event_message,
  toInt32OrZero(log_attributes['response.status_code']) as status_code
from logs
where source = 'edge_logs'
  and toInt32OrZero(log_attributes['response.status_code']) >= 500
order by timestamp desc
limit 100`,
  'Top Paths': `select
  log_attributes['request.path'] as path,
  log_attributes['request.search'] as params,
  count() as c
from logs
where source = 'edge_logs'
group by path, params
order by c desc
limit 100`,
  'REST Requests': `select
  timestamp,
  event_message
from logs
where source = 'edge_logs'
  and log_attributes['request.path'] like '%rest/v1%'
order by timestamp desc
limit 100`,
  Errors: `select
  timestamp,
  log_attributes['parsed.error_severity'] as error_severity,
  event_message
from logs
where source = 'postgres_logs'
  and log_attributes['parsed.error_severity'] in ('ERROR', 'FATAL', 'PANIC')
order by timestamp desc
limit 100`,
  'Error Count by User': `select
  count() as count,
  log_attributes['parsed.user_name'] as user_name,
  log_attributes['parsed.error_severity'] as error_severity
from logs
where source = 'postgres_logs'
  and log_attributes['parsed.error_severity'] in ('ERROR', 'FATAL', 'PANIC')
group by user_name, error_severity
order by count desc
limit 100`,
  'Auth Endpoint Events': `select
  timestamp,
  event_message
from logs
where source = 'auth_logs'
  and match(event_message, 'level.{3}(info|warning|error|fatal)')
order by timestamp desc
limit 100`,
  'Auth Audit Logs': `select
  timestamp,
  event_message,
  log_attributes
from logs
where source = 'auth_audit_logs'
order by timestamp desc
limit 10`,
  'Storage Object Requests': `select
  log_attributes['request.method'] as http_verb,
  log_attributes['request.path'] as filepath,
  count() as num_requests
from logs
where source = 'edge_logs'
  and log_attributes['request.path'] like '%storage/v1/object/%'
group by http_verb, filepath
order by num_requests desc
limit 100`,
  'Storage Egress Requests': `select
  log_attributes['request.method'] as http_verb,
  log_attributes['request.path'] as filepath,
  (log_attributes['response.headers.cf_cache_status'] = 'HIT') as cached,
  count() as num_requests
from logs
where source = 'edge_logs'
  and (
    log_attributes['request.path'] like '%storage/v1/object/%'
    or log_attributes['request.path'] like '%storage/v1/render/%'
  )
  and log_attributes['request.method'] = 'GET'
group by http_verb, filepath, cached
order by num_requests desc
limit 100`,
  'Storage Top Cache Misses': `select
  log_attributes['request.path'] as path,
  log_attributes['request.search'] as search,
  count() as count
from logs
where source = 'edge_logs'
  and startsWith(log_attributes['request.path'], '/storage/v1/object')
  and log_attributes['request.method'] = 'GET'
  and log_attributes['response.headers.cf_cache_status'] in ('MISS', 'NONE/UNKNOWN', 'EXPIRED', 'BYPASS', 'DYNAMIC')
group by path, search
order by count desc
limit 100`,
}

/**
 * Self-hosted Logflare's `logs.all` endpoint has no `auth_audit_logs` source, but
 * GoTrue also writes its audit events to `auth_logs`, tagged with `auth_audit_event`.
 */
export const SELF_HOSTED_AUTH_AUDIT_LOGS_QUERY = safeSql`select
  timestamp,
  event_message,
  metadata
from auth_logs
where regexp_contains(event_message, 'auth_audit_event')
order by timestamp desc
limit 10`

const SELF_HOSTED_TEMPLATE_SEARCH_STRINGS: Record<string, string> = {
  'Auth Audit Logs': SELF_HOSTED_AUTH_AUDIT_LOGS_QUERY,
}

/**
 * Templates that fail on self-hosted Logflare's Postgres backend, which can't
 * translate `cast(... as datetime)` or column aliases used in `where`,
 * `group by` and `order by` (Logflare/logflare#4378).
 */
const TEMPLATES_UNSUPPORTED_ON_SELF_HOSTED = new Set([
  'Metadata IP',
  'Requests by Geography',
  'Slow Response Time',
  '500 Request Codes',
  'Top Paths',
  'REST Requests',
  'Errors',
  'Error Count by User',
  'Storage Object Requests',
  'Storage Egress Requests',
  'Storage Top Cache Misses',
])

/**
 * Returns the log templates for the active engine. On the OTEL/ClickHouse engine
 * the custom templates, written for BigQuery, are swapped for their ClickHouse
 * rewrites. On self-hosted, templates the self-hosted Logflare backend can't run
 * are dropped, and Auth Audit Logs is swapped for an `auth_logs` query.
 */
export function getLogsTemplates(
  useOtel: boolean,
  isPlatform: boolean = IS_PLATFORM
): LogTemplate[] {
  if (useOtel) return replaceTemplateSearchStrings(TEMPLATES, OTEL_TEMPLATE_SEARCH_STRINGS)
  if (isPlatform) return TEMPLATES

  const selfHostedTemplates = TEMPLATES.filter(
    (template) => !template.label || !TEMPLATES_UNSUPPORTED_ON_SELF_HOSTED.has(template.label)
  )
  return replaceTemplateSearchStrings(selfHostedTemplates, SELF_HOSTED_TEMPLATE_SEARCH_STRINGS)
}

function replaceTemplateSearchStrings(
  templates: LogTemplate[],
  searchStrings: Record<string, string>
): LogTemplate[] {
  return templates.map((template) => {
    const searchString = template.label && searchStrings[template.label]
    return searchString ? { ...template, searchString } : template
  })
}

type SqlFilterFn = (value: any) => SafeLogSqlFragment
export type SqlFilterEntry = SafeLogSqlFragment | SqlFilterFn

const _SQL_FILTER_COMMON: Record<string, SqlFilterEntry> = {
  search_query: (value: string) =>
    safeSql`regexp_contains(event_message, ${analyticsLiteral(value)})`,
}

// Auth logs always emit `level: info` even for failed requests, so HTTP status
// is the reliable severity signal. Shared by the severity filter, the chart,
// and the table badge so all three agree: 5xx (or level error/fatal) = error,
// 4xx (or level warning) = warning, everything else = info. IFNULL keeps each
// condition strictly boolean (never NULL) so the info condition can safely
// negate the other two when a row has no status or no level.
export const AUTH_LOG_ERROR_CONDITION: SafeLogSqlFragment = safeSql`IFNULL(metadata.level, '') IN ('error', 'fatal') OR IFNULL(SAFE_CAST(metadata.status AS INT64), 0) >= 500`
export const AUTH_LOG_WARNING_CONDITION: SafeLogSqlFragment = safeSql`IFNULL(metadata.level, '') = 'warning' OR IFNULL(SAFE_CAST(metadata.status AS INT64), 0) BETWEEN 400 AND 499`
export const AUTH_LOG_INFO_CONDITION: SafeLogSqlFragment = safeSql`NOT (${AUTH_LOG_ERROR_CONDITION}) AND NOT (${AUTH_LOG_WARNING_CONDITION})`

export const SQL_FILTER_TEMPLATES: Record<string, Record<string, SqlFilterEntry>> = {
  postgres_logs: {
    ..._SQL_FILTER_COMMON,
    database: (value: string) => safeSql`identifier = ${analyticsLiteral(value)}`,
    'severity.error': safeSql`parsed.error_severity in ('ERROR', 'FATAL', 'PANIC')`,
    'severity.noError': safeSql`parsed.error_severity not in ('ERROR', 'FATAL', 'PANIC')`,
    'severity.log': safeSql`parsed.error_severity = 'LOG'`,
  },
  edge_logs: {
    ..._SQL_FILTER_COMMON,
    database: (value: string) => safeSql`identifier = ${analyticsLiteral(value)}`,
    'status_code.error': safeSql`response.status_code between 500 and 599`,
    'status_code.success': safeSql`response.status_code between 200 and 299`,
    'status_code.warning': safeSql`response.status_code between 400 and 499`,

    'product.database': safeSql`request.path like '/rest/%' or request.path like '/graphql/%'`,
    'product.storage': safeSql`request.path like '/storage/%'`,
    'product.auth': safeSql`request.path like '/auth/%'`,
    'product.realtime': safeSql`request.path like '/realtime/%'`,

    'method.get': safeSql`request.method = 'GET'`,
    'method.post': safeSql`request.method = 'POST'`,
    'method.put': safeSql`request.method = 'PUT'`,
    'method.patch': safeSql`request.method = 'PATCH'`,
    'method.delete': safeSql`request.method = 'DELETE'`,
    'method.options': safeSql`request.method = 'OPTIONS'`,
  },
  function_edge_logs: {
    ..._SQL_FILTER_COMMON,
    'status_code.error': safeSql`response.status_code between 500 and 599`,
    'status_code.success': safeSql`response.status_code between 200 and 299`,
    'status_code.warning': safeSql`response.status_code between 400 and 499`,
  },
  function_logs: {
    ..._SQL_FILTER_COMMON,
    'severity.error': safeSql`metadata.level = 'error'`,
    'severity.notError': safeSql`metadata.level != 'error'`,
    'severity.log': safeSql`metadata.level = 'log'`,
    'severity.info': safeSql`metadata.level = 'info'`,
    'severity.debug': safeSql`metadata.level = 'debug'`,
    'severity.warn': safeSql`metadata.level = 'warn'`,
  },
  auth_logs: {
    ..._SQL_FILTER_COMMON,
    'severity.error': AUTH_LOG_ERROR_CONDITION,
    'severity.warning': AUTH_LOG_WARNING_CONDITION,
    'severity.info': AUTH_LOG_INFO_CONDITION,
    'status_code.server_error': safeSql`cast(metadata.status as int64) between 500 and 599`,
    'status_code.client_error': safeSql`cast(metadata.status as int64) between 400 and 499`,
    'status_code.redirection': safeSql`cast(metadata.status as int64) between 300 and 399`,
    'status_code.success': safeSql`cast(metadata.status as int64) between 200 and 299`,
    'endpoints.admin': safeSql`REGEXP_CONTAINS(metadata.path, "/admin")`,
    'endpoints.signup': safeSql`REGEXP_CONTAINS(metadata.path, "/signup|/invite|/verify")`,
    'endpoints.authentication': safeSql`REGEXP_CONTAINS(metadata.path, "/token|/authorize|/callback|/otp|/magiclink")`,
    'endpoints.recover': safeSql`REGEXP_CONTAINS(metadata.path, "/recover")`,
    'endpoints.user': safeSql`REGEXP_CONTAINS(metadata.path, "/user")`,
    'endpoints.logout': safeSql`REGEXP_CONTAINS(metadata.path, "/logout")`,
  },
  realtime_logs: {
    ..._SQL_FILTER_COMMON,
  },
  storage_logs: {
    ..._SQL_FILTER_COMMON,
  },
  postgrest_logs: {
    ..._SQL_FILTER_COMMON,
    database: (value: string) => safeSql`identifier = ${analyticsLiteral(value)}`,
  },
  pgbouncer_logs: {
    ..._SQL_FILTER_COMMON,
  },
  supavisor_logs: {
    ..._SQL_FILTER_COMMON,
    database: (value: string) => safeSql`m.project like ${analyticsLiteral(value + '%')}`,
  },
  pg_upgrade_logs: {
    ..._SQL_FILTER_COMMON,
  },
  pg_cron_logs: {
    ..._SQL_FILTER_COMMON,
  },
  etl_replication_logs: {
    ..._SQL_FILTER_COMMON,
    // Pipelines queries alias the table as `t` so the row can be read as JSON.
    pipeline_id: (value: string | number) =>
      safeSql`${getPipelineIdBigQuerySql(safeSql`t`)} = ${analyticsLiteral(String(value))}`,
  },
}

export enum LogsTableName {
  EDGE = 'edge_logs',
  POSTGRES = 'postgres_logs',
  FUNCTIONS = 'function_logs',
  FN_EDGE = 'function_edge_logs',
  AUTH = 'auth_logs',
  AUTH_AUDIT = 'auth_audit_logs',
  REALTIME = 'realtime_logs',
  STORAGE = 'storage_logs',
  POSTGREST = 'postgrest_logs',
  SUPAVISOR = 'supavisor_logs',
  PGBOUNCER = 'pgbouncer_logs',
  PG_UPGRADE = 'pg_upgrade_logs',
  PG_CRON = 'pg_cron_logs',
  PIPELINES = 'etl_replication_logs',
  MULTIGRES = 'multigres_logs',
}

export const LOGS_TABLES = {
  api: LogsTableName.EDGE,
  database: LogsTableName.POSTGRES,
  functions: LogsTableName.FUNCTIONS,
  fn_edge: LogsTableName.FN_EDGE,
  auth: LogsTableName.AUTH,
  realtime: LogsTableName.REALTIME,
  storage: LogsTableName.STORAGE,
  postgrest: LogsTableName.POSTGREST,
  supavisor: LogsTableName.SUPAVISOR,
  pg_upgrade: LogsTableName.PG_UPGRADE,
  pg_cron: LogsTableName.POSTGRES,
  pgbouncer: LogsTableName.PGBOUNCER,
  pipelines: LogsTableName.PIPELINES,
  multigres: LogsTableName.MULTIGRES,
}

export const LOGS_SOURCE_DESCRIPTION = {
  [LogsTableName.EDGE]: 'Logs obtained from the network edge, containing all API requests',
  [LogsTableName.POSTGRES]: 'Database logs obtained directly from Postgres',
  [LogsTableName.FUNCTIONS]: 'Function logs generated from runtime execution',
  [LogsTableName.FN_EDGE]: 'Function call logs, containing the request and response',
  [LogsTableName.AUTH]: 'Errors, warnings, and performance details from the auth service',
  [LogsTableName.AUTH_AUDIT]: 'Audit records of user signups, logins, and account changes',
  [LogsTableName.REALTIME]: 'Realtime server for Postgres logical replication broadcasting',
  [LogsTableName.STORAGE]: 'Object storage logs',
  [LogsTableName.POSTGREST]: 'RESTful API web server logs',
  [LogsTableName.SUPAVISOR]: 'Shared connection pooler logs for PostgreSQL',
  [LogsTableName.PGBOUNCER]: 'Dedicated connection pooler for PostgreSQL',
  [LogsTableName.PG_UPGRADE]: 'Logs generated by the Postgres version upgrade process',
  [LogsTableName.PG_CRON]: 'Postgres logs from pg_cron cron jobs',
  [LogsTableName.PIPELINES]: 'Logs from Pipelines replicating data to your destinations',
  [LogsTableName.MULTIGRES]: 'Logs from the Multigres high availability service',
}

/**
 * Sources that self-hosted Logflare's `logs.all` endpoint doesn't define, so
 * querying them on self-hosted always fails.
 */
export const LOGS_SOURCES_UNAVAILABLE_ON_SELF_HOSTED: ReadonlySet<LogsTableName> = new Set([
  LogsTableName.AUTH_AUDIT,
  LogsTableName.SUPAVISOR,
  LogsTableName.PG_UPGRADE,
  LogsTableName.PIPELINES,
  LogsTableName.MULTIGRES,
])

export const FILTER_OPTIONS: FilterTableSet = {
  // Postgres logs
  postgres_logs: {
    severity: {
      label: 'Severity',
      key: 'severity',
      options: [
        {
          key: 'error',
          label: 'Error',
          description: 'Show all events with ERROR, PANIC, or FATAL',
        },
        {
          key: 'noError',
          label: 'No Error',
          description: 'Show all non-error events',
        },
        {
          key: 'log',
          label: 'Log',
          description: 'Show all events that are log severity',
        },
      ],
    },
  },

  // Edge logs
  edge_logs: {
    status_code: {
      label: 'Status',
      key: 'status_code',
      options: [
        {
          key: 'error',
          label: 'Error',
          description: '500 error codes',
        },
        {
          key: 'success',
          label: 'Success',
          description: '200 codes',
        },
        {
          key: 'warning',
          label: 'Warning',
          description: '400 codes',
        },
      ],
    },
    product: {
      label: 'Product',
      key: 'product',
      options: [
        {
          key: 'database',
          label: 'Database',
          description: '',
        },
        {
          key: 'auth',
          label: 'Auth',
          description: '',
        },
        {
          key: 'storage',
          label: 'Storage',
          description: '',
        },
        {
          key: 'realtime',
          label: 'Realtime',
          description: '',
        },
      ],
    },
    method: {
      label: 'Method',
      key: 'method',
      options: [
        {
          key: 'get',
          label: 'GET',
          description: '',
        },
        {
          key: 'options',
          label: 'OPTIONS',
          description: '',
        },
        {
          key: 'put',
          label: 'PUT',
          description: '',
        },
        {
          key: 'post',
          label: 'POST',
          description: '',
        },
        {
          key: 'patch',
          label: 'PATCH',
          description: '',
        },
        {
          key: 'delete',
          label: 'DELETE',
          description: '',
        },
      ],
    },
  },
  // function_edge_logs
  ...(IS_PLATFORM
    ? {
        function_edge_logs: {
          status_code: {
            label: 'Status',
            key: 'status_code',
            options: [
              {
                key: 'error',
                label: 'Error',
                description: '500 error codes',
              },
              {
                key: 'success',
                label: 'Success',
                description: '200 codes',
              },
              {
                key: 'warning',
                label: 'Warning',
                description: '400 codes',
              },
            ],
          },
        },
      }
    : {}),
  // function_logs
  function_logs: {
    severity: {
      label: 'Severity',
      key: 'severity',
      options: [
        {
          key: 'error',
          label: 'Error',
          description: 'Show all events that are "error" severity',
        },
        {
          key: 'warn',
          label: 'Warning',
          description: 'Show all events that are "warn" severity',
        },
        {
          key: 'info',
          label: 'Info',
          description: 'Show all events that are "info" severity',
        },
        {
          key: 'debug',
          label: 'Debug',
          description: 'Show all events that are "debug" severity',
        },
        {
          key: 'log',
          label: 'Log',
          description: 'Show all events that are "log" severity',
        },
      ],
    },
  },

  // auth logs
  auth_logs: {
    severity: {
      label: 'Severity',
      key: 'severity',
      options: [
        {
          key: 'error',
          label: 'Error',
          description: 'Show all events that have error or fatal severity',
        },
        {
          key: 'warning',
          label: 'Warning',
          description: 'Show all events that have warning severity',
        },
        {
          key: 'info',
          label: 'Info',
          description: 'Show all events that have info severity',
        },
      ],
    },
    status_code: {
      label: 'Status Code',
      key: 'status_code',
      options: [
        {
          key: 'server_error',
          label: 'Server Error',
          description: 'Show all requests with 5XX status code',
        },
        {
          key: 'client_error',
          label: 'Client Error',
          description: 'Show all requests with 4XX status code',
        },
        {
          key: 'redirection',
          label: 'Redirection',
          description: 'Show all requests that have 3XX status code',
        },
        {
          key: 'success',
          label: 'Success',
          description: 'Show all requests that have 2XX status code',
        },
      ],
    },
    endpoints: {
      label: 'Endpoints',
      key: 'endpoints',
      options: [
        {
          key: 'admin',
          label: 'Admin',
          description: 'Show all admin requests',
        },
        {
          key: 'signup',
          label: 'Sign up',
          description: 'Show all signup and authorization requests',
        },
        {
          key: 'recover',
          label: 'Password Recovery',
          description: 'Show all password recovery requests',
        },
        {
          key: 'authentication',
          label: 'Authentication',
          description: 'Show all authentication flow requests (login, otp, and Oauth2)',
        },
        {
          key: 'user',
          label: 'User',
          description: 'Show all user data requests',
        },
        {
          key: 'logout',
          label: 'Logout',
          description: 'Show all logout requests',
        },
      ],
    },
  },
}

export const LOGS_TAILWIND_CLASSES = {
  log_selection_x_padding: 'px-8',
  space_y: 'px-6',
}

export const PREVIEWER_DATEPICKER_HELPERS: DatetimeHelper[] = [
  {
    text: 'Last 15 minutes',
    calcFrom: () => dayjs().subtract(15, 'minute').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 30 minutes',
    calcFrom: () => dayjs().subtract(30, 'minute').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last hour',
    calcFrom: () => dayjs().subtract(1, 'hour').toISOString(),
    calcTo: () => '',
    default: true,
  },
  {
    text: 'Last 3 hours',
    calcFrom: () => dayjs().subtract(3, 'hour').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 24 hours',
    calcFrom: () => dayjs().subtract(1, 'day').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 2 days',
    calcFrom: () => dayjs().subtract(2, 'day').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 3 days',
    calcFrom: () => dayjs().subtract(3, 'day').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 5 days',
    calcFrom: () => dayjs().subtract(5, 'day').toISOString(),
    calcTo: () => '',
  },
]
export const EXPLORER_DATEPICKER_HELPERS: DatetimeHelper[] = [
  {
    text: 'Last hour',
    calcFrom: () => dayjs().subtract(1, 'hour').toISOString(),
    calcTo: () => '',
    default: true,
  },
  {
    text: 'Last 3 hours',
    calcFrom: () => dayjs().subtract(3, 'hour').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 24 hours',
    calcFrom: () => dayjs().subtract(1, 'day').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 3 days',
    calcFrom: () => dayjs().subtract(3, 'day').toISOString(),
    calcTo: () => '',
  },
  {
    text: 'Last 7 days',
    calcFrom: () => dayjs().subtract(7, 'day').toISOString(),
    calcTo: () => '',
  },
]

export const getDefaultHelper = (helpers: DatetimeHelper[]) =>
  helpers.find((helper) => helper.default) || helpers[0]

export const TIER_QUERY_LIMITS: {
  [x: string]: { text: string; value: 1 | 7 | 28 | 90; unit: 'day'; promptUpgrade: boolean }
} = {
  FREE: { text: '1 day', value: 1, unit: 'day', promptUpgrade: true },
  PRO: { text: '7 days', value: 7, unit: 'day', promptUpgrade: true },
  PAYG: { text: '7 days', value: 7, unit: 'day', promptUpgrade: true },
  TEAM: { text: '28 days', value: 28, unit: 'day', promptUpgrade: true },
  ENTERPRISE: { text: '90 days', value: 90, unit: 'day', promptUpgrade: false },
  PLATFORM: { text: '1 day', value: 1, unit: 'day', promptUpgrade: false },
}

export const LOG_ROUTES_WITH_REPLICA_SUPPORT = [
  '/project/$ref/logs/edge-logs',
  '/project/$ref/logs/pooler-logs',
  '/project/$ref/logs/postgres-logs',
  '/project/$ref/logs/postgrest-logs',
]
