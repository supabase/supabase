import { describe, expect, test } from 'vitest'

import { buildFunctionPrivilegesSql } from '../../../src/sql/studio/database/privileges'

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

describe('privileges DO block', () => {
  test('function privileges survive a $$ function name', () => {
    const sql = buildFunctionPrivilegesSql(['public.weird$$fn'], 'grant')
    const blocks = parseDoBlocks(String(sql))
    expect(blocks.length).toBeGreaterThan(0)
    for (const block of blocks) {
      expect(block.closed).toBe(true)
    }
    expect(blocks.some((block) => block.body.includes('weird$$fn'))).toBe(true)
  })
})
