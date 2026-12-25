/**
 * Lightweight SQL parser for telemetry event detection.
 *
 * [Sean] Replace this with a proper SQL parser like `@supabase/pg-parser` once a
 * browser-compatible version is available.
 */
import { TABLE_EVENT_ACTIONS, TableEventAction } from 'common/telemetry-constants'

export interface TableEventDetails {
  type: TableEventAction
  schema?: string
  tableName?: string
}

type Detector = {
  type: TableEventAction
  patterns: RegExp[]
}

// As in the Postgres lexer, any non-ASCII character counts as a letter in
// identifiers and dollar-quote tags.
const IDENTIFIER_CHAR = /[A-Za-z0-9_$\u0080-￿]/
const DOLLAR_QUOTE_TAG = /\$(?:[A-Za-z_\u0080-￿][A-Za-z0-9_\u0080-￿]*)?\$/y

const lineEnd = (sql: string, start: number) => {
  for (let i = start; i < sql.length; i++) {
    if (sql[i] === '\n' || sql[i] === '\r') return i
  }
  return sql.length
}

// 'a'<newline>'b' is one string in Postgres, and an E'' string keeps its
// backslash escapes in the continuation. Returns the continuation's opening
// quote, or -1.
const continuationQuote = (sql: string, start: number) => {
  let i = start
  let hasNewline = false
  while (i < sql.length) {
    const char = sql[i]
    if (char === '\n' || char === '\r') {
      hasNewline = true
      i++
    } else if (char === ' ' || char === '\t' || char === '\f' || char === '\v') {
      i++
    } else if (hasNewline && sql.startsWith('--', i)) {
      i = lineEnd(sql, i)
    } else {
      break
    }
  }
  return hasNewline && sql[i] === "'" ? i : -1
}

const skipQuoted = (sql: string, start: number, quote: string, backslashEscapes: boolean) => {
  let i = start + 1
  while (i < sql.length) {
    if (backslashEscapes && sql[i] === '\\') {
      i += 2
    } else if (sql[i] === quote) {
      if (sql[i + 1] === quote) {
        i += 2
        continue
      }
      const next = quote === "'" ? continuationQuote(sql, i + 1) : -1
      if (next === -1) return i + 1
      i = next + 1
    } else {
      i++
    }
  }
  return i
}

const skipBlockComment = (sql: string, start: number) => {
  let nesting = 0
  let i = start
  while (i < sql.length) {
    if (sql.startsWith('/*', i)) {
      nesting++
      i += 2
    } else if (sql.startsWith('*/', i)) {
      nesting--
      i += 2
      if (nesting === 0) return i
    } else {
      i++
    }
  }
  return i
}

// Splits SQL at top-level semicolons in one left-to-right pass that follows the
// Postgres lexer, so comments, strings and dollar-quoted bodies are each read
// as what they are. Comments become a space, and string literals and
// dollar-quoted bodies (function bodies, DO blocks) become '', so their text
// can never read as a clause, a table or a statement end: a `select ... into
// var` in a function body is not table creation. Double-quoted identifiers are
// kept for the detectors. Anything left unterminated runs to the end of the
// text, which keeps the pass linear; Postgres rejects such SQL anyway.
const toMaskedStatements = (sql: string): string[] => {
  const statements: string[] = []
  let current = ''
  let i = 0

  const endStatement = () => {
    if (current.trim()) statements.push(current.trim())
    current = ''
  }

  while (i < sql.length) {
    const char = sql[i]
    const previous = sql[i - 1] ?? ''

    if (sql.startsWith('--', i)) {
      current += ' '
      i = lineEnd(sql, i)
    } else if (sql.startsWith('/*', i)) {
      current += ' '
      i = skipBlockComment(sql, i)
    } else if (char === "'") {
      const isEscapeString = /[eE]/.test(previous) && !IDENTIFIER_CHAR.test(sql[i - 2] ?? '')
      current += "''"
      i = skipQuoted(sql, i, "'", isEscapeString)
    } else if (char === '"') {
      const end = skipQuoted(sql, i, '"', false)
      current += sql.slice(i, end)
      i = end
    } else if (char === ';') {
      endStatement()
      i++
    } else {
      DOLLAR_QUOTE_TAG.lastIndex = i
      const tag =
        char === '$' && !IDENTIFIER_CHAR.test(previous)
          ? DOLLAR_QUOTE_TAG.exec(sql)?.[0]
          : undefined
      if (tag) {
        const close = sql.indexOf(tag, i + tag.length)
        current += "''"
        i = close === -1 ? sql.length : close + tag.length
      } else {
        current += char
        i++
      }
    }
  }
  endStatement()

  return statements
}

export class SQLEventParser {
  private static DETECTORS: Detector[] = [
    {
      type: TABLE_EVENT_ACTIONS.TableCreated,
      patterns: [
        /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))/i,
        /CREATE\s+TEMP(?:ORARY)?\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))/i,
        /CREATE\s+UNLOGGED\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))/i,
        /SELECT\s+.*?\s+INTO\s+(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))/is,
        /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))\s+AS\s+SELECT/i,
      ],
    },
    {
      type: TABLE_EVENT_ACTIONS.TableDataAdded,
      patterns: [
        /INSERT\s+INTO\s+(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))/i,
        /COPY\s+(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+))\s+FROM/i,
      ],
    },
    {
      type: TABLE_EVENT_ACTIONS.TableRLSEnabled,
      patterns: [
        /ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+)).*?ENABLE\s+ROW\s+LEVEL\s+SECURITY/is,
        /ALTER\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:ONLY\s+)?(?<schema>(?:"[^"]+"|[\w]+)\.)?(?<table>(?:"(?:[^"]|"")+"|`(?:[^`]|``)+`|[\w]+)).*?ENABLE\s+RLS/is,
      ],
    },
  ]

  private cleanIdentifier(identifier?: string) {
    return identifier?.replace(/["`']/g, '').replace(/\.$/, '')
  }

  private match(sql: string): TableEventDetails | null {
    for (const { type, patterns } of SQLEventParser.DETECTORS) {
      for (const pattern of patterns) {
        const match = sql.match(pattern)
        if (match?.groups) {
          return {
            type,
            schema: this.cleanIdentifier(match.groups.schema),
            tableName: this.cleanIdentifier(match.groups.table ?? match.groups.object),
          }
        }
      }
    }
    return null
  }

  private deduplicate(events: TableEventDetails[]): TableEventDetails[] {
    const seen = new Set<string>()
    return events.filter((e) => {
      const key = `${e.type}:${e.schema || ''}:${e.tableName || ''}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }

  getTableEvents(sql: string): TableEventDetails[] {
    const statements = toMaskedStatements(sql)
    const results: TableEventDetails[] = []

    for (const stmt of statements) {
      const event = this.match(stmt)
      if (event) results.push(event)
    }

    return this.deduplicate(results)
  }
}

export const sqlEventParser = new SQLEventParser()
