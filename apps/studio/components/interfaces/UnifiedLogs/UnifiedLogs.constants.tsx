import { z } from 'zod'

import {
  ARRAY_DELIMITER,
  RANGE_DELIMITER,
  SLIDER_DELIMITER,
  SORT_DELIMITER,
} from '@/components/ui/DataTable/DataTable.constants'
import { searchBoolean, searchEnum, searchInt, searchString } from '@/lib/search-params'

export const REGIONS = ['ams', 'fra', 'gru', 'hkg', 'iad', 'syd'] as const
export const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] as const
export const LOG_TYPES_LABELS = {
  edge: 'API Gateway',
  postgres: 'Postgres',
  postgrest: 'PostgREST',
  auth: 'Auth',
  storage: 'Storage',
  'edge function': 'Edge Function',
  'edge function runtime': 'Edge Function runtime',
  realtime: 'Realtime',
  supavisor: 'Supavisor',
  pgbouncer: 'PgBouncer',
  multigres: 'Multigres',
  pipelines: 'Pipelines',
  compute: 'Compute',
}

type LogType = keyof typeof LOG_TYPES_LABELS
export const LOG_TYPES = Object.keys(LOG_TYPES_LABELS) as [LogType, ...LogType[]]
export const DEFAULT_LOG_TYPES = ['postgres', 'edge'] as const

export const BIGQUERY_LOG_TYPES = [
  'edge',
  'postgrest',
  'storage',
  'postgres',
  'edge function',
  'auth',
  'pipelines',
]
export const USER_ATTRIBUTABLE_LOG_TYPES = ['edge', 'auth'] as const

export const PIPELINE_LOG_LEVEL_LABELS = { success: 'Info', warning: 'Warning', error: 'Error' }

export const LOG_TYPE_TO_SOURCE: Record<Exclude<LogType, 'compute'>, string> = {
  edge: 'edge_logs',
  postgrest: 'postgrest_logs',
  storage: 'storage_logs',
  postgres: 'postgres_logs',
  'edge function': 'function_edge_logs',
  'edge function runtime': 'function_logs',
  auth: 'auth_logs',
  realtime: 'realtime_logs',
  supavisor: 'supavisor_logs',
  pgbouncer: 'pgbouncer_logs',
  multigres: 'multigres_logs',
  pipelines: 'etl_replication_logs',
}

export const DEFAULT_UNIFIED_LOGS_CURSOR = new Date()

export const UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS = {
  show_connection_logs: true,
  edge_auth: true,
  edge_storage: true,
  edge_postgrest: true,
} as const

export type UnifiedLogsBooleanOptionKey = keyof typeof UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS

export const UNIFIED_LOGS_SEARCH_DEFAULTS = {
  size: 40,
  start: 0,
  direction: 'next' as const,
  live: false,
  ...UNIFIED_LOGS_BOOLEAN_OPTION_DEFAULTS,
} as const

const ENCODED_ARRAY_DELIMITER = encodeURIComponent(ARRAY_DELIMITER)
const SLIDER_RANGE_PATTERN = /^\d+(?:-\d+)*$/
const SORT_PARAM_PATTERN = /^[^.]+\.(?:asc|desc)$/
const DIGITS_ONLY_PATTERN = /^\d+$/
const MAX_DATE_EPOCH_MS = 8_640_000_000_000_000

type DelimitedStringField = z.ZodType<string | undefined, z.ZodTypeDef, string | undefined>

function searchDelimitedString(pattern: RegExp): DelimitedStringField {
  return z
    .preprocess((val) => {
      const unwrapped = Array.isArray(val) ? val[0] : val
      return typeof unwrapped === 'string' && pattern.test(unwrapped) ? unwrapped : undefined
    }, z.string())
    .optional()
    .catch(undefined) as unknown as DelimitedStringField
}

export function parseUnifiedLogsFilterParam(raw: string | undefined): string[] | null {
  if (raw === undefined) return null
  if (raw === '') return []
  return raw
    .split(ARRAY_DELIMITER)
    .map((item) => item.replaceAll(ENCODED_ARRAY_DELIMITER, ARRAY_DELIMITER))
}

