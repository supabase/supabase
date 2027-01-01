import { untrustedSql, type SafeSqlFragment, type UntrustedSqlFragment } from '@supabase/pg-meta'
import { TABLE_EVENT_ACTIONS, type SqlEditorQueryCompletedEvent } from 'common/telemetry-constants'

import { isLogsSource, sqlSourceToFenceLanguage, type SqlSnippetSource } from './querySource'
import {
  alterDatabasePreventConnectionStatements,
  destructiveSqlRegex,
  NEW_SQL_SNIPPET_SKELETON,
  sqlAiDisclaimerComment,
  untitledSnippetTitle,
  updateWithoutWhereRegex,
} from './SQLEditor.constants'
import {
  ContentDiff,
  DiffType,
  type IStandaloneCodeEditor,
  type PotentialIssues,
} from './SQLEditor.types'
import type { SnippetWithContent } from '@/data/content/sql-folders-query'
import type { DatabaseEventTrigger } from '@/data/database-event-triggers/database-event-triggers-query'
import { untrustedLogSql, type UntrustedLogSqlFragment } from '@/data/logs/safe-analytics-sql'
import type { Database } from '@/data/read-replicas/replicas-query'
import { applyAutoLimit, findSqlErrorLineMarker } from '@/data/sql/utils'
import { generateUuid } from '@/lib/api/snippets.browser'
import { isStudioError, type StudioErrorTag } from '@/lib/errors/studio-errors'
import { removeCommentsFromSql } from '@/lib/helpers'
import { wrapWithRoleImpersonation } from '@/lib/role-impersonation'
import { sqlEventParser } from '@/lib/sql-event-parser'
import {
  isRoleImpersonationEnabled,
  type RoleImpersonationState,
} from '@/state/role-impersonation-state'

export type CreateTableWithoutRLS = {
  schema?: string
  tableName: string
}

// The ensure_rls event trigger only auto-enables RLS on tables in the public
// schema (see AUTO_ENABLE_RLS_EVENT_TRIGGER_SQL).
const ENSURE_RLS_TRIGGER_SCHEMAS = new Set(['public'])

export function hasActiveEnsureRLSTrigger(triggers: DatabaseEventTrigger[] | undefined) {
  return (
    triggers?.some(
      (t) =>
        (t.name === 'ensure_rls' || t.function_name === 'rls_auto_enable') &&
        t.enabled_mode !== 'DISABLED'
    ) ?? false
  )
}

/**
 * Filters out CREATE TABLE entries that will be covered by the project's
 * ensure_rls event trigger (which only handles tables in the public schema).
 * Tables in any other schema are returned unchanged so the user is still warned.
 */
export function filterTablesCoveredByEnsureRLSTrigger(
  tables: CreateTableWithoutRLS[],
  hasTrigger: boolean
): CreateTableWithoutRLS[] {
  if (!hasTrigger) return tables
  return tables.filter((t) => !ENSURE_RLS_TRIGGER_SCHEMAS.has((t.schema ?? 'public').toLowerCase()))
}

export const createSqlSnippetSkeletonV2 = ({
  name,
  sql,
  owner_id,
  project_id,
  folder_id,
  idOverride,
  source = 'database',
}: {
  name: string
  sql: string
  owner_id: number
  project_id: number
  folder_id?: string
  /**
   * Optionally, provide a specific snippetId to use for the snippet. This is used to ensure the snippet is created
   * with a known id, such as to prevent flicker in the SQL editor when adding new unsaved snippets.
   */
  idOverride?: string
  /**
   * Which backend the new snippet targets.
   */
  source?: SqlSnippetSource
}): SnippetWithContent => {
  const id = idOverride ?? generateUuid([folder_id, `${name}.sql`])

  const base = {
    ...NEW_SQL_SNIPPET_SKELETON,
    id,
    owner_id,
    project_id,
    name,
    folder_id,
    favorite: false,
    inserted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    status: 'new' as const,
  }

  if (source === 'logs') {
    return {
      ...base,
      type: 'log_sql',
      content: {
        schema_version: NEW_SQL_SNIPPET_SKELETON.content.schema_version,
        content_id: id ?? '',
        unchecked_sql: untrustedLogSql(sql ?? ''),
      },
    }
  }

  return {
    ...base,
    type: 'sql',
    content: {
      ...NEW_SQL_SNIPPET_SKELETON.content,
      content_id: id ?? '',
      unchecked_sql: untrustedSql(sql ?? ''),
    },
  }
}

