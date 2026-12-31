import {
  ident,
  joinSqlFragments,
  keyword,
  literal,
  safeSql,
  type SafeSqlFragment,
} from '../pg-format'
import { PGForeignTable } from '../pg-meta-foreign-tables'
import { PGMaterializedView } from '../pg-meta-materialized-views'
import { PGTable } from '../pg-meta-tables'
import { PGView } from '../pg-meta-views'
import { Query } from './Query'
import { Filter, Sort } from './types'

// Constants
export const MAX_CHARACTERS = 10 * 1024 // 10KB
// Max array size
export const MAX_ARRAY_SIZE = 50

export type TableLikeEntity = PGTable | PGView | PGForeignTable | PGMaterializedView

export interface BuildTableRowsQueryArgs {
  table: TableLikeEntity
  filters?: Filter[]
  sorts?: Sort[]
  limit?: number
  page?: number
  maxCharacters?: number
  maxArraySize?: number
  /**
   * Columns that should not be used for default sorting
   */
  sortExcludedColumns?: string[]
}

// Text and JSON types that should be truncated
export const TEXT_TYPES = [
  safeSql`text`,
  safeSql`varchar`,
  safeSql`char`,
  safeSql`character varying`,
  safeSql`character`,
]
export const JSON_TYPES = [safeSql`json`, safeSql`jsonb`]
const JSON_SET = new Set(JSON_TYPES)

// Additional PostgreSQL types that can hold large values and should be truncated
export const ADDITIONAL_LARGE_TYPES = [
  // Standard PostgreSQL types
  safeSql`bytea`, // Binary data
  safeSql`xml`, // XML data
  safeSql`hstore`, // Key-value store
  safeSql`clob`, // Character large object

  // Extension-specific types
  // pgvector extension (for AI/ML/RAG applications)
  safeSql`vector`, // Vector type used for embeddings

  // PostGIS extension types
  safeSql`geometry`, // Spatial data type
  safeSql`geography`, // Spatial data type

  // Full-text search types
  safeSql`tsvector`, // Text search vector
  safeSql`tsquery`, // Text search query

  // Range types
  safeSql`daterange`, // Date range
  safeSql`tsrange`, // Timestamp range
  safeSql`tstzrange`, // Timestamp with timezone range
  safeSql`numrange`, // Numeric range
  safeSql`int4range`, // Integer range
  safeSql`int8range`, // Bigint range

  // Other extension types
  safeSql`cube`, // Multi-dimensional cube
  safeSql`ltree`, // Label tree
  safeSql`lquery`, // Label tree query
  safeSql`jsonpath`, // JSON path expressions
  safeSql`citext`, // Case-insensitive text
]

export const LARGE_COLUMNS_TYPES = [...TEXT_TYPES, ...JSON_TYPES, ...ADDITIONAL_LARGE_TYPES]
const LARGE_COLUMNS_TYPES_SET = new Set(LARGE_COLUMNS_TYPES)

// Threshold count for applying default sort
export const THRESHOLD_COUNT = 100000

// Operators that perform SQL pattern matching, where a bare value with no `%`/`_`
// wildcard should be treated as a "contains" search rather than an exact match
const PATTERN_MATCH_OPERATORS: Filter['operator'][] = ['~~', '~~*', '!~~', '!~~*']

export function formatPatternMatchFilterValue(
  value: Filter['value'],
  operator: Filter['operator']
) {
  if (
    PATTERN_MATCH_OPERATORS.includes(operator) &&
    typeof value === 'string' &&
    !value.includes('%') &&
    !value.includes('_')
  ) {
    return `%${value}%`
  }
  return value
}

// Postgres has no ordering operator for these types, or for arrays of them
const UNSORTABLE_FORMATS = new Set([
  'aclitem',
  'box',
  'cid',
  'circle',
  'json',
  'jsonpath',
  'line',
  'lseg',
  'path',
  'pg_snapshot',
  'point',
  'polygon',
  'refcursor',
  'txid_snapshot',
  'xid',
  'xml',
])

export const isDefaultSortableType = (
  dataType: string,
  format: string,
  enumValues?: readonly string[] | null
) =>
  !dataType.includes('json') &&
  // a user-defined type may share its name with one of the above, e.g. an enum called "path".
  // Arrays of it are reported as ARRAY, so they are told apart by their enum values
  (dataType === 'USER-DEFINED' ||
    !!enumValues?.length ||
    !UNSORTABLE_FORMATS.has(format.replace(/^_/, '')))