export function serializeUnifiedLogsFilterParam(
  values: readonly string[] | null | undefined
): string | undefined {
  if (!values || values.length === 0) return undefined
  return values
    .map((value) => value.replaceAll(ARRAY_DELIMITER, ENCODED_ARRAY_DELIMITER))
    .join(ARRAY_DELIMITER)
}

export function parseUnifiedLogsSliderParam(raw: string | undefined): number[] | null {
  if (!raw) return null
  const parts = raw.split(SLIDER_DELIMITER)
  const parsed: number[] = []
  for (const part of parts) {
    if (!DIGITS_ONLY_PATTERN.test(part)) return null
    const value = Number.parseInt(part, 10)
    if (!Number.isSafeInteger(value)) return null
    parsed.push(value)
  }
  return parsed.length > 0 ? parsed : null
}

export function serializeUnifiedLogsSliderParam(
  values: readonly number[] | null | undefined
): string | undefined {
  if (!values || values.length === 0) return undefined
  const parts: string[] = []
  for (const value of values) {
    if (!Number.isFinite(value)) return undefined
    parts.push(String(Math.round(value)))
  }
  return parts.join(SLIDER_DELIMITER)
}

export function parseUnifiedLogsDateParam(raw: string | undefined): Date[] | null {
  if (!raw) return null
  const parts = raw.split(RANGE_DELIMITER)
  const dates: Date[] = []
  for (const part of parts) {
    if (!DIGITS_ONLY_PATTERN.test(part)) return null
    const ms = Number(part)
    const date = new Date(ms)
    if (!Number.isFinite(date.getTime())) return null
    dates.push(date)
  }
  return dates.length > 0 ? dates : null
}

export function serializeUnifiedLogsDateParam(
  values: readonly Date[] | null | undefined
): string | undefined {
  if (!values || values.length === 0) return undefined
  const parts: string[] = []
  for (const value of values) {
    if (!(value instanceof Date) || !Number.isFinite(value.getTime())) return undefined
    parts.push(String(value.getTime()))
  }
  return parts.join(RANGE_DELIMITER)
}

export function parseUnifiedLogsSortParam(
  raw: string | undefined
): { id: string; desc: boolean } | null {
  if (!raw) return null
  const [id, direction, ...rest] = raw.split(SORT_DELIMITER)
  if (!id || rest.length > 0 || (direction !== 'asc' && direction !== 'desc')) return null
  return { id, desc: direction === 'desc' }
}

export function serializeUnifiedLogsSortParam(
  value: { id: string; desc: boolean } | null | undefined
): string | undefined {
  if (!value?.id) return undefined
  return `${value.id}${SORT_DELIMITER}${value.desc ? 'desc' : 'asc'}`
}

const unifiedLogsDateStringSchema: DelimitedStringField = z
  .preprocess((val) => {
    const unwrapped = Array.isArray(val) ? val[0] : val
    if (typeof unwrapped !== 'string' || !unwrapped) return undefined
    const parsed = parseUnifiedLogsDateParam(unwrapped)
    return parsed ? serializeUnifiedLogsDateParam(parsed) : undefined
  }, z.string())
  .optional()
  .catch(undefined) as unknown as DelimitedStringField

/**
 * Route-level search schema for Unified Logs. Delimited params (`filter`, `latency`, `timing.*`,
 * `date`, `sort`) stay as validated canonical strings so global `stringifySearch` never expands
 * them into repeated keys; feature hooks decode/encode them to JS arrays/Dates/objects.
 */
