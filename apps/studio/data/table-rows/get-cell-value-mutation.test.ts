import { describe, expect, it } from 'vitest'

import { getCellValueSql } from './get-cell-value-mutation'

const base = {
  table: { schema: 'public', name: 'docs' },
  column: 'meta',
  pkMatch: { id: 1 },
}

describe('getCellValueSql', () => {
  it('selects the bare column by default', () => {
    const sql = getCellValueSql(base)
    expect(sql).toContain('select meta from public.docs')
    expect(sql).not.toContain('::text')
  })

  it.each(['text', 'text[]'] as const)('casts the column to %s under its own name', (castTo) => {
    expect(getCellValueSql({ ...base, castTo })).toContain(
      `select meta::${castTo} as meta from public.docs`
    )
  })
})
