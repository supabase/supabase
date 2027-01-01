import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { getListProfile } from '../../_shared/profile/helper.ts'

type Row = { key: string; value: unknown }
type Call = { gt?: string; order?: string; limit?: number }

/** Fake ctx that serves `rows` sorted by key, at most `maxRows` per response, like PostgREST. */
const fakeCtx = (rows: Row[], maxRows: number, failOnCall?: number) => {
  const calls: Call[] = []
  const sorted = [...rows].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
  const ctx = {
    supabase: {
      schema: () => ({
        from: () => ({
          select: () => {
            const call: Call = {}
            calls.push(call)
            const query = {
              gt: (_column: string, value: string) => {
                call.gt = value
                return query
              },
              order: (column: string) => {
                call.order = column
                return query
              },
              limit: (count: number) => {
                call.limit = count
                if (calls.length === failOnCall) {
                  return Promise.resolve({
                    data: null,
                    error: { code: '57014', message: 'canceling statement due to statement timeout' },
                  })
                }
                const page = sorted
                  .filter((row) => call.gt === undefined || row.key > call.gt)
                  .slice(0, Math.min(count, maxRows))
                return Promise.resolve({ data: page, error: null })
              },
            }
            return query
          },
        }),
      }),
    },
  } as unknown as SupabaseContext
  return { ctx, calls }
}

const rowsOf = (count: number): Row[] =>
  Array.from({ length: count }, (_, i) => ({ key: `key-${String(i).padStart(5, '0')}`, value: i }))

describe('getListProfile', () => {
  it('returns every key in key order when the user has more than one page', async () => {
    const rows = rowsOf(2500)
    const { ctx, calls } = fakeCtx([...rows].reverse(), 1000)

    const res = await getListProfile(ctx)

    assertEquals(res.status, 200)
    assertEquals(await res.json(), rows)
    assertEquals(calls, [
      { order: 'key', limit: 1000 },
      { gt: 'key-00999', order: 'key', limit: 1000 },
      { gt: 'key-01999', order: 'key', limit: 1000 },
      { gt: 'key-02499', order: 'key', limit: 1000 },
    ])
  })

  it('returns every key when max_rows is lower than the page size', async () => {
    const rows = rowsOf(250)
    const { ctx, calls } = fakeCtx(rows, 100)

    const res = await getListProfile(ctx)

    assertEquals(await res.json(), rows)
    assertEquals(calls.length, 4)
  })

  it('returns an empty list for a user with no keys', async () => {
    const { ctx, calls } = fakeCtx([], 1000)

    const res = await getListProfile(ctx)

    assertEquals(res.status, 200)
    assertEquals(await res.json(), [])
    assertEquals(calls.length, 1)
  })

  it('returns the database error, not a partial list, when a later page fails', async () => {
    const { ctx } = fakeCtx(rowsOf(1500), 1000, 2)

    const res = await getListProfile(ctx)

    assertEquals(res.status, 500)
    assertEquals(await res.json(), { error: 'Internal error', code: '57014' })
  })
})
