import { ROLE_IMPERSONATION_NO_RESULTS } from '@supabase/pg-meta'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { getCellValue, getCellValueSql } from './get-cell-value-mutation'
import { formatSql } from '@/lib/formatSql'
import { addAPIMock } from '@/tests/lib/msw'

const base = {
  table: { schema: 'public', name: 'docs' },
  column: 'meta',
  pkMatch: { id: 1 },
}

describe('getCellValueSql', () => {
  it('selects the bare column by default', () => {
    expect(formatSql(getCellValueSql(base))).toBe(
      formatSql('select meta from public.docs where id = 1;')
    )
  })

  it.each(['text', 'text[]'] as const)('casts the column to %s under its own name', (castTo) => {
    expect(formatSql(getCellValueSql({ ...base, castTo }))).toBe(
      formatSql(`select meta::${castTo} as meta from public.docs where id = 1;`)
    )
  })
})

describe('getCellValue', () => {
  const fetchCell = (rows: Record<string, unknown>[]) => {
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json<unknown[]>(rows),
    })
    return getCellValue({
      ...base,
      projectRef: 'default',
      roleImpersonationState: { role: { type: 'custom', role: 'reporting' }, claims: undefined },
    })
  }

  it('returns a null value of an existing row', async () => {
    await expect(fetchCell([{ meta: null }])).resolves.toBeNull()
  })

  it.each([
    ['no rows', []],
    ['only the role impersonation marker', [{ [ROLE_IMPERSONATION_NO_RESULTS]: 1 }]],
  ])('fails when the query returns %s', async (_, rows) => {
    await expect(fetchCell(rows)).rejects.toThrow('Row not found')
  })
})