// Return the primary key columns if exists, otherwise return the first column to use as a default sort
export const getDefaultOrderByColumns = (
  table: Pick<PGTable, 'primary_keys' | 'columns'>,
  { excludedColumns = [] }: { excludedColumns?: string[] } = {}
) => {
  const primaryKeyColumns = table.primary_keys?.map((pk) => pk.name)
  if (
    primaryKeyColumns &&
    primaryKeyColumns.length > 0 &&
    !primaryKeyColumns.every((col) => excludedColumns.includes(col))
  ) {
    return primaryKeyColumns
  }
  if (table.columns && table.columns.length > 0) {
    const eligibleColumnsForSorting = table.columns.filter(
      (x) =>
        isDefaultSortableType(x.data_type, x.format, x.enums) && !excludedColumns.includes(x.name)
    )
    if (eligibleColumnsForSorting.length > 0) return [eligibleColumnsForSorting[0].name]
    else return []
  }
  return []
}

/**
 * Determines if a column type should be truncated based on its format and dataType
 * Be aware if the logic in RowEditor.utils.ts -> isValueTruncated needs to be revised
 * if we're updating the truncation logic, as it'll affect whether the Table Editor displays
 * the data as truncated or not
 */
export const shouldTruncateColumn = (columnFormat: string): boolean =>
  (LARGE_COLUMNS_TYPES_SET as Set<string>).has(columnFormat.toLowerCase())

export const DEFAULT_PAGE_SIZE = 100

export function getPagination(page?: number, size: number = DEFAULT_PAGE_SIZE) {
  const limit = size
  const from = page ? page * limit : 0
  const to = page ? from + size - 1 : size - 1

  return { from, to }
}

