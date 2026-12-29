import { type Table as TTable } from '@tanstack/react-table'
import { cn } from 'ui'

import {
  BIGQUERY_LOG_TYPES,
  USER_ATTRIBUTABLE_LOG_TYPES,
  DEFAULT_LOG_TYPES,
  encodeUnifiedLogsSearchUpdate,
  LOG_TYPE_TO_SOURCE,
  LOG_TYPES,
  LOG_TYPES_LABELS,
} from './UnifiedLogs.constants'
import {
  isLogsFilterColumnValue,
  isLogsFilterGroupValue,
  type LogsFilter,
  logsFiltersToUrlParams,
  parseLogsFilterUrlParams,
} from './UnifiedLogs.filters'
import { ColumnSchema, FacetMetadataSchema, querySearchParamsSchema } from './UnifiedLogs.schema'
import type {
  QuerySearchParamsType,
  SearchParamsType,
  UnifiedLogsScope,
  UnifiedLogsSearchUpdate,
} from './UnifiedLogs.types'
import { LEVELS } from '@/components/ui/DataTable/DataTable.constants'
import { Option } from '@/components/ui/DataTable/DataTable.types'
import { deduplicateUnifiedLogs } from '@/data/logs/unified-logs.utils'

export type UnifiedLogType = keyof typeof LOG_TYPES_LABELS

export function getComputeLogsAvailability({
  isPlatform,
  flagsLoaded,
  computeEnabled,
}: {
  isPlatform: boolean
  flagsLoaded?: boolean
  computeEnabled: boolean
}) {
  const flagsReady = flagsLoaded === true

  return {
    canQueryCompute: isPlatform && flagsReady && computeEnabled,
    preserveComputeFilter: isPlatform && (!flagsReady || computeEnabled),
    readyToSyncFilters: !isPlatform || flagsReady,
  }
}

/**
 * Log types that the unified logs query reads for the current `log_type` column filter,
 * limited to `availableLogTypes`. Mirrors the source selection in `buildBaseWhere`: with no
 * `log_type` filter the query falls back to a pipeline, user, or default source set, so the
 * Log Type checkboxes show those sources as checked instead of showing nothing checked.
 */
export function getLogTypeSelection({
  filterValue,
  availableLogTypes,
  hasPipelineFilter = false,
  hasUserFilter = false,
  useOtel = true,
  scoped = false,
}: {
  filterValue: unknown
  availableLogTypes: string[]
  hasPipelineFilter?: boolean
  scoped?: boolean
  useOtel?: boolean
  hasUserFilter?: boolean
}) {
  const filter = isLogsFilterColumnValue(filterValue) ? filterValue : undefined
  const eligible = availableLogTypes.filter(
    (type) =>
      (useOtel || BIGQUERY_LOG_TYPES.includes(type)) &&
      (!hasPipelineFilter || type === 'pipelines') &&
      (!useOtel || !hasUserFilter || USER_ATTRIBUTABLE_LOG_TYPES.some((source) => source === type))
  )
  const checked = eligible.filter((type) => {
    if (!filter?.values.length) {
      return (
        scoped ||
        hasPipelineFilter ||
        (useOtel && hasUserFilter) ||
        DEFAULT_LOG_TYPES.some((source) => source === type)
      )
    }
    if (filter.operator === '<>') {
      return !filter.values.includes(type) && (scoped || type !== 'edge function runtime')
    }
    return filter.values.includes(type)
  })
  return { eligible, checked }
}

export function getLogTypeVisibility(
  visibility: Partial<Record<UnifiedLogType, boolean>>,
  scope?: UnifiedLogsScope
): Partial<Record<UnifiedLogType, boolean>> {
  const scopeLogTypes = scope?.filters
    .filter((filter) => filter.column === 'log_type' && filter.operator === '=')
    .map((filter) => filter.value)
  if (!scopeLogTypes?.length) return { ...visibility, 'edge function runtime': false }

  return Object.fromEntries(
    LOG_TYPES.map((logType) => [
      logType,
      scopeLogTypes.includes(logType) && visibility[logType] !== false,
    ])
  )
}

