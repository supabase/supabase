import { describe, expect, it } from 'vitest'

import {
  escapeForDoubleQuotedShellArg,
  getPgDumpTablePattern,
  quoteShellWord,
} from './ExportDialog.utils'

describe('ExportDialog.utils: escapeForDoubleQuotedShellArg', () => {
  it('leaves SQL without shell special characters as is', () => {
    expect(escapeForDoubleQuotedShellArg('select * from public.users')).toBe(
      'select * from public.users'
    )
  })

  it('escapes the double quotes of quoted identifiers', () => {
    expect(
      escapeForDoubleQuotedShellArg('select * from public."User" order by "User".id asc')
    ).toBe('select * from public.\\"User\\" order by \\"User\\".id asc')
  })

  it('escapes backslashes, dollar signs and backticks', () => {
    expect(escapeForDoubleQuotedShellArg("where a = '\\x' and b = '$HOME' and c = '`'")).toBe(
      "where a = '\\\\x' and b = '\\$HOME' and c = '\\`'"
    )
  })
})

describe('ExportDialog.utils: getPgDumpTablePattern', () => {
  it('leaves lowercase names unquoted', () => {
    expect(getPgDumpTablePattern('public', 'users')).toBe('public.users')
  })

  // pg_dump folds unquoted patterns to lowercase, so `public.User` would match no table
  it('quotes names that need quoting in SQL', () => {
    expect(getPgDumpTablePattern('public', 'User')).toBe('public.\\"User\\"')
    expect(getPgDumpTablePattern('My Schema', 'order')).toBe('\\"My Schema\\".\\"order\\"')
  })
})

describe('ExportDialog.utils: quoteShellWord', () => {
  it('leaves plain file names unquoted', () => {
    expect(quoteShellWord('User_rows.csv')).toBe('User_rows.csv')
  })

  it('quotes file names with spaces or shell special characters', () => {
    expect(quoteShellWord('My Table_rows.csv')).toBe('"My Table_rows.csv"')
    expect(quoteShellWord('a"b$_rows.sql')).toBe('"a\\"b\\$_rows.sql"')
  })
})