export const unifiedLogsSearchShape = {
  filter: searchString(),
  latency: searchDelimitedString(SLIDER_RANGE_PATTERN),
  'timing.dns': searchDelimitedString(SLIDER_RANGE_PATTERN),
  'timing.connection': searchDelimitedString(SLIDER_RANGE_PATTERN),
  'timing.tls': searchDelimitedString(SLIDER_RANGE_PATTERN),
  'timing.ttfb': searchDelimitedString(SLIDER_RANGE_PATTERN),
  'timing.transfer': searchDelimitedString(SLIDER_RANGE_PATTERN),
  date: unifiedLogsDateStringSchema,
  sort: searchDelimitedString(SORT_PARAM_PATTERN),
  size: searchInt(UNIFIED_LOGS_SEARCH_DEFAULTS.size),
  start: searchInt(UNIFIED_LOGS_SEARCH_DEFAULTS.start),
  direction: searchEnum(['prev', 'next'], UNIFIED_LOGS_SEARCH_DEFAULTS.direction),
  cursor: searchInt(undefined, { min: -MAX_DATE_EPOCH_MS, max: MAX_DATE_EPOCH_MS }),
  live: searchBoolean(UNIFIED_LOGS_SEARCH_DEFAULTS.live),
  uuid: searchString(),
  id: searchString(),
  show_connection_logs: searchBoolean(UNIFIED_LOGS_SEARCH_DEFAULTS.show_connection_logs),
  edge_auth: searchBoolean(UNIFIED_LOGS_SEARCH_DEFAULTS.edge_auth),
  edge_storage: searchBoolean(UNIFIED_LOGS_SEARCH_DEFAULTS.edge_storage),
  edge_postgrest: searchBoolean(UNIFIED_LOGS_SEARCH_DEFAULTS.edge_postgrest),
  user: searchString(),
}

export const unifiedLogsSearchSchema = z.object(unifiedLogsSearchShape)

export type UnifiedLogsRouteSearch = z.output<typeof unifiedLogsSearchSchema>
type UnifiedLogsRouteSearchInput = z.input<typeof unifiedLogsSearchSchema>

export function decodeUnifiedLogsSearch(raw: Partial<UnifiedLogsRouteSearch>) {
  return {
    filter: parseUnifiedLogsFilterParam(raw.filter),
    latency: parseUnifiedLogsSliderParam(raw.latency),
    'timing.dns': parseUnifiedLogsSliderParam(raw['timing.dns']),
    'timing.connection': parseUnifiedLogsSliderParam(raw['timing.connection']),
    'timing.tls': parseUnifiedLogsSliderParam(raw['timing.tls']),
    'timing.ttfb': parseUnifiedLogsSliderParam(raw['timing.ttfb']),
    'timing.transfer': parseUnifiedLogsSliderParam(raw['timing.transfer']),
    date: parseUnifiedLogsDateParam(raw.date),
    sort: parseUnifiedLogsSortParam(raw.sort),
    size: raw.size ?? UNIFIED_LOGS_SEARCH_DEFAULTS.size,
    start: raw.start ?? UNIFIED_LOGS_SEARCH_DEFAULTS.start,
    direction: raw.direction ?? UNIFIED_LOGS_SEARCH_DEFAULTS.direction,
    cursor: raw.cursor !== undefined ? new Date(raw.cursor) : DEFAULT_UNIFIED_LOGS_CURSOR,
    live: raw.live ?? UNIFIED_LOGS_SEARCH_DEFAULTS.live,
    uuid: raw.uuid || null,
    id: raw.id || null,
    show_connection_logs:
      raw.show_connection_logs ?? UNIFIED_LOGS_SEARCH_DEFAULTS.show_connection_logs,
    edge_auth: raw.edge_auth ?? UNIFIED_LOGS_SEARCH_DEFAULTS.edge_auth,
    edge_storage: raw.edge_storage ?? UNIFIED_LOGS_SEARCH_DEFAULTS.edge_storage,
    edge_postgrest: raw.edge_postgrest ?? UNIFIED_LOGS_SEARCH_DEFAULTS.edge_postgrest,
    user: raw.user || null,
  }
}

export type UnifiedLogsDecodedSearch = ReturnType<typeof decodeUnifiedLogsSearch>

export type UnifiedLogsSearchPatch = {
  [K in keyof UnifiedLogsDecodedSearch]?: UnifiedLogsDecodedSearch[K] | null | undefined
}