export const isOfferedFilter = (name: string, offeredFilters?: readonly string[]) =>
  !offeredFilters || offeredFilters.includes(name)

/**
 * Whether a table column filter belongs in the URL for a view that only offers some filters.
 * Built-in filter fields must be offered; anything else (log attributes) always is. A group is
 * offered only when every column in it is, since dropping one condition would narrow its OR.
 */
export const isOfferedColumnFilter = (
  { id, value }: { id: string; value: unknown },
  builtInFilterNames: readonly string[],
  offeredFilters?: readonly string[]
): boolean => {
  const isOfferedColumn = (column: string) =>
    !builtInFilterNames.includes(column) || isOfferedFilter(column, offeredFilters)
  if (isLogsFilterGroupValue(value))
    return value.filters.every(({ column }) => isOfferedColumn(column))
  return isOfferedColumn(id)
}

function encodeUnifiedLogsQueryKey(key: string): string {
  return key
    .replace(/#/g, '%23')
    .replace(/&/g, '%26')
    .replace(/\+/g, '%2B')
    .replace(/=/g, '%3D')
    .replace(/\?/g, '%3F')
}

function encodeUnifiedLogsQueryValue(value: string): string {
  const escaped = value
    .replace(/%/g, '%25')
    .replace(/\+/g, '%2B')
    .replace(/ /g, '+')
    .replace(/#/g, '%23')
    .replace(/&/g, '%26')
    .replace(/"/g, '%22')
    .replace(/'/g, '%27')
    .replace(/`/g, '%60')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')
  let result = ''
  for (let i = 0; i < escaped.length; i++) {
    result += escaped.charCodeAt(i) < 0x20 ? encodeURIComponent(escaped[i]) : escaped[i]
  }
  return result
}

function renderUnifiedLogsQueryString(searchParams: URLSearchParams): string {
  const entries: string[] = []
  for (const [key, value] of searchParams.entries()) {
    entries.push(`${encodeUnifiedLogsQueryKey(key)}=${encodeUnifiedLogsQueryValue(value)}`)
  }
  return entries.join('&')
}

export function serializeUnifiedLogsSearchParams(
  base: string,
  values: UnifiedLogsSearchUpdate
): string {
  const hashIndex = base.indexOf('#')
  const withoutHash = hashIndex === -1 ? base : base.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : base.slice(hashIndex)

  const queryIndex = withoutHash.indexOf('?')
  const pathname = queryIndex === -1 ? withoutHash : withoutHash.slice(0, queryIndex)
  const searchParams = new URLSearchParams(
    queryIndex === -1 ? '' : withoutHash.slice(queryIndex + 1)
  )

  const wirePatch = encodeUnifiedLogsSearchUpdate(values)
  for (const [key, value] of Object.entries(wirePatch)) {
    if (value === undefined) {
      searchParams.delete(key)
    } else {
      searchParams.set(key, String(value))
    }
  }

  const query = renderUnifiedLogsQueryString(searchParams)
  return `${pathname}${query ? `?${query}` : ''}${hash}`
}

export function toQuerySearchParams(
  search: Partial<SearchParamsType>,
  scope?: UnifiedLogsScope,
  visibility?: Partial<Record<UnifiedLogType, boolean>>
): QuerySearchParamsType {
  const query: Partial<QuerySearchParamsType> = Object.fromEntries(
    Object.entries(search).filter(([, value]) => value !== null && value !== undefined)
  )
  if (scope !== undefined) query.scope = scope
  const result = querySearchParamsSchema.safeParse(query)
  if (!result.success) {
    throw new Error('Invalid unified logs search parameters', { cause: result.error })
  }
  if (visibility && result.data.filter) {
    result.data.filter = gateLogTypeFilters(result.data.filter, visibility) ?? undefined
  }
  return result.data
}

export const createUnifiedLogsSearch = (
  params: Partial<SearchParamsType> = {},
  scope?: UnifiedLogsScope
) => toQuerySearchParams(params, scope)

export function getUniqueLogRows<T extends { id: string }>(
  pages: { data?: T[] }[] | undefined
): T[] {
  return deduplicateUnifiedLogs((pages ?? []).flatMap((page) => page.data ?? []))
}

export function getLogRowClassName(
  row: Pick<ColumnSchema, 'level' | 'date'>,
  liveTimestamp?: number
): string {
  const isPast = row.date.getTime() <= (liveTimestamp || -1)
  return cn(getLevelRowClassName(row.level), isPast ? 'opacity-50' : 'opacity-100', 'h-[30px]')
}

export const buildUnifiedLogsUrl = ({
  projectRef,
  logType,
  user,
  start,
  end,
  logId,
  filters = [],
}: {
  projectRef: string
  logType?: UnifiedLogType
  /** Pre-applies the cross-cutting "filter by user" (?user=) — an id or email. */
  user?: string
  start?: string | Date
  end?: string | Date
  logId?: string
  filters?: LogsFilter[]
}) => {
  const urlFilters = logsFiltersToUrlParams(filters)
  if (logType) urlFilters.unshift(`log_type:eq:${logType}`)
  return serializeUnifiedLogsSearchParams(`/project/${projectRef}/logs`, {
    filter: urlFilters.length > 0 ? urlFilters : null,
    user: user ?? null,
    date: start && end ? [new Date(start), new Date(end)] : null,
    id: logId ?? null,
  })
}

export const getFacetValueCount = (
  facets: Record<string, FacetMetadataSchema> | undefined,
  facet: string,
  value: string
) => facets?.[facet]?.rows.find((row) => row.value === value)?.total ?? 0

export const getFacetedUniqueValues = <TData>(facets?: Record<string, FacetMetadataSchema>) => {
  return (_table: TTable<TData>, columnId: string) => {
    return new Map(facets?.[columnId]?.rows?.map(({ value, total }) => [value, total]) || [])
  }
}

export function getLogTypeSource(logType: string) {
  const sources: Partial<Record<string, string>> = LOG_TYPE_TO_SOURCE
  return sources[logType]
}

/**
 * Returns a unified-logs row's timestamp in epoch milliseconds.
 *
 * The row mapper attaches a pre-parsed `date` (works for both BigQuery
 * microsecond timestamps and OTEL ISO strings); fall back to the raw
 * `timestamp` value when it's a number (older BQ-style microseconds).
 */
export function getRowTimestampMs(
  row: { date?: Date | null; timestamp?: number | string | null } | null | undefined
): number | null {
  if (row?.date instanceof Date) return row.date.getTime()
  if (typeof row?.timestamp === 'number') return row.timestamp / 1000
  return null
}

type ComputeRawLogData = Pick<ColumnSchema, 'id' | 'event_message' | 'metadata'> & {
  timestamp: string | number
}

export function getRawLogData<T extends ComputeRawLogData>(row: T): T | ComputeRawLogData {
  if (!('log_type' in row) || row.log_type !== 'compute') return row

  return {
    id: row.id,
    timestamp: row.timestamp,
    event_message: row.event_message,
    metadata: row.metadata,
  }
}

export const getLevelLabel = (value: (typeof LEVELS)[number]): string => {
  switch (value) {
    case 'success':
      return '2xx'
    case 'warning':
      return '4xx'
    case 'error':
      return '5xx'
  }
}

// Helper function to determine level from HTTP status code
export const getStatusLevel = (status?: number | string): string => {
  if (!status) return 'success'
  const statusNum = Number(status)
  if (statusNum >= 500) return 'error'
  if (statusNum >= 400) return 'warning'
  if (statusNum >= 300) return 'info' // 3xx redirects are informational
  if (statusNum >= 200) return 'success'
  if (statusNum >= 100) return 'info'
  return 'success'
}

export function getLevelRowClassName(value: (typeof LEVELS)[number] | null | undefined): string {
  switch (value) {
    case 'success':
      return ''
    case 'warning':
      return cn(
        'bg-warning/5 hover:bg-warning/10',
        'data-[state=selected]:bg-warning/20 focus-visible:bg-warning/10',
        'dark:bg-warning/10 dark:hover:bg-warning/20 dark:data-[state=selected]:bg-warning/30 dark:focus-visible:bg-warning/20'
      )
    case 'error':
      return cn(
        'bg-destructive/5 hover:bg-destructive/10',
        'data-[state=selected]:bg-destructive/20 focus-visible:bg-destructive/10',
        'dark:bg-error/10 dark:hover:bg-destructive/20 dark:data-[state=selected]:bg-destructive/30 dark:focus-visible:bg-destructive/20'
      )
    default:
      return ''
  }
}

/**
 * Parses an auth log event_message that may be a stringified JSON object.
 * Auth log entries store metadata as JSON in event_message (e.g. {"msg":"...","level":"info"}).
 * Extracts the human-readable msg field, falling back to error, then the raw string.
 * The fallback ensures self-hosted versions with different formats still render correctly.
 */
export function parseAuthLogEventMessage(value: string | undefined): string | undefined {
  if (!value) return value

  try {
    const parsed = JSON.parse(value)

    if (parsed && typeof parsed === 'object') {
      const err = parsed.error || parsed.error_code
      if (typeof err === 'string' && err.trim()) {
        return !/^\d{3}:/.test(err) ? err.replaceAll('_', ' ') : err
      }

      const msg = parsed.msg
      if (typeof msg === 'string' && msg.trim()) {
        const action = parsed.action ?? parsed.auth_event?.action
        const authEvent = typeof action === 'string' ? action.replaceAll('_', ' ') : undefined
        return `${authEvent ? `${authEvent}: ` : ''}${msg}`
      }
    }

    return value
  } catch (error) {
    return value
  }
}

/**
 * Parses a Multigres log event_message, which is a stringified JSON object
 * (e.g. {"time":"...","level":"INFO","msg":"user pool capacity updated",...}).
 * Extracts the human-readable msg field, falling back to the raw string so
 * unexpected formats still render.
 */
export function parseMultigresEventMessage(value: string | undefined): string | undefined {
  if (!value) return value

  try {
    const parsed = JSON.parse(value)

    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.msg === 'string' &&
      parsed.msg.trim()
    ) {
      return parsed.msg
    }

    return value
  } catch (error) {
    return value
  }
}

/**
 * Returns the display text for a log row's event_message alongside whether it
 * should be rendered as a capitalized sentence. Keeps the per-service parsing
 * and its capitalization rule in one place so callers don't re-derive the list.
 */
export function getEventMessageDisplay(
  logType: string,
  value: string | undefined
): { message: string | undefined; capitalize: boolean } {
  if (logType === 'auth') return { message: parseAuthLogEventMessage(value), capitalize: true }
  if (logType === 'multigres')
    return { message: parseMultigresEventMessage(value), capitalize: true }
  return { message: value, capitalize: false }
}

export function gateLogTypeOptions<T extends { value: string; options?: Option[] }>(
  fields: T[],
  visibility: Partial<Record<UnifiedLogType, boolean>>
): T[] {
  const hiddenLogTypes = new Set(
    Object.entries(visibility)
      .filter(([, visible]) => !visible)
      .map(([logType]) => logType)
  )

  if (hiddenLogTypes.size === 0) return fields

  return fields.map((field) => {
    if (field.value !== 'log_type' || !field.options) return field
    return {
      ...field,
      options: field.options.filter((option) => !hiddenLogTypes.has(option.value)),
    }
  })
}

/**
 * Wraps a raw ILIKE/NOT ILIKE search term in `%...%` for a "contains" match,
 * unless it already includes a `%` or `_` wildcard — in which case the user
 * has crafted their own pattern and it's passed through unchanged.
 */
export function wrapIlikePattern(value: string): string {
  return value.includes('%') || value.includes('_') ? value : `%${value}%`
}

export function gateLogTypeFilters(
  filters: string[] | null | undefined,
  visibility: Partial<Record<UnifiedLogType, boolean>>
): string[] | null | undefined {
  if (!filters) return filters

  const hiddenLogTypes = new Set(
    Object.entries(visibility)
      .filter(([, visible]) => !visible)
      .map(([logType]) => logType)
  )

  if (hiddenLogTypes.size === 0) return filters

  return filters.filter((filter) => {
    const parsed = parseLogsFilterUrlParams([filter])[0]
    return parsed?.column !== 'log_type' || !hiddenLogTypes.has(parsed.value)
  })
}
