import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import { stub } from 'jsr:@std/testing/mock'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { submitScore } from '../../_shared/leaderboards/helper.ts'

const USER_ID = 'user-1'

type DbError = { message: string; code?: string }

/**
 * Fake ctx whose leaderboard RPCs answer from `configs`; records each committed submit_score call.
 * `failSubmit` and `failLookup` make submit_score or get_leaderboard_user fail for a config id.
 */
const fakeCtx = (
  configs: { id: number; key: string }[],
  {
    failSubmit = {},
    failLookup = {},
  }: { failSubmit?: Record<number, DbError>; failLookup?: Record<number, DbError> } = {}
) => {
  const submitted: unknown[] = []
  const rpc = (name: string, params: Record<string, unknown>) => {
    const id = params.p_leaderboard_config_id as number
    let data: unknown = null
    let error: DbError | null = null
    if (name === 'get_leaderboard_configs') data = configs
    if (name === 'submit_score') {
      error = failSubmit[id] ?? null
      if (!error) submitted.push(params)
    }
    if (name === 'get_leaderboard_user') {
      error = failLookup[id] ?? null
      data = error ? null : [{ leaderboard_config_id: id }]
    }
    const result = Promise.resolve({ data, error })
    return Object.assign(result, { returns: () => result })
  }
  const ctx = {
    supabaseAdmin: { schema: () => ({ rpc }) },
    userClaims: { id: USER_ID },
  } as unknown as SupabaseContext
  return { ctx, submitted }
}

describe('submitScore', () => {
  it('submits a score for every configured key, including "__proto__"', async () => {
    const { ctx, submitted } = fakeCtx([
      { id: 1, key: 'global' },
      { id: 2, key: '__proto__' },
    ])

    const res = await submitScore(ctx, JSON.parse('{ "global": 120, "__proto__": 5 }'))

    assertEquals(res.status, 200)
    assertEquals(submitted, [
      { p_user_id: USER_ID, p_leaderboard_config_id: 1, p_score: 120 },
      { p_user_id: USER_ID, p_leaderboard_config_id: 2, p_score: 5 },
    ])
    assertEquals(
      await res.text(),
      '{"global":[{"leaderboard_config_id":1}],"__proto__":[{"leaderboard_config_id":2}]}'
    )
  })

  it('rejects keys without an active config and submits nothing', async () => {
    const { ctx, submitted } = fakeCtx([{ id: 1, key: 'global' }])

    const res = await submitScore(ctx, { global: 120, unknown: 5 })

    assertEquals(res.status, 400)
    assertEquals(await res.json(), { error: 'Unable to match leaderboard config', keys: ['unknown'] })
    assertEquals(submitted, [])
  })

  it('reports committed and failed keys when some keys fail, with 207', async () => {
    const restore = silenceConsole()
    const { ctx, submitted } = fakeCtx(
      [
        { id: 1, key: 'global' },
        { id: 2, key: 'global-sum' },
        { id: 3, key: 'global-min' },
      ],
      { failSubmit: { 2: { message: 'too many connections', code: '53300' } } }
    )

    const res = await submitScore(ctx, { global: 120, 'global-sum': 10, 'global-min': 3 })
    restore()

    assertEquals(res.status, 207)
    assertEquals(await res.json(), {
      error: 'Some scores were not submitted',
      submitted: {
        global: [{ leaderboard_config_id: 1 }],
        'global-min': [{ leaderboard_config_id: 3 }],
      },
      failed: { 'global-sum': { error: 'Internal error', code: '53300' } },
      indeterminate: {},
    })
    // keys after the failed one are still submitted
    assertEquals(
      submitted.map((s) => (s as { p_leaderboard_config_id: number }).p_leaderboard_config_id),
      [1, 3]
    )
  })

  it("uses the failure's status, and its message for 4xx, when no key committed", async () => {
    const { ctx } = fakeCtx([{ id: 2, key: 'global-sum' }], {
      failSubmit: { 2: { message: 'numeric field overflow', code: '22003' } },
    })

    const res = await submitScore(ctx, { 'global-sum': 10 })

    assertEquals(res.status, 422)
    assertEquals(await res.json(), {
      error: 'Some scores were not submitted',
      submitted: {},
      failed: { 'global-sum': { error: 'numeric field overflow', code: '22003' } },
      indeterminate: {},
    })
  })

  it('lists transport failures and lost connections as indeterminate, not failed', async () => {
    const restore = silenceConsole()
    const { ctx } = fakeCtx(
      [
        { id: 1, key: 'global' },
        { id: 2, key: 'global-sum' },
        { id: 3, key: 'global-min' },
        { id: 4, key: 'weekly' },
      ],
      {
        failSubmit: {
          // postgrest-js: fetch timed out or the connection dropped
          2: { message: 'TypeError: fetch failed', code: '' },
          // a gateway error page with no JSON body
          3: { message: '<html>504 Gateway Time-out</html>' },
          // the database connection was lost, possibly after the commit
          4: { message: 'connection reset', code: '08006' },
        },
      }
    )

    const res = await submitScore(ctx, { global: 120, 'global-sum': 10, 'global-min': 3, weekly: 7 })
    restore()

    assertEquals(res.status, 207)
    assertEquals(await res.json(), {
      error: 'Some scores were not submitted',
      submitted: { global: [{ leaderboard_config_id: 1 }] },
      failed: {},
      indeterminate: {
        'global-sum': { error: 'Internal error', code: '' },
        'global-min': { error: 'Internal error' },
        weekly: { error: 'Internal error', code: '08006' },
      },
    })
  })

  it('lists a key as submitted with null when only the position lookup failed', async () => {
    const restore = silenceConsole()
    const { ctx, submitted } = fakeCtx([{ id: 1, key: 'global' }], {
      failLookup: { 1: { message: 'statement timeout', code: '57014' } },
    })

    const res = await submitScore(ctx, { global: 120 })
    restore()

    assertEquals(res.status, 200)
    assertEquals(await res.json(), { global: null })
    assertEquals(submitted.length, 1)
  })
})

/** Silences the code under test's console output; call the returned function to restore. */
function silenceConsole(): () => void {
  const stubs = (['log', 'debug', 'info', 'warn', 'error'] as const).map((level) =>
    stub(console, level)
  )
  return () => stubs.forEach((s) => s.restore())
}