const SLIDER_KEYS = [
  'latency',
  'timing.dns',
  'timing.connection',
  'timing.tls',
  'timing.ttfb',
  'timing.transfer',
] as const

const BOOLEAN_OPTION_KEYS = [
  'show_connection_logs',
  'edge_auth',
  'edge_storage',
  'edge_postgrest',
] as const

export function encodeUnifiedLogsSearchUpdate(
  patch: UnifiedLogsSearchPatch
): Partial<UnifiedLogsRouteSearchInput> {
  const wire: Partial<UnifiedLogsRouteSearchInput> = {}

  if ('filter' in patch) {
    wire.filter = serializeUnifiedLogsFilterParam(patch.filter)
  }

  for (const key of SLIDER_KEYS) {
    if (key in patch) {
      wire[key] = serializeUnifiedLogsSliderParam(patch[key])
    }
  }

  if ('date' in patch) {
    wire.date = serializeUnifiedLogsDateParam(patch.date)
  }

  if ('sort' in patch) {
    wire.sort = serializeUnifiedLogsSortParam(patch.sort)
  }

  if ('size' in patch) {
    const val = patch.size
    const rounded = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : undefined
    wire.size = rounded === UNIFIED_LOGS_SEARCH_DEFAULTS.size ? undefined : rounded
  }

  if ('start' in patch) {
    const val = patch.start
    const rounded = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : undefined
    wire.start = rounded === UNIFIED_LOGS_SEARCH_DEFAULTS.start ? undefined : rounded
  }

  if ('direction' in patch) {
    wire.direction = patch.direction === 'prev' ? 'prev' : undefined
  }

  if ('cursor' in patch) {
    const val = patch.cursor
    wire.cursor =
      val instanceof Date &&
      Number.isFinite(val.getTime()) &&
      val.getTime() !== DEFAULT_UNIFIED_LOGS_CURSOR.getTime()
        ? val.getTime()
        : undefined
  }

  if ('live' in patch) {
    wire.live = patch.live === true ? true : undefined
  }

  if ('uuid' in patch) {
    wire.uuid = patch.uuid || undefined
  }

  if ('id' in patch) {
    wire.id = patch.id || undefined
  }

  for (const key of BOOLEAN_OPTION_KEYS) {
    if (key in patch) {
      wire[key] = patch[key] === false ? false : undefined
    }
  }

  if ('user' in patch) {
    wire.user = patch.user || undefined
  }

  return wire
}

