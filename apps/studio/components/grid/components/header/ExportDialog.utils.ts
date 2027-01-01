import { ident } from '@supabase/pg-meta'

/**
 * Escapes a value for use inside a double-quoted shell argument, so that quoted SQL identifiers
 * (e.g. `public."User"`) keep their quotes instead of ending the argument early
 */
export const escapeForDoubleQuotedShellArg = (value: string) => value.replace(/["$`\\]/g, '\\$&')

/**
 * `pg_dump --table` folds unquoted names to lowercase, so names that need quoting in SQL need
 * quoting in the pattern too
 */
export const getPgDumpTablePattern = (schema: string, name: string) =>
  escapeForDoubleQuotedShellArg(`${ident(schema)}.${ident(name)}`)

/**
 * Quotes a shell word, such as the output file name, only when it has characters other than
 * letters, digits, `_`, `.` and `-`, so that common names stay unquoted
 */
export const quoteShellWord = (value: string) =>
  /^[\w.-]+$/.test(value) ? value : `"${escapeForDoubleQuotedShellArg(value)}"`