export const getTableRowsSql = ({
  table,
  filters = [],
  sorts = [],
  page,
  limit,
  maxCharacters = MAX_CHARACTERS,
  maxArraySize = MAX_ARRAY_SIZE,
  sortExcludedColumns = [],
}: BuildTableRowsQueryArgs): SafeSqlFragment => {
  if (!table || !table.columns) return safeSql``

  const query = new Query()

  // Properly escape the table name and schema
  let queryChains = query.from(table.name, table.schema).select()

  filters.forEach((x) => {
    const col = table.columns?.find((y) => y.name === x.column)
    const isStringTypeColumn = !!col ? (TEXT_TYPES as string[]).includes(col.format) : true
    const value =
      !isStringTypeColumn && x.value === ''
        ? null
        : formatPatternMatchFilterValue(x.value, x.operator)
    queryChains = queryChains.filter(x.column, x.operator, value)
  })

  // If sorts is empty and table row count is within threshold, use the primary key as the default sort.
  // Only apply for selections over a Table, not View, MaterializedViews, ...
  const liveRowCount = (table as PGTable).live_rows_estimate || 0
  if (sorts.length === 0 && liveRowCount <= THRESHOLD_COUNT && table.columns.length > 0) {
    const defaultOrderByColumns = getDefaultOrderByColumns(table as PGTable, {
      excludedColumns: sortExcludedColumns,
    })
    if (defaultOrderByColumns.length > 0) {
      defaultOrderByColumns.forEach((col) => {
        queryChains = queryChains.order(table.name, col)
      })
    }
  } else if (sorts.length > 0) {
    sorts.forEach((x) => {
      queryChains = queryChains.order(x.table, x.column, x.ascending, x.nullsFirst)
    })

    // Rows that tie on the sorted columns come back in a different order for each offset, so
    // pages would repeat some rows and skip others without a unique tie-breaker. Large tables
    // skip it, as it stops an index on a low-cardinality sort column from serving the limit
    if (liveRowCount <= THRESHOLD_COUNT) {
      const sortedColumns = new Set(
        sorts.filter((x) => x.table === table.name).map((x) => x.column)
      )
      const primaryKeyColumns = (table as PGTable).primary_keys?.map((pk) => pk.name) ?? []
      primaryKeyColumns
        .filter((col) => !sortedColumns.has(col) && !sortExcludedColumns.includes(col))
        .forEach((col) => {
          queryChains = queryChains.order(table.name, col)
        })
    }
  }

  // getPagination is expecting to start from 0
  const { from, to } = getPagination((page ?? 1) - 1, limit)

  // To have efficient query, we use CTE optimization, to first reduce the number of rows and order them in the right place
  // filtering, applying limits and order by, then we can apply selection with some conditional logic to truncate large columns
  // allowing postgres to only truncate the columns within the subset that we'll return instead of attemting to do it on
  // all the rows within the table
  const baseSelectQuery = safeSql`with _base_query as (${queryChains.range(from, to).toSql({ isCTE: false, isFinal: false })})`

  const allColumnNames = table.columns
    .sort((a, b) => a.ordinal_position - b.ordinal_position)
    .map((column) => ({ name: column.name, format: column.format.toLowerCase() }))

  // Identify columns that might need truncation
  const columnsToTruncate = table.columns
    .filter((column) => shouldTruncateColumn(column.format))
    .map((column) => column.name)

  // Create select expressions for each column, applying truncation only to needed columns
  const selectExpressions: Array<SafeSqlFragment> = allColumnNames.map(({ name: columnName }) => {
    const escapedColumnName = ident(columnName)

    if (columnsToTruncate.includes(columnName)) {
      return safeSql`case
        when octet_length(${escapedColumnName}::text) > ${literal(maxCharacters)} 
        then left(${escapedColumnName}::text, ${literal(maxCharacters)}) || '...'
        else ${escapedColumnName}::text
      end as ${escapedColumnName}`
    } else {
      return escapedColumnName
    }
  })

  // Handle array-based columns
  const arrayBasedColumns = table.columns
    .filter((column) => column.data_type.toLowerCase() === 'array')
    // remove the _ prefix for array based format
    .map((column) => ({ name: column.name, format: column.format.toLowerCase().slice(1) }))

  // Add array casting for array-based enum columns
  arrayBasedColumns.forEach(({ name: columnName, format }) => {
    // Find this column in our select expressions
    const index = selectExpressions.findIndex(
      (expr) => expr === ident(columnName) // if the column is selected without any truncation applied to it
    )
    const isJson = (JSON_SET as Set<string>).has(format)
    // format comes from pg_attribute (e.g. 'text', 'json') — ident() ensures safe quoting
    const arrayTypeCast = isJson ? safeSql`::${keyword(format)}[]` : safeSql`::text[]`
    const marker: SafeSqlFragment = isJson
      ? safeSql`'{"truncated": true}'::json`
      : safeSql`'...'::text`
    const lastElement: SafeSqlFragment = safeSql`array[${marker}]`
    const col = ident(columnName)
    if (index >= 0) {
      // We cast to text[] but limit the array size if the total size of the array is too large (same logic than for text fields)
      // This returns the first MAX_ARRAY_SIZE elements of the array (adjustable) and adds '...' if truncated
      // NOTE: this is not optimal, as the first element in the array could still be very large (more than 10Kb) and in such case
      // the trimming might fail.
      // Multi-dimensional arrays are sliced the same way, but the marker has to be a whole extra entry of the first
      // dimension (so that the array stays rectangular). It's filled with the marker, using the lengths of the other dimensions.
      selectExpressions[index] = safeSql`
        case 
          when octet_length(${col}::text) > ${literal(maxCharacters)} 
          then
            case
              when array_ndims(${col}) = 1
              then
                (select array_cat(${col}[1:${literal(maxArraySize)}]${arrayTypeCast}, ${lastElement}${arrayTypeCast}))${arrayTypeCast}
              else
                array_cat(
                  ${col}[1:${literal(maxArraySize)}]${arrayTypeCast},
                  array_fill(
                    ${marker},
                    array(select array_length(${col}, d) from generate_series(2, array_ndims(${col})) as d order by d)
                  )${arrayTypeCast}
                )${arrayTypeCast}
            end
          else ${col}${arrayTypeCast}
        end
      `
    }
  })

  const selectClause = joinSqlFragments(selectExpressions, ',')
  const finalQuery = new Query()
  // Now, we apply our selection logic with the tables truncation on the _base_query constructed before
  const finalQueryChain = finalQuery.from('_base_query').select(selectClause)
  return safeSql`${baseSelectQuery}
  ${finalQueryChain.toSql({ isCTE: true, isFinal: true })}`
}

export default {
  shouldTruncateColumn,
  getTableRowsSql,
  getDefaultOrderByColumns,
}
