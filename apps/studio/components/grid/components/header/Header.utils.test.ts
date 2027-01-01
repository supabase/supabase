import { MAX_ARRAY_SIZE } from '@supabase/pg-meta/src/query/table-row-query'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { hydrateTruncatedRows } from './Header.utils'
import type { SupaTable } from '@/components/grid/types'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { formatSql } from '@/lib/formatSql'
import { addAPIMock } from '@/tests/lib/msw'

const table: SupaTable = {
  id: 1,
  type: ENTITY_TYPE.TABLE,
  schema: 'public',
  name: 'docs',
  estimateRowCount: 1,
  primaryKey: ['id'],
  columns: [
    { name: 'id', dataType: 'bigint', format: 'int8', position: 0 },
    { name: 'scores', dataType: 'ARRAY', format: '_int8', position: 1 },
    { name: 'events', dataType: 'ARRAY', format: '_jsonb', position: 2 },
  ],
}

const cut = (values: unknown[], marker: unknown) => [...values.slice(0, MAX_ARRAY_SIZE), marker]

const mockCellQueries = (values: Record<string, unknown>) => {
  const queries: string[] = []
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: async ({ request }) => {
      const { query } = (await request.json()) as { query: string }
      queries.push(query)
      const column = Object.keys(values).find((name) => query.includes(`select ${name}`))
      return HttpResponse.json<unknown[]>(column ? [{ [column]: values[column] }] : [])
    },
  })
  return queries
}

describe('hydrateTruncatedRows', () => {
  const scores = Array.from({ length: 1200 }, (_, i) => `90071992547409${i}`)
  const events = Array.from({ length: 1200 }, (_, i) => ({ step: i }))
  const rows = [
    { id: 1, scores: cut(scores, '...'), events: cut(events, { truncated: true }) },
    { id: 2, scores: ['1'], events: [] },
  ]

  it('replaces truncated arrays with their full values', async () => {
    const queries = mockCellQueries({ scores, events })

    const result = await hydrateTruncatedRows({
      rows,
      table,
      projectRef: 'default',
      connectionString: null,
    })

    expect(result).toEqual({
      status: 'ok',
      rows: [{ id: 1, scores, events }, rows[1]],
    })
    // Same types as the grid query, which reads arrays as text[] except for json ones
    expect(queries.map((query) => formatSql(query)).sort()).toEqual(
      [
        'select events from public.docs where id = 1;',
        'select scores::text[] as scores from public.docs where id = 1;',
      ].map((query) => formatSql(query))
    )
  })

  it('reports truncated arrays that cannot be fetched without a primary key', async () => {
    const result = await hydrateTruncatedRows({
      rows,
      table: { ...table, primaryKey: undefined },
      projectRef: 'default',
      connectionString: null,
    })

    expect(result).toEqual({ status: 'no_primary_key' })
  })
})
