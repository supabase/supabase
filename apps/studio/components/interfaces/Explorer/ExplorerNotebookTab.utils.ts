import { type Snapshot } from 'valtio'

import { type QueryResult } from './types'
import { convertResultsToMarkdown } from '@/components/interfaces/SQLEditor/UtilityPanel/Results.utils'
import { formatTimeRange } from '@/components/ui/AIAssistantPanel/AssistantNotebookPreview.utils'
import { type Cell } from '@/data/content/notebooks/notebook-schema'
import { getCodeFence } from '@/lib/markdown'

const MUTATING_STATEMENT_REGEX =
  /^\s*(insert|update|delete|create|alter|drop|truncate|grant|revoke|merge|do|call|refresh)\b/i

const AS_KEYWORD_BEFORE = String.raw`(?<![\p{L}\p{N}_$])as\s+`

const INTO_CLAUSE = String.raw`(?<!(?<!${AS_KEYWORD_BEFORE})${AS_KEYWORD_BEFORE})\binto\b`

const SELECT_INTO_REGEX = new RegExp(String.raw`^\s*select\b[\s\S]*${INTO_CLAUSE}`, 'iu')

const FALSE_BOOLEAN_OPTION = String.raw`(?:f(?:a(?:l(?:se?)?)?)?|no?|off?|0)\b`

const EXECUTING_WRAPPER_REGEX = new RegExp(
  String.raw`^\s*(?:with\b|explain(?:\s+analy[sz]e\b|\s*\([^)]*\banaly[sz]e\b(?!\s+${FALSE_BOOLEAN_OPTION})))`,
  'iu'
)

const DATA_MODIFYING_KEYWORD_REGEX = new RegExp(
  String.raw`\b(?:insert|delete|merge)\b|(?<!${AS_KEYWORD_BEFORE})\bcreate\b|${INTO_CLAUSE}|(?<!\bfor\s+(?:no\s+key\s+)?)\bupdate\b`,
  'iu'
)

const IDENTIFIER_CHAR_REGEX = /[\p{L}\p{N}_$]/u

const DOLLAR_QUOTE_OPENER_REGEX = /\$(?:[\p{L}_][\p{L}\p{N}_]*)?\$/uy

const LINE_BREAK_REGEX = /[\r\n]/g

const LINE_COMMENT_REGEX = /--[^\r\n]*/g

const isStringContinuationGap = (gap: string) => {
  const gapWithoutComments = gap.replace(LINE_COMMENT_REGEX, '')
  return /^\s*$/.test(gapWithoutComments) && /[\r\n]/.test(gapWithoutComments)
}

const findQuotedSpanEnd = (sql: string, start: number, allowsBackslashEscapes: boolean) => {
  const quote = sql[start]
  let index = start + 1
  while (index < sql.length) {
    if (allowsBackslashEscapes && sql[index] === '\\') {
      index += 2
    } else if (sql[index] !== quote) {
      index += 1
    } else if (sql[index + 1] === quote) {
      index += 2
    } else {
      return index + 1
    }
  }
  return sql.length
}

const findLineCommentEnd = (sql: string, start: number) => {
  LINE_BREAK_REGEX.lastIndex = start
  return LINE_BREAK_REGEX.exec(sql)?.index ?? sql.length
}

const findBlockCommentEnd = (sql: string, start: number) => {
  let depth = 0
  let index = start
  while (index < sql.length) {
    if (sql.startsWith('/*', index)) {
      depth += 1
      index += 2
    } else if (sql.startsWith('*/', index)) {
      depth -= 1
      index += 2
      if (depth === 0) return index
    } else {
      index += 1
    }
  }
  return sql.length
}

const findDollarQuotedSpanEnd = (sql: string, start: number) => {
  if (IDENTIFIER_CHAR_REGEX.test(sql[start - 1] ?? '')) return undefined
  DOLLAR_QUOTE_OPENER_REGEX.lastIndex = start
  const opener = DOLLAR_QUOTE_OPENER_REGEX.exec(sql)?.[0]
  if (!opener) return undefined
  const closerStart = sql.indexOf(opener, start + opener.length)
  return closerStart === -1 ? sql.length : closerStart + opener.length
}

const isEscapeStringPrefix = (sql: string, quoteIndex: number) =>
  /[eE]/.test(sql[quoteIndex - 1] ?? '') && !IDENTIFIER_CHAR_REGEX.test(sql[quoteIndex - 2] ?? '')

