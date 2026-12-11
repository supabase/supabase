import { describe, expect, test } from 'vitest'

import { getDoBlockDelimiter } from '../src/helpers'
import columnPrivilegesMeta from '../src/pg-meta-column-privileges'
import publicationsMeta from '../src/pg-meta-publications'
import rolesMeta from '../src/pg-meta-roles'
import tablePrivilegesMeta from '../src/pg-meta-table-privileges'

// Mimics how Postgres parses a dollar-quoted DO block: the body runs from the
// opening tag up to the *next* occurrence of the exact same tag. If the tag
// appears inside the body (e.g. `$$` inside an interpolated value), the
// block is truncated and the statement is broken.
function parseDoBlocks(sql: string): { tag: string; body: string; closed: boolean }[] {
  const blocks: { tag: string; body: string; closed: boolean }[] = []
  const opener = /\bdo\b(?:\s+language\s+[a-zA-Z_]+)?\s*(\$[A-Za-z_0-9]*\$)/gi
  let match: RegExpExecArray | null
  while ((match = opener.exec(sql)) !== null) {
    const tag = match[1]
    const bodyStart = match.index + match[0].length
    const closeIndex = sql.indexOf(tag, bodyStart)
    blocks.push({
      tag,
      body: closeIndex === -1 ? sql.slice(bodyStart) : sql.slice(bodyStart, closeIndex),
      closed: closeIndex !== -1,
    })
    opener.lastIndex = closeIndex === -1 ? sql.length : closeIndex + tag.length
  }
  return blocks
}

// Every DO block in the generated SQL must survive Postgres's dollar-quote
// parsing with the interpolated values intact.
function expectDoBlocksIntact(sql: string, values: string[]) {
  const blocks = parseDoBlocks(sql)
  expect(blocks.length).toBeGreaterThan(0)
  for (const block of blocks) {
    expect(block.closed).toBe(true)
    for (const value of values) {
      expect(block.body).toContain(value)
    }
  }
}

describe('getDoBlockDelimiter', () => {
  test('returns the default delimiter when values are clean', () => {
    expect(getDoBlockDelimiter(['public', 'users'])).toBe('$pg_meta$')
  })

  test('escalates the delimiter when a value contains the default', () => {
    expect(getDoBlockDelimiter(['$pg_meta$'])).toBe('$pg_meta_1$')
    expect(getDoBlockDelimiter(['$pg_meta$', '$pg_meta_1$'])).toBe('$pg_meta_2$')
  })

  test('escalates past $$-style collisions', () => {
    expect(getDoBlockDelimiter(['weird$$name'])).toBe('$pg_meta$')
  })
})

describe('dollar-quote safety with $$ in values', () => {
  test('roles.update survives a $$ password', () => {
    const { sql } = rolesMeta.update({ name: 'app_user' }, { password: 'p$$ss' })
    expectDoBlocksIntact(String(sql), ['p$$ss'])
  })

  test('roles.update survives a $$ new name', () => {
    const { sql } = rolesMeta.update({ name: 'app_user' }, { name: 'weird$$role' })
    expectDoBlocksIntact(String(sql), ['weird$$role'])
  })

  test('roles.remove survives a $$ role name', () => {
    const { sql } = rolesMeta.remove({ name: 'weird$$role' })
    expectDoBlocksIntact(String(sql), ['weird$$role'])
  })

  test('publications.update survives a $$ publication name', () => {
    const { sql } = publicationsMeta.update(1, { name: 'weird$$pub' })
    expectDoBlocksIntact(String(sql), ['weird$$pub'])
  })

  test('publications.update survives a $$ table name', () => {
    const { sql } = publicationsMeta.update(1, { tables: ['public.weird$$tbl'] })
    expectDoBlocksIntact(String(sql), ['weird$$tbl'])
  })

  test('table-privileges grant survives a $$ grantee', () => {
    const { sql } = tablePrivilegesMeta.grant([
      { relationId: 123, grantee: 'weird$$role', privilegeType: 'SELECT' },
    ])
    expectDoBlocksIntact(String(sql), ['weird$$role'])
  })

  test('table-privileges revoke survives a $$ grantee', () => {
    const { sql } = tablePrivilegesMeta.revoke([
      { relationId: 123, grantee: 'weird$$role', privilegeType: 'SELECT' },
    ])
    expectDoBlocksIntact(String(sql), ['weird$$role'])
  })

  test('column-privileges grant survives a $$ grantee', () => {
    const { sql } = columnPrivilegesMeta.grant([
      { columnId: '123.1', grantee: 'weird$$role', privilegeType: 'SELECT' },
    ])
    expectDoBlocksIntact(String(sql), ['weird$$role'])
  })

  test('column-privileges revoke survives a $$ grantee', () => {
    const { sql } = columnPrivilegesMeta.revoke([
      { columnId: '123.1', grantee: 'weird$$role', privilegeType: 'SELECT' },
    ])
    expectDoBlocksIntact(String(sql), ['weird$$role'])
  })

  test('roles.update is unchanged for normal values', () => {
    const { sql } = rolesMeta.update({ name: 'app_user' }, { password: 'secret' })
    expect(String(sql)).toContain('do $pg_meta$')
    expectDoBlocksIntact(String(sql), ['secret'])
  })
})
