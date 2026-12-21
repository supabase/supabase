import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import {
  DEFAULT_PAGE_LIMIT,
  DEFAULT_PAGE_OFFSET,
  getLeaderboardPage,
} from '../../_shared/leaderboards/helper.ts'

/** Fake ctx that records the parameters of each RPC call. */
const fakeCtx = () => {
  const calls: { name: string; params: unknown }[] = []
  const ctx = {
    supabaseAdmin: {
      schema: () => ({
        rpc: (name: string, params: unknown) => {
          calls.push({ name, params })
          return Promise.resolve({ data: [], error: null })
        },
      }),
    },
    userClaims: { id: 'user-1' },
  } as unknown as SupabaseContext
  return { ctx, calls }
}

describe('getLeaderboardPage', () => {
  const cases: [string, unknown, { p_limit: number; p_offset: number }][] = [
    ['an empty body', {}, { p_limit: DEFAULT_PAGE_LIMIT, p_offset: DEFAULT_PAGE_OFFSET }],
    ['only limit', { limit: 5 }, { p_limit: 5, p_offset: DEFAULT_PAGE_OFFSET }],
    ['only offset', { offset: 20 }, { p_limit: DEFAULT_PAGE_LIMIT, p_offset: 20 }],
    ['limit and offset', { limit: 0, offset: 0 }, { p_limit: 0, p_offset: 0 }],
  ]

  for (const [name, body, expected] of cases) {
    it(`sends both page parameters for ${name}`, async () => {
      const { ctx, calls } = fakeCtx()

      const res = await getLeaderboardPage(ctx, '1', body)

      assertEquals(res.status, 200)
      assertEquals(calls, [
        { name: 'get_leaderboard', params: { p_leaderboard_config_id: 1, ...expected } },
      ])
    })
  }

  it('returns 400 with the field errors and makes no RPC call', async () => {
    const { ctx, calls } = fakeCtx()

    const res = await getLeaderboardPage(ctx, '1', { limit: -1, offset: 2.5 })

    assertEquals(res.status, 400)
    assertEquals(await res.json(), {
      error: 'Invalid request',
      props: {
        limit: 'must be a whole number from 0 to 2147483647',
        offset: 'must be a whole number from 0 to 2147483647',
      },
    })
    assertEquals(calls, [])
  })
})
