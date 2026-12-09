import { describe, expect, test } from 'vitest'

import {
  getCreateFDWSql,
  getCreateForeignDataWrapperSql,
  getDeleteFDWSql,
  getUpdateFDWSql,
} from '../../../src/sql/studio/database/fdw'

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
// parsing. A value must appear intact inside at least one closed block body;
// it need not appear in every block, since each block only carries the values
// that flow into it.
function expectAllDoBlocksClosed(sql: string) {
  const blocks = parseDoBlocks(sql)
  expect(blocks.length).toBeGreaterThan(0)
  for (const block of blocks) {
    expect(block.closed).toBe(true)
  }
}

function expectValueIntactInABlock(sql: string, value: string) {
  const blocks = parseDoBlocks(sql)
  expect(blocks.length).toBeGreaterThan(0)
  expect(blocks.every((block) => block.closed)).toBe(true)
  expect(blocks.some((block) => block.body.includes(value))).toBe(true)
}

function expectDoBlocksIntact(sql: string, values: string[]) {
  expectAllDoBlocksClosed(sql)
  for (const value of values) {
    expectValueIntactInABlock(sql, value)
  }
}

const wrapperMeta = {
  name: 'wasm_fdw',
  handlerName: 'wasm_fdw_handler',
  validatorName: 'wasm_fdw_validator',
  server: { options: [{ name: 'api_secret', encrypted: true }] },
}

describe('dollar-quote safety with $$ in FDW values', () => {
  test('create wrapper survives a $$ wrapper name', () => {
    const sql = getCreateForeignDataWrapperSql({
      ...wrapperMeta,
      name: 'weird$$fdw',
      handlerName: 'weird$$handler',
      validatorName: 'weird$$validator',
    })
    expectDoBlocksIntact(String(sql), ['weird$$fdw', 'weird$$handler', 'weird$$validator'])
  })

  test('create server survives a $$ secret value', () => {
    const sql = getCreateFDWSql({
      mode: 'skip',
      tables: [],
      sourceSchema: '',
      targetSchema: '',
      wrapperMeta,
      formState: { server_name: 'my_server', api_secret: 'se$$cret' },
    })
    expectDoBlocksIntact(String(sql), ['se$$cret'])
  })

  test('create server survives a $$ server name', () => {
    const sql = getCreateFDWSql({
      mode: 'skip',
      tables: [],
      sourceSchema: '',
      targetSchema: '',
      wrapperMeta,
      formState: { server_name: 'weird$$server', api_secret: 'shh' },
    })
    expectDoBlocksIntact(String(sql), ['weird$$server'])
  })

  test('update server survives a $$ new secret value', () => {
    const sql = getUpdateFDWSql({
      wrapper: {
        id: 42,
        name: 'wasm_fdw',
        server_name: 'my_server',
        server_options: ['api_secret=123e4567-e89b-12d3-a456-426614174000'],
        tables: [],
      },
      wrapperMeta,
      formState: { server_name: 'my_server', api_secret: 'ne$$w' },
      tables: [],
    })
    expectDoBlocksIntact(String(sql), ['ne$$w'])
  })

  test('update server survives a $$ new server name', () => {
    const sql = getUpdateFDWSql({
      wrapper: {
        id: 42,
        name: 'wasm_fdw',
        server_name: 'my_server',
        server_options: ['api_secret=123e4567-e89b-12d3-a456-426614174000'],
        tables: [],
      },
      wrapperMeta,
      formState: { server_name: 'weird$$server', api_secret: 'shh' },
      tables: [],
    })
    expectDoBlocksIntact(String(sql), ['weird$$server'])
  })

  test('delete wrapper survives a $$ wrapper name', () => {
    const sql = getDeleteFDWSql({
      wrapper: {
        id: 42,
        name: 'weird$$fdw',
        server_name: 'my_server',
        server_options: [],
      },
      wrapperMeta: { ...wrapperMeta, name: 'weird$$fdw' },
    })
    expectDoBlocksIntact(String(sql), ['weird$$fdw'])
  })

  test('create server is unchanged for normal values', () => {
    const sql = getCreateFDWSql({
      mode: 'skip',
      tables: [],
      sourceSchema: '',
      targetSchema: '',
      wrapperMeta,
      formState: { server_name: 'my_server', api_secret: 'shh' },
    })
    expect(String(sql)).toContain('do $pg_meta$')
    expectDoBlocksIntact(String(sql), ['shh'])
  })
})