const POSTGRES_STATUS_CODE_LABELS = {
  '00000': 'Successful Completion',
  '01000': 'Warning',
  '0100C': 'Dynamic Result Sets Returned',
  '01008': 'Implicit Zero Bit Padding',
  '01003': 'Null Value Eliminated In Set Function',
  '01007': 'Privilege Not Granted',
  '01006': 'Privilege Not Revoked',
  '01004': 'String Data Right Truncation',
  '01P01': 'Deprecated Feature',
  '02000': 'No Data',
  '02001': 'No Additional Dynamic Result Sets Returned',
  '03000': 'SQL Statement Not Yet Complete',
  '08000': 'Connection Exception',
  '08003': 'Connection Does Not Exist',
  '08006': 'Connection Failure',
  '08001': 'SQL Client Unable To Establish SQL Connection',
  '08004': 'SQL Server Rejected Establishment Of SQL Connection',
  '08007': 'Transaction Resolution Unknown',
  '08P01': 'Protocol Violation',
  '09000': 'Triggered Action Exception',
  '0A000': 'Feature Not Supported',
  '0B000': 'Invalid Transaction Initiation',
  '0F000': 'Locator Exception',
  '0F001': 'Invalid Locator Specification',
  '0L000': 'Invalid Grantor',
  '0LP01': 'Invalid Grant Operation',
  '0P000': 'Invalid Role Specification',
  '0Z000': 'Diagnostics Exception',
  '0Z002': 'Stacked Diagnostics Accessed Without Active Handler',
  '20000': 'Case Not Found',
  '21000': 'Cardinality Violation',
  '22000': 'Data Exception',
  '2202E': 'Array Subscript Error',
  '22021': 'Character Not In Repertoire',
  '22008': 'Datetime Field Overflow',
  '22012': 'Division By Zero',
  '22005': 'Error In Assignment',
  '2200B': 'Escape Character Conflict',
  '22022': 'Indicator Overflow',
  '22015': 'Interval Field Overflow',
  '2201E': 'Invalid Argument For Logarithm',
  '22014': 'Invalid Argument For Ntile Function',
  '22016': 'Invalid Argument For Nth Value Function',
  '2201F': 'Invalid Argument For Power Function',
  '2201G': 'Invalid Argument For Width Bucket Function',
  '22018': 'Invalid Character Value For Cast',
  '22007': 'Invalid Datetime Format',
  '22019': 'Invalid Escape Character',
  '2200D': 'Invalid Escape Octet',
  '22025': 'Invalid Escape Sequence',
  '22P06': 'Nonstandard Use Of Escape Character',
  '22010': 'Invalid Indicator Parameter Value',
  '22023': 'Invalid Parameter Value',
  '2201B': 'Invalid Regular Expression',
  '2201W': 'Invalid Row Count In Limit Clause',
  '2201X': 'Invalid Row Count In Result Offset Clause',
  '22009': 'Invalid Time Zone Displacement Value',
  '2200C': 'Invalid Use Of Escape Character',
  '2200G': 'Most Specific Type Mismatch',
  '22004': 'Null Value Not Allowed',
  '22002': 'Null Value No Indicator Parameter',
  '22003': 'Numeric Value Out Of Range',
  '22026': 'String Data Length Mismatch',
  '22001': 'String Data Right Truncation',
  '22011': 'Substring Error',
  '22027': 'Trim Error',
  '22024': 'Unterminated C String',
  '2200F': 'Zero Length Character String',
  '22P01': 'Floating Point Exception',
  '22P02': 'Invalid Text Representation',
  '22P03': 'Invalid Binary Representation',
  '22P04': 'Bad Copy File Format',
  '22P05': 'Untranslatable Character',
  '2200L': 'Not An XML Document',
  '2200M': 'Invalid XML Document',
  '2200N': 'Invalid XML Content',
  '2200S': 'Invalid XML Comment',
  '2200T': 'Invalid XML Processing Instruction',
  '23000': 'Integrity Constraint Violation',
  '23001': 'Restrict Violation',
  '23502': 'Not Null Violation',
  '23503': 'Foreign Key Violation',
  '23505': 'Unique Violation',
  '23514': 'Check Violation',
  '23P01': 'Exclusion Violation',
  '24000': 'Invalid Cursor State',
  '25000': 'Invalid Transaction State',
  '25001': 'Active SQL Transaction',
  '25002': 'Branch Transaction Already Active',
  '25008': 'Held Cursor Requires Same Isolation Level',
  '25003': 'Inappropriate Access Mode For Branch Transaction',
  '25004': 'Inappropriate Isolation Level For Branch Transaction',
  '25005': 'No Active SQL Transaction For Branch Transaction',
  '25006': 'Read Only SQL Transaction',
  '25007': 'Schema And Data Statement Mixing Not Supported',
  '25P01': 'No Active SQL Transaction',
  '25P02': 'In Failed SQL Transaction',
  '25P03': 'Idle In Transaction Session Timeout',
  '26000': 'Invalid SQL Statement Name',
  '27000': 'Triggered Data Change Violation',
  '28000': 'Invalid Authorization Specification',
  '28P01': 'Invalid Password',
  '2B000': 'Dependent Privilege Descriptors Still Exist',
  '2BP01': 'Dependent Objects Still Exist',
  '2D000': 'Invalid Transaction Termination',
  '2F000': 'SQL Routine Exception',
  '2F005': 'Function Executed No Return Statement',
  '2F002': 'Modifying SQL Data Not Permitted',
  '2F003': 'Prohibited SQL Statement Attempted',
  '2F004': 'Reading SQL Data Not Permitted',
  '34000': 'Invalid Cursor Name',
  '38000': 'External Routine Exception',
  '38001': 'Containing SQL Not Permitted',
  '38002': 'Modifying SQL Data Not Permitted',
  '38003': 'Prohibited SQL Statement Attempted',
  '38004': 'Reading SQL Data Not Permitted',
  '39000': 'External Routine Invocation Exception',
  '39001': 'Invalid SQLSTATE Returned',
  '39004': 'Null Value Not Allowed',
  '39P01': 'Trigger Protocol Violated',
  '39P02': 'SRF Protocol Violated',
  '39P03': 'Event Trigger Protocol Violated',
  '3B000': 'Savepoint Exception',
  '3B001': 'Invalid Savepoint Specification',
  '3D000': 'Invalid Catalog Name',
  '3F000': 'Invalid Schema Name',
  '40000': 'Transaction Rollback',
  '40002': 'Transaction Integrity Constraint Violation',
  '40001': 'Serialization Failure',
  '40003': 'Statement Completion Unknown',
  '40P01': 'Deadlock Detected',
  '42000': 'Syntax Error Or Access Rule Violation',
  '42601': 'Syntax Error',
  '42501': 'Insufficient Privilege',
  '42846': 'Cannot Coerce',
  '42803': 'Grouping Error',
  '42P20': 'Windowing Error',
  '42P19': 'Invalid Recursion',
  '42830': 'Invalid Foreign Key',
  '42602': 'Invalid Name',
  '42622': 'Name Too Long',
  '42939': 'Reserved Name',
  '42804': 'Datatype Mismatch',
  '42P18': 'Indeterminate Datatype',
  '42809': 'Wrong Object Type',
  '428C9': 'Generated Always',
  '42703': 'Undefined Column',
  '42883': 'Undefined Function',
  '42P01': 'Undefined Table',
  '42P02': 'Undefined Parameter',
  '42704': 'Undefined Object',
  '42701': 'Duplicate Column',
  '42P03': 'Duplicate Cursor',
  '42P04': 'Duplicate Database',
  '42723': 'Duplicate Function',
  '42P05': 'Duplicate Prepared Statement',
  '42P06': 'Duplicate Schema',
  '42P07': 'Duplicate Table',
  '42712': 'Duplicate Alias',
  '42710': 'Duplicate Object',
  '42702': 'Ambiguous Column',
  '42725': 'Ambiguous Function',
  '42P08': 'Ambiguous Parameter',
  '42P09': 'Ambiguous Alias',
  '42P10': 'Invalid Column Reference',
  '42611': 'Invalid Column Definition',
  '42P11': 'Invalid Cursor Definition',
  '42P12': 'Invalid Database Definition',
  '42P13': 'Invalid Function Definition',
  '42P14': 'Invalid Prepared Statement Definition',
  '42P15': 'Invalid Schema Definition',
  '42P16': 'Invalid Table Definition',
  '42P17': 'Invalid Object Definition',
  '44000': 'With Check Option Violation',
  '53000': 'Insufficient Resources',
  '53100': 'Disk Full',
  '53200': 'Out Of Memory',
  '53300': 'Too Many Connections',
  '53400': 'Configuration Limit Exceeded',
  '54000': 'Program Limit Exceeded',
  '54001': 'Statement Too Complex',
  '54011': 'Too Many Columns',
  '54023': 'Too Many Arguments',
  '55000': 'Object Not In Prerequisite State',
  '55006': 'Object In Use',
  '55P02': "Can't Change Runtime Param",
  '55P03': 'Lock Not Available',
  '55P04': 'Unsafe New Enum Value Usage',
  '57000': 'Operator Intervention',
  '57014': 'Query Canceled',
  '57P01': 'Admin Shutdown',
  '57P02': 'Crash Shutdown',
  '57P03': 'Cannot Connect Now',
  '57P04': 'Database Dropped',
  '58000': 'System Error',
  '58030': 'IO Error',
  '58P01': 'Undefined File',
  '58P02': 'Duplicate File',
  F0000: 'Config File Error',
  F0001: 'Lock File Exists',
  HV000: 'FDW Error',
  HV005: 'FDW Column Name Not Found',
  HV002: 'FDW Dynamic Parameter Value Needed',
  HV010: 'FDW Function Sequence Error',
  HV021: 'FDW Inconsistent Data',
  HV024: 'FDW Invalid Attribute Value',
  HV007: 'FDW Invalid Column Name',
  HV008: 'FDW Invalid Column Number',
  HV004: 'FDW Invalid Data Type',
  HV006: 'FDW Invalid Data Type Descriptors',
  HV091: 'FDW Invalid Handle',
  HV00B: 'FDW Invalid Option Index',
  HV00C: 'FDW Invalid Option Name',
  HV00D: 'FDW Invalid String Length Or Buffer Length',
  HV090: 'FDW Invalid String Format',
  HV00A: 'FDW Invalid Use Of Null Pointer',
  HV009: 'FDW Too Many Handles',
  HV014: 'FDW Out Of Memory',
  HV001: 'FDW Unsupported Function',
  P0000: 'PL/pgSQL Error',
  P0001: 'Raise Exception',
  P0002: 'No Data Found',
  P0003: 'Too Many Rows',
  P0004: 'Assert Failure',
  XX000: 'Internal Error',
  XX001: 'Data Corrupted',
  XX002: 'Index Corrupted',
}