const splitStatementsWithLiteralsMasked = (sql: string) => {
  const statements: string[] = []
  let current = ''
  let index = 0
  let escapeStringEnd: number | undefined
  while (index < sql.length) {
    const char = sql[index]
    if (sql.startsWith('--', index)) {
      index = findLineCommentEnd(sql, index)
      current += ' '
    } else if (sql.startsWith('/*', index)) {
      index = findBlockCommentEnd(sql, index)
      current += ' '
    } else if (char === "'") {
      const continuesEscapeString =
        escapeStringEnd !== undefined && isStringContinuationGap(sql.slice(escapeStringEnd, index))
      const allowsBackslashEscapes = continuesEscapeString || isEscapeStringPrefix(sql, index)
      index = findQuotedSpanEnd(sql, index, allowsBackslashEscapes)
      escapeStringEnd = allowsBackslashEscapes ? index : undefined
      current += "''"
    } else if (char === '"') {
      index = findQuotedSpanEnd(sql, index, false)
      current += '""'
    } else if (char === '$' && findDollarQuotedSpanEnd(sql, index) !== undefined) {
      index = findDollarQuotedSpanEnd(sql, index) as number
      current += '$$'
    } else if (char === ';') {
      statements.push(current)
      current = ''
      index += 1
    } else {
      current += char
      index += 1
    }
  }
  statements.push(current)
  return statements
}

const isMutatingStatement = (statement: string) =>
  MUTATING_STATEMENT_REGEX.test(statement) ||
  SELECT_INTO_REGEX.test(statement) ||
  (EXECUTING_WRAPPER_REGEX.test(statement) && DATA_MODIFYING_KEYWORD_REGEX.test(statement))

export type QueryCellSummary = { id: string; title: string }

type FindQueryCellsArgs = {
  cells: readonly Snapshot<Cell>[]
  /**
   * Lets a caller also check each cell's live editor buffer as well. The store
   * only updates on a Monaco blur commit, which fires asynchronously, so a scan
   * against the store alone can miss SQL typed just before the run click.
   */
  getLiveSql?: (cellId: string) => string | undefined
}

type SqlMatchers = Record<string, (sql: string) => boolean>

/**
 * Finds database cells that match one or more SQL predicates in a single pass.
 */
export function findQueryCellsMatchingSql<T extends SqlMatchers>({
  cells,
  getLiveSql,
  matchers,
}: FindQueryCellsArgs & {
  matchers: T
}): Record<keyof T, QueryCellSummary[]> {
  const matchingCells = {} as Record<keyof T, QueryCellSummary[]>
  for (const name in matchers) {
    matchingCells[name] = []
  }

  cells.forEach((cell) => {
    if (cell._tag !== 'database_cell') return

    const sql = [cell.unchecked_sql, getLiveSql?.(cell._id)].filter(
      (value): value is string => value !== undefined
    )
    const summary = { id: cell._id, title: cell.title ?? 'Untitled query' }

    for (const name in matchers) {
      if (sql.some(matchers[name])) matchingCells[name].push(summary)
    }
  })

  return matchingCells
}

/**
 * Whether `sql` contains any statement that writes to data or schema, as opposed to a
 * read-only query. Checked per `;`-delimited statement so a mutating statement anywhere
 * in a multi-statement cell is caught, not just when it leads.
 */
export function isMutatingSql(sql: string): boolean {
  return splitStatementsWithLiteralsMasked(sql).some(isMutatingStatement)
}

/**
 * A query cell's last in-session result rendered as a markdown table, or its error if the
 * last run failed — whichever is more useful to paste. Undefined when the cell hasn't been
 * run this session (results aren't persisted with the notebook, see QueryCell's local result
 * state), or when `currentSql` has since diverged from the SQL that produced the result —
 * e.g. the cell was edited but not rerun — since pairing stale results with the current SQL
 * would misrepresent what that query actually returns.
 */
function formatQueryResult(
  result: QueryResult | undefined,
  currentSql: string
): string | undefined {
  if (!result || result.sql !== currentSql) return undefined
  if (result.error) return `**Error:** ${result.error.message}`

  const table = result.rows ? convertResultsToMarkdown([...result.rows]) : undefined
  return table ? `**Results:**\n\n${table}` : undefined
}

/**
 * Renders a notebook as a markdown document meant to be pasted into an external agent:
 * markdown cells verbatim, query cells as a labelled SQL block. A log cell's `time_range`
 * is called out separately since it's applied as a request parameter rather than baked
 * into the SQL text.
 */
export function notebookToMarkdown({
  name,
  cells,
  getResult,
}: {
  name: string
  cells: readonly Snapshot<Cell>[]
  getResult?: (cellId: string) => QueryResult | undefined
}): string {
  const sections = cells.map((cell) => {
    switch (cell._tag) {
      case 'markdown_cell':
        return cell.text
      case 'database_cell':
      case 'log_cell': {
        const header =
          cell._tag === 'database_cell'
            ? `### ${cell.title ?? 'Untitled query'} (Postgres)`
            : `### ${cell.title ?? 'Untitled query'} (Logs — ClickHouse)\n\n_Time range: ${formatTimeRange(cell.time_range)}_`

        const fence = getCodeFence(cell.unchecked_sql)

        return [
          header,
          `${fence}sql\n${cell.unchecked_sql}\n${fence}`,
          formatQueryResult(getResult?.(cell._id), cell.unchecked_sql),
        ]
          .filter((part): part is string => part !== undefined)
          .join('\n\n')
      }
    }
  })

  return [`# ${name}`, ...sections].join('\n\n')
}