// Postgres allows non-ASCII letters in identifiers and dollar-quote tags.
const IDENT_REGEX = /[A-Za-z_\u0080-\uFFFF][\w$\u0080-\uFFFF]*/y
const DOLLAR_TAG_REGEX = /\$(?:[A-Za-z_\u0080-\uFFFF][\w\u0080-\uFFFF]*)?\$/y
const NUMBER_REGEX = /\d\w*/y
const QUOTE_START_REGEX = /(?:e(?=')|u&)?(['"])/iy
const QUOTED_TOKEN_REGEX = /^(?:e|u&)?(['"])([\s\S]*)\1$/

const matchAt = (regex: RegExp, sql: string, index: number) => {
  regex.lastIndex = index
  return regex.exec(sql)
}

// Index just past the closing quote of the string or quoted identifier that
// opens at `openIndex`, or -1 if it never closes.
function findQuoteEnd(sql: string, openIndex: number, hasBackslashEscapes: boolean): number {
  const quote = sql[openIndex]
  for (let i = openIndex + 1; i < sql.length; i += 1) {
    if (hasBackslashEscapes && sql[i] === '\\') i += 1
    else if (sql[i] === quote) {
      if (sql[i + 1] !== quote) return i + 1
      i += 1
    }
  }
  return -1
}

// Index just past the `*/` that closes the comment at `openIndex`. Postgres
// block comments nest.
function findBlockCommentEnd(sql: string, openIndex: number): number {
  let depth = 1
  let i = openIndex + 2
  while (i < sql.length && depth > 0) {
    if (sql.startsWith('/*', i)) {
      depth += 1
      i += 2
    } else if (sql.startsWith('*/', i)) {
      depth -= 1
      i += 2
    } else {
      i += 1
    }
  }
  return i
}

// Split the SQL into statements of lowercase tokens. A single pass over the
// original text is needed because comments, strings and dollar quotes can each
// contain the markers of the others. Quoted spans become one token that keeps
// its quotes, so its contents never read as a keyword.
function tokenizeSqlStatements(sql: string): string[][] {
  const statements: string[][] = []
  let tokens: string[] = []
  let i = 0

  const pushQuoted = (token: string) => {
    // UESCAPE '!' belongs to the U&"..." before it. Drop it so that a name is
    // always one token.
    if (tokens.at(-1) === 'uescape' && tokens.at(-2)?.startsWith('u&')) tokens.pop()
    else tokens.push(token.toLowerCase())
  }

  while (i < sql.length) {
    const ch = sql[i]

    if (/\s/.test(ch)) {
      i += 1
      continue
    }

    if (sql.startsWith('--', i)) {
      while (i < sql.length && sql[i] !== '\n' && sql[i] !== '\r') i += 1
      continue
    }

    if (sql.startsWith('/*', i)) {
      i = findBlockCommentEnd(sql, i)
      continue
    }

    if (ch === ';') {
      statements.push(tokens)
      tokens = []
      i += 1
      continue
    }

    const quoteStart = matchAt(QUOTE_START_REGEX, sql, i)
    if (quoteStart) {
      const openIndex = i + quoteStart[0].length - 1
      // 'a' 'b' on separate lines is one string, so a piece that follows an
      // E'...' string has backslash escapes too.
      const hasBackslashEscapes =
        /^e/i.test(quoteStart[0]) || (ch === "'" && !!tokens.at(-1)?.startsWith("e'"))
      const end = findQuoteEnd(sql, openIndex, hasBackslashEscapes)
      if (end === -1) {
        i = openIndex + 1
        continue
      }
      const prefix = hasBackslashEscapes ? 'e' : quoteStart[0].slice(0, -1)
      pushQuoted(prefix + sql.slice(openIndex, end))
      i = end
      continue
    }

    const dollarTag = matchAt(DOLLAR_TAG_REGEX, sql, i)?.[0]
    if (dollarTag) {
      const bodyStart = i + dollarTag.length
      const bodyEnd = sql.indexOf(dollarTag, bodyStart)
      if (bodyEnd === -1) {
        i = bodyStart
        continue
      }
      pushQuoted(`'${sql.slice(bodyStart, bodyEnd)}'`)
      i = bodyEnd + dollarTag.length
      continue
    }

    const word = (matchAt(IDENT_REGEX, sql, i) ?? matchAt(NUMBER_REGEX, sql, i))?.[0] ?? ch
    tokens.push(word.toLowerCase())
    i += word.length
  }

  statements.push(tokens)
  return statements
}

// Returns the explained statement when EXPLAIN would run it, or null when it
// only plans it.
function getExecutedExplainStatement(tokens: string[]): string[] | null {
  if (tokens[1] === 'analyze' || tokens[1] === 'analyse') {
    return tokens.slice(tokens[2] === 'verbose' ? 3 : 2)
  }
  if (tokens[1] !== '(') return null

  const optionsEnd = tokens.indexOf(')')
  // Option names and values may be quoted: ("analyze"), (analyze 'off').
  const unquote = (token: string) => QUOTED_TOKEN_REGEX.exec(token)?.[2] ?? token

  let isAnalyzing = false
  for (let i = 2; i < optionsEnd; i += 1) {
    const isOptionName = i === 2 || tokens[i - 1] === ','
    // A U&"..." name can spell `analyze` with escapes, so assume that it does.
    const isAnalyze = unquote(tokens[i]) === 'analyze' || tokens[i].startsWith('u&')
    if (!isOptionName || !isAnalyze) continue

    const isSigned = tokens[i + 1] === '+' || tokens[i + 1] === '-'
    const value = unquote(tokens[isSigned ? i + 2 : i + 1])
    // Only a value that is clearly off counts as off. Anything else, such as a
    // string with escapes, is better off with a warning too many.
    isAnalyzing = !/^(?:false|off|0[xob]?[0_]*)$/.test(value)
  }
  return isAnalyzing ? tokens.slice(optionsEnd + 1) : null
}

// Index just past the `)` that closes the `(` at `openIndex`, or -1.
function skipParens(tokens: string[], openIndex: number): number {
  let depth = 0
  for (let i = openIndex; i < tokens.length; i += 1) {
    if (tokens[i] === '(') depth += 1
    else if (tokens[i] === ')') {
      depth -= 1
      if (depth === 0) return i + 1
    }
  }
  return -1
}

// MERGE deletes only through `WHEN [NOT] MATCHED ... THEN DELETE`. Skip
// parentheses and CASE ... END, where `then delete` is a column named delete.
function isMergeWithDelete(tokens: string[]): boolean {
  let caseDepth = 0
  for (let i = 1; i < tokens.length; i += 1) {
    if (tokens[i] === '(') {
      const end = skipParens(tokens, i)
      if (end === -1) return false
      i = end - 1
    } else if (tokens[i - 1] === '.') {
      // `s.end` and `s.case` are columns
      continue
    } else if (tokens[i] === 'case') caseDepth += 1
    else if (tokens[i] === 'end') caseDepth -= 1
    else if (caseDepth === 0 && tokens[i] === 'then' && tokens[i + 1] === 'delete') return true
  }
  return false
}

// Walk `WITH [RECURSIVE] name [(cols)] AS [[NOT] MATERIALIZED] (body), ...`
// and check each CTE body and the main statement on their own, so `delete`
// only counts where a statement can start.
function isDestructiveWith(tokens: string[]): boolean {
  // `recursive` is the keyword unless it is itself the CTE name.
  let i = tokens[1] === 'recursive' && tokens[2] !== 'as' && tokens[2] !== '(' ? 2 : 1
  while (i < tokens.length) {
    i += 1 // CTE name
    if (tokens[i] === '(') i = skipParens(tokens, i)
    if (i === -1 || tokens[i] !== 'as') return false
    i += 1
    if (tokens[i] === 'not') i += 1
    if (tokens[i] === 'materialized') i += 1
    if (tokens[i] !== '(') return false
    const bodyEnd = skipParens(tokens, i)
    if (bodyEnd === -1) return false
    if (isDestructiveStatement(tokens.slice(i + 1, bodyEnd - 1))) return true
    i = bodyEnd
    // Skip the clauses a recursive CTE may have. They are read by position, as
    // a column can be named `set`:
    //   SEARCH {BREADTH | DEPTH} FIRST BY col [, ...] SET col
    //   CYCLE col [, ...] SET col [TO value DEFAULT value] USING col
    while (tokens[i] === 'search' || tokens[i] === 'cycle') {
      i += tokens[i] === 'search' ? 4 : 1 // past `search ... first by` or `cycle`
      i += 1 // first column
      while (tokens[i] === ',') i += 2
      i += 2 // `set` and its column
      // DEFAULT and USING are reserved words, so the marker values can be
      // skipped up to them whatever form the constants take.
      if (tokens[i] === 'to') {
        while (i < tokens.length && tokens[i] !== 'using') i += 1
      }
      if (tokens[i] === 'using') i += 2
    }
    if (tokens[i] !== ',') return isDestructiveStatement(tokens.slice(i))
    i += 1
  }
  return false
}

function isDestructiveStatement(tokens: string[]): boolean {
  switch (tokens[0]) {
    case '(': {
      const start = tokens.findIndex((token) => token !== '(')
      return start !== -1 && isDestructiveStatement(tokens.slice(start))
    }
    case 'delete':
      return tokens[1] === 'from'
    case 'truncate':
      return true
    case 'with':
      return isDestructiveWith(tokens)
    case 'merge':
      return isMergeWithDelete(tokens)
    case 'copy':
      return tokens[1] === '(' && isDestructiveStatement(tokens.slice(1))
    case 'create': {
      // CREATE [TEMP | UNLOGGED | ...] TABLE name AS query
      const asIndex = tokens.indexOf('as')
      return (
        tokens.slice(1, 4).includes('table') &&
        asIndex !== -1 &&
        isDestructiveStatement(tokens.slice(asIndex + 1))
      )
    }
    case 'explain': {
      const explained = getExecutedExplainStatement(tokens)
      return explained !== null && isDestructiveStatement(explained)
    }
    default:
      return false
  }
}

export function checkDestructiveQuery(sql: string) {
  const cleanedSql = removeCommentsFromSql(sql)
  if (destructiveSqlRegex.some((regex) => regex.test(cleanedSql))) {
    return true
  }
  return tokenizeSqlStatements(sql).some(isDestructiveStatement)
}

// Replace the contents of single-quoted string literals and double-quoted
// identifiers with empty quotes, so a downstream `where` scan can't be fooled
// by tokens like `UPDATE "where table" SET ...` or `SET name = 'where x'`.
// Postgres uses doubled quotes to escape, so `''` and `""` are matched as
// part of the same span rather than terminating it.
const stripQuotedSpans = (sql: string) =>
  sql.replace(/'(?:''|[^'])*'/g, "''").replace(/"(?:""|[^"])*"/g, '""')

// Function to check for UPDATE queries without WHERE clause
export function isUpdateWithoutWhere(sql: string): boolean {
  const updateStatements = sql
    .split(';')
    .filter((statement) => statement.trim().toLowerCase().startsWith('update'))
  return updateStatements.some(
    (statement) =>
      updateWithoutWhereRegex.test(statement) && !/where\s/i.test(stripQuotedSpans(statement))
  )
}

/**
 * Returns CREATE TABLE statements in `sql` that do not have a matching
 * ALTER TABLE ... ENABLE ROW LEVEL SECURITY in the same SQL submission.
 *
 * Operates on the SQL passed in (which is the user's selection if any, or the
 * full editor contents otherwise) so partial-execution selects work naturally.
 */
export function getCreateTablesMissingRLS(sql: string): CreateTableWithoutRLS[] {
  const events = sqlEventParser.getTableEvents(sql)

  // Match case-sensitively. Lowercasing would let quoted identifiers like
  // "MyTable" and "mytable" — which are different tables in Postgres — collide
  // and silently suppress the warning. The trade-off is rare false positives
  // when users mix case for *unquoted* identifiers (Postgres would have folded
  // them anyway), which is annoying but safe.
  const key = (e: { schema?: string; tableName?: string }) => `${e.schema ?? ''}.${e.tableName}`

  const rlsEnabled = new Set(
    events.filter((e) => e.type === TABLE_EVENT_ACTIONS.TableRLSEnabled && e.tableName).map(key)
  )

  return events
    .filter((e) => e.type === TABLE_EVENT_ACTIONS.TableCreated && e.tableName)
    .filter((e) => !rlsEnabled.has(key(e)))
    .map((e) => ({ schema: e.schema, tableName: e.tableName as string }))
}

/**
 * Appends `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` statements to `sql`
 * for each provided table.
 */
export function appendEnableRLSStatements(sql: string, tables: CreateTableWithoutRLS[]) {
  if (tables.length === 0) return sql

  // Postgres folds unquoted identifiers to lowercase, so any identifier that
  // isn't strictly lowercase-safe (e.g. "MyTable", "user table") must be quoted
  // to refer back to the original table.
  const quote = (identifier: string) =>
    /^[a-z_][a-z0-9_]*$/.test(identifier) ? identifier : `"${identifier.replace(/"/g, '""')}"`

  const additions = tables
    .map(({ schema, tableName }) => {
      const target = schema ? `${quote(schema)}.${quote(tableName)}` : quote(tableName)
      return `ALTER TABLE ${target} ENABLE ROW LEVEL SECURITY;`
    })
    .join('\n')

  const trimmed = sql.replace(/\s+$/, '')
  // If the SQL ends with a line comment, the appended ';' would be swallowed,
  // so put the terminator on its own line.
  const endsWithLineComment = /--[^\r\n]*$/.test(trimmed)
  const separator = trimmed.endsWith(';') ? '\n\n' : endsWithLineComment ? '\n;\n\n' : ';\n\n'

  return `${trimmed}${separator}-- Added by Supabase: enable Row Level Security on newly created tables\n${additions}\n`
}

export function checkAlterDatabaseConnection(sql: string): boolean {
  const cleanedSql = removeCommentsFromSql(sql)
  const statements = cleanedSql
    .split(';')
    .filter((statement) => statement.trim().toLowerCase().startsWith('alter database'))
  return statements.some((statement) =>
    alterDatabasePreventConnectionStatements.some((x) => statement.toLowerCase().includes(x))
  )
}

/**
 * Runs every pre-execution safety check on a query and packages the results as
 * `PotentialIssues`, used both to decide whether to show the warning modal and
 * to render its content.
 */
export function analyzeQueryIssues(
  sql: string,
  eventTriggers: DatabaseEventTrigger[] | undefined
): PotentialIssues {
  return {
    hasDestructiveOperations: checkDestructiveQuery(sql),
    hasUpdateWithoutWhere: isUpdateWithoutWhere(sql),
    hasAlterDatabasePreventConnection: checkAlterDatabaseConnection(sql),
    createTablesMissingRLS: filterTablesCoveredByEnsureRLSTrigger(
      getCreateTablesMissingRLS(sql),
      hasActiveEnsureRLSTrigger(eventTriggers)
    ),
  }
}

/**
 * Whether `issues` should block an unforced run behind the warning modal.
 */
export function hasBlockingIssues(issues: PotentialIssues, force: boolean): boolean {
  return (
    !force &&
    (!!issues.hasDestructiveOperations ||
      !!issues.hasUpdateWithoutWhere ||
      !!issues.hasAlterDatabasePreventConnection ||
      (issues.createTablesMissingRLS?.length ?? 0) > 0)
  )
}

/**
 * Resolves the connection string for the currently selected database (primary
 * or read replica) from the read-replicas list. Shared by the run and explain
 * flows so the lookup isn't duplicated.
 */
export function resolveConnectionString(
  databases: readonly Database[] | undefined,
  selectedDatabaseId: string | undefined
): string | undefined {
  return (
    databases?.find((db) => db.identifier === selectedDatabaseId)?.connectionString ?? undefined
  )
}

/**
 * Whether a query run should lazily kick off AI title generation for the
 * snippet: only when the org has AI enabled (a disabled org would silently
 * forward the query to the AI provider without consent), the snippet still
 * has its placeholder name, and we're running on the hosted platform.
 */
export function shouldAutoGenerateTitle({
  aiOptInLevel,
  snippetName,
  isPlatform,
}: {
  aiOptInLevel: string
  snippetName: string | undefined
  isPlatform: boolean
}): boolean {
  return (
    aiOptInLevel !== 'disabled' && !!snippetName?.startsWith(untitledSnippetTitle) && isPlatform
  )
}

/**
 * Builds the params passed to `useExecuteSqlMutation`'s `execute`: applies the
 * auto-limit suffix and role impersonation to the SQL, and derives the
 * `autoLimit`/`isRoleImpersonationEnabled` flags. Callers still attach their
 * own `handleError`.
 */
export function buildExecuteParams({
  sql,
  limit,
  connectionString,
  projectRef,
  impersonatedRoleState,
}: {
  sql: SafeSqlFragment
  limit: number
  connectionString: string | undefined
  projectRef: string
  impersonatedRoleState: RoleImpersonationState
}) {
  const { sql: formattedSql, appendAutoLimit } = applyAutoLimit(sql, limit)

  return {
    projectRef,
    connectionString,
    sql: wrapWithRoleImpersonation(formattedSql, impersonatedRoleState),
    sqlOrigin: 'user' as const,
    autoLimit: appendAutoLimit ? limit : undefined,
    isRoleImpersonationEnabled: isRoleImpersonationEnabled(impersonatedRoleState.role),
    isStatementTimeoutDisabled: true as const,
    contextualInvalidation: true as const,
  }
}

/**
 * Derives the stable snippet id + loading state for the editor from the URL.
 */
export function deriveSnippetIdentity({
  urlId,
  generatedId,
  snippets,
}: {
  urlId: string | undefined
  generatedId: string
  snippets: Record<string, { snippet: { content?: unknown } }>
}): { id: string; isLoading: boolean } {
  const id = !urlId || urlId === 'new' ? generatedId : urlId

  // `snippets` is typed as always present, but has been seen arriving `undefined` at runtime, and
  // an entry can be missing its `snippet`. Either case means the content isn't there yet.
  const snippetIsLoading = snippets?.[id]?.snippet?.content === undefined
  const isLoading = urlId === 'new' ? false : snippetIsLoading

  return { id, isLoading }
}

export const generateMigrationCliCommand = (id: string, name: string, isNpx = false) =>
  `
${isNpx ? 'npx ' : ''}supabase snippets download ${id} |
${isNpx ? 'npx ' : ''}supabase migration new ${name}
`.trim()

export const generateSeedCliCommand = (id: string, isNpx = false) =>
  `
${isNpx ? 'npx ' : ''}supabase snippets download ${id} >> \\
  supabase/seed.sql
`.trim()

export const generateFileCliCommand = (id: string, name: string, isNpx = false) =>
  `
${isNpx ? 'npx ' : ''}supabase snippets download ${id} > \\
  ${name}.sql
`.trim()

export const compareAsModification = (sqlDiff: ContentDiff) => {
  const formattedModified = sqlDiff.modified.replace(sqlAiDisclaimerComment, '').trim()

  return {
    original: sqlDiff.original,
    modified: `${formattedModified}`,
  }
}

export const compareAsAddition = (sqlDiff: ContentDiff) => {
  const formattedOriginal = sqlDiff.original.replace(sqlAiDisclaimerComment, '').trim()
  const formattedModified = sqlDiff.modified.replace(sqlAiDisclaimerComment, '').trim()
  const newModified = (formattedOriginal ? formattedOriginal + '\n\n' : '') + formattedModified

  return {
    original: sqlDiff.original,
    modified: newModified,
  }
}

export const compareAsNewSnippet = (sqlDiff: ContentDiff) => {
  return {
    original: '',
    modified: sqlDiff.modified,
  }
}

/**
 * Resolves the SQL to act on from the editor: the current selection if there is
 * one, otherwise the full editor contents, falling back to the snippet's stored
 * SQL. Mirrors the logic that used to be duplicated inline across the run,
 * prettify and explain flows.
 *
 * Returns an `UntrustedSqlFragment`: editor contents (and snippet
 * `unchecked_sql`) can be influenced by third parties (e.g. URL-prefilled
 * snippets), so the value must only be promoted to executable via
 * `acceptUntrustedSql` inside an explicit run/explain user action.
 */
export function getEditorSql(
  editor: IStandaloneCodeEditor,
  snippetContent?: string
): UntrustedSqlFragment {
  const selection = editor.getSelection()
  const selectedValue = selection ? editor.getModel()?.getValueInRange(selection) : undefined
  return untrustedSql((selectedValue || editor.getValue()) ?? snippetContent)
}

/**
 * Parses the `LINE n:` marker Postgres adds to a syntax error into the 1-based
 * editor line to highlight. Postgres reports `LINE` relative to the SQL it was
 * sent (line 1 is the first line of that SQL), so `startLineNumber` is the
 * 1-based editor line where that SQL begins: the selection's start line, or 1
 * when the whole editor was run. Reads `formattedError` first and falls back to
 * `message`, because some environments only return the latter. Returns `NaN`
 * when neither carries a `LINE` marker; callers guard on that.
 */
export function computeErrorHighlightLine(
  error: { formattedError?: string; message?: string },
  startLineNumber: number
): number {
  const marker =
    findSqlErrorLineMarker(error.formattedError ?? '') ??
    findSqlErrorLineMarker(error.message ?? '')
  return marker ? startLineNumber - 1 + marker.line : NaN
}

/**
 * Reassembles the original vs. modified SQL for an AI completion diff from the
 * completion metadata (text before/after the cursor + selection) and the
 * generated replacement text.
 */
export function assembleCompletionDiff(
  meta: { textBeforeCursor?: string; textAfterCursor?: string; selection?: string },
  text: string
): ContentDiff {
  const beforeSelection = meta.textBeforeCursor ?? ''
  const afterSelection = meta.textAfterCursor ?? ''
  const selection = meta.selection ?? ''
  return {
    original: beforeSelection + selection + afterSelection,
    modified: beforeSelection + text + afterSelection,
  }
}

/**
 * The SQL dialect the AI writes. Mirrors the `dialect` enum the completion API
 * route accepts — a snippet's dialect follows its source and never flips, so a
 * logs snippet always gets ClickHouse SQL and a database snippet Postgres.
 */
export type SqlDialect = 'postgres' | 'clickhouse'

/**
 * Maps a snippet's query source to the dialect the AI should write in. Logs
 * snippets run against the ClickHouse-backed analytics endpoint; everything
 * else runs against the user's Postgres database.
 */
export function sqlSourceToDialect(source: SqlSnippetSource): SqlDialect {
  return isLogsSource(source) ? 'clickhouse' : 'postgres'
}

/**
 * Builds the request body sent to the AI completion endpoint. `dialect` is
 * omitted when undefined so callers that don't care keep the route's Postgres
 * default. `options` is the caller-provided extra fields (e.g.
 * `completionMetadata`), merged in last so it can override the defaults if it
 * ever needs to.
 */
export function buildCompletionRequestBody({
  projectRef,
  connectionString,
  orgSlug,
  dialect,
  options,
}: {
  projectRef: string | undefined
  connectionString: string | undefined | null
  orgSlug: string | undefined
  dialect?: SqlDialect
  options?: { completionMetadata?: unknown }
}): {
  projectRef: string | undefined
  connectionString: string | undefined | null
  language: 'sql'
  orgSlug: string | undefined
  dialect?: SqlDialect
  completionMetadata?: unknown
} {
  return {
    projectRef,
    connectionString,
    language: 'sql',
    orgSlug,
    ...(dialect !== undefined && { dialect }),
    ...(options ?? {}),
  }
}

/**
 * Names the dialect for a logs snippet, whose SQL is ClickHouse against the `logs`
 * table. The in-app assistant also learns this from the message's `sqlSource`
 * metadata, but the same text is offered as "Copy prompt" and pasted into external
 * models, so it has to stand on its own — otherwise a logs error gets Postgres advice.
 */
const CLICKHOUSE_LOGS_DEBUG_HINT =
  'This query runs against the Supabase logs table on a ClickHouse-backed engine, not Postgres.'

/** The shared ask + error + dialect preamble behind both debug entry points. */
function buildDebugRequestText(errorMessage: string, source: SqlSnippetSource): string {
  const ask = `Help me to debug the attached sql snippet which gives the following error: \n\n${errorMessage}`
  return isLogsSource(source) ? `${ask}\n\n${CLICKHOUSE_LOGS_DEBUG_HINT}` : ask
}

/**
 * Builds the prompt text used to ask the assistant to debug a failing snippet, and
 * offered verbatim as the dropdown's copyable prompt.
 */
export function buildDebugPromptText(
  sql: string,
  errorMessage: string,
  source: SqlSnippetSource
): string {
  const fence = sqlSourceToFenceLanguage(source)
  return `${buildDebugRequestText(errorMessage, source)}\n\nSQL Query:\n\`\`\`${fence}\n${sql}\n\`\`\``
}

// Accepts either brand: the debug flow only reads the SQL as text (it's stripped
// and interpolated into a prompt), so a logs-branded fragment is fine here.
type DebugSnippet =
  | { snippet: { content?: { unchecked_sql?: UntrustedSqlFragment | UntrustedLogSqlFragment } } }
  | undefined
type DebugResult = { error?: { message?: string } } | undefined

/**
 * Extracts the SQL (disclaimer stripped) and error message used to debug a
 * failing snippet, shared by `buildDebugPrompt` and `onDebug`. Falls back to
 * an empty query / `'Unknown error'` rather than throwing when the snippet or
 * its last result aren't available yet.
 */
export function extractDebugContext(
  snippet: DebugSnippet,
  result: DebugResult
): { sql: string; errorMessage: string } {
  const sql = (snippet?.snippet.content?.unchecked_sql ?? '')
    .replace(sqlAiDisclaimerComment, '')
    .trim()
  const errorMessage = result?.error?.message ?? 'Unknown error'
  return { sql, errorMessage }
}

/**
 * Builds the `aiSnap.newChat(...)` payload for the debug-this-snippet flow.
 */
export function buildDebugChatArgs(
  snippet: DebugSnippet,
  result: DebugResult,
  source: SqlSnippetSource
): {
  name: string
  sqlSnippets: Array<{ label: string; content: string; source: SqlSnippetSource }>
  initialInput: string
} {
  const { sql, errorMessage } = extractDebugContext(snippet, result)
  return {
    name: 'Debug SQL snippet',
    sqlSnippets: [{ label: 'Current Query', content: sql, source }],
    initialInput: buildDebugRequestText(errorMessage, source),
  }
}

/** What `drainDiffRequest` should do with a pending diff request, given the editor's current value. */
export type DiffRequestPlan =
  | { kind: 'replace'; text: string }
  | { kind: 'diff'; diff: ContentDiff; diffType: DiffType }

/**
 * Decides how to apply a pending diff request to the editor: if the editor is
 * empty, just copy the request's SQL straight in; otherwise open a diff
 * between what's there and the requested SQL. Pure decision only — the
 * effect (`drainDiffRequest`) is left to actually touch the editor/diff state.
 */
export function planDiffRequestApplication({
  existingValue,
  request,
}: {
  existingValue: string
  request: { diffType: DiffType; sql: string }
}): DiffRequestPlan {
  if (existingValue.length === 0) {
    return { kind: 'replace', text: request.sql }
  }
  return {
    kind: 'diff',
    diff: { original: existingValue, modified: request.sql },
    diffType: request.diffType,
  }
}

/** What the window keydown handler should do for a key event, given the diff/prompt state. */
export type DiffKeyAction =
  | { type: 'accept' }
  | { type: 'escape'; shouldDiscard: boolean }
  | { type: 'none' }

/**
 * Decides how the SQL editor's window-level keydown handler should react:
 * accept an open diff on Cmd/Ctrl+Enter, or discard-and-dismiss on Escape.
 * No-ops when neither a diff nor the AI prompt is open, or for any other key.
 */
export function resolveDiffKeyAction(
  e: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey'>,
  {
    isDiffOpen,
    isPromptOpen,
    os,
  }: { isDiffOpen: boolean; isPromptOpen: boolean; os: 'macos' | 'windows' | undefined }
): DiffKeyAction {
  if (!isDiffOpen && !isPromptOpen) return { type: 'none' }

  switch (e.key) {
    case 'Enter':
      if ((os === 'macos' ? e.metaKey : e.ctrlKey) && isDiffOpen) return { type: 'accept' }
      return { type: 'none' }
    case 'Escape':
      return { type: 'escape', shouldDiscard: isDiffOpen }
    default:
      return { type: 'none' }
  }
}

type QueryCompletedProperties = SqlEditorQueryCompletedEvent['properties']
type QueryErrorType = NonNullable<QueryCompletedProperties['errorType']>

/**
 * Describes a result's size for telemetry against the SQL editor's row limit, so the event never
 * carries the exact row count. `autoLimit` is the limit the editor added to the query, if any.
 */
export function getResultSize(
  rowCount: number,
  autoLimit?: number
): NonNullable<QueryCompletedProperties['resultSize']> {
  if (rowCount <= 0) return 'zero'
  if (autoLimit !== undefined && rowCount >= autoLimit) return 'aboveRowLimit'
  return 'inRowLimit'
}

// A Record so a new error tag fails typecheck until it gets a category here.
const QUERY_ERROR_TYPES: Record<StudioErrorTag, QueryErrorType> = {
  UserSqlError: 'sql_error',
  StudioSqlError: 'sql_error',
  DbConnectionTimeout: 'connection_timeout',
  SupavisorSessionPool: 'session_pool_limit',
  NetworkUnreachable: 'network_unreachable',
  RequestAborted: 'request_aborted',
  PlatformError: 'platform_error',
  UnclassifiedApiError: 'api_error',
  MalformedResponse: 'malformed_response',
  UnexpectedError: 'unexpected',
}

const SQLSTATE = /^[0-9A-Z]{5}$/

/**
 * Describes a failed SQL editor query for telemetry by its category and Postgres SQLSTATE, never by
 * its message, which can quote the user's SQL and data.
 */
export function getQueryErrorTelemetry(
  error: unknown
): Pick<QueryCompletedProperties, 'errorType' | 'sqlState'> {
  if (!isStudioError(error)) return { errorType: 'unexpected' }

  const errorType = QUERY_ERROR_TYPES[error._tag]
  const { sqlState } = error
  return errorType === 'sql_error' && sqlState !== undefined && SQLSTATE.test(sqlState)
    ? { errorType, sqlState }
    : { errorType }
}

/**
 * Tells how the user ran a Monaco editor action registered with `editor.addAction`.
 * Monaco's context menu passes the model URI to the action's `run` callback, while a
 * keybinding (or the command palette) passes no arguments.
 */
export function getEditorActionTrigger(args: readonly unknown[]): 'context_menu' | 'shortcut' {
  return args[0] === undefined ? 'shortcut' : 'context_menu'
}