const HTTP_STATUS_CODE_LABELS = {
  '100': 'Continue',
  '101': 'Switching Protocols',
  '102': 'Processing',
  '103': 'Early Hints',
  '200': 'OK',
  '201': 'Created',
  '202': 'Accepted',
  '203': 'Non-Authoritative Information',
  '204': 'No Content',
  '205': 'Reset Content',
  '206': 'Partial Content',
  '207': 'Multi-Status',
  '208': 'Already Reported',
  '226': 'IM Used',
  '300': 'Multiple Choices',
  '301': 'Moved Permanently',
  '302': 'Found',
  '303': 'See Other',
  '304': 'Not Modified',
  '305': 'Use Proxy',
  '307': 'Temporary Redirect',
  '308': 'Permanent Redirect',
  '400': 'Bad Request',
  '401': 'Unauthorized',
  '402': 'Payment Required',
  '403': 'Forbidden',
  '404': 'Not Found',
  '405': 'Method Not Allowed',
  '406': 'Not Acceptable',
  '407': 'Proxy Authentication Required',
  '408': 'Request Timeout',
  '409': 'Conflict',
  '410': 'Gone',
  '411': 'Length Required',
  '412': 'Precondition Failed',
  '413': 'Payload Too Large',
  '414': 'URI Too Long',
  '415': 'Unsupported Media Type',
  '416': 'Range Not Satisfiable',
  '417': 'Expectation Failed',
  '418': "I'm a teapot",
  '421': 'Misdirected Request',
  '422': 'Unprocessable Entity',
  '423': 'Locked',
  '424': 'Failed Dependency',
  '425': 'Too Early',
  '426': 'Upgrade Required',
  '428': 'Precondition Required',
  '429': 'Too Many Requests',
  '431': 'Request Header Fields Too Large',
  '451': 'Unavailable For Legal Reasons',
  '500': 'Internal Server Error',
  '501': 'Not Implemented',
  '502': 'Bad Gateway',
  '503': 'Service Unavailable',
  '504': 'Gateway Timeout',
  '505': 'HTTP Version Not Supported',
  '506': 'Variant Also Negotiates',
  '507': 'Insufficient Storage',
  '508': 'Loop Detected',
  '510': 'Not Extended',
  '511': 'Network Authentication Required',
}

export const STATUS_CODE_LABELS = {
  ...HTTP_STATUS_CODE_LABELS,
  ...POSTGRES_STATUS_CODE_LABELS,
}
