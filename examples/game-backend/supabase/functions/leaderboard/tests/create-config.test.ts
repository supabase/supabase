import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import { stub } from 'jsr:@std/testing/mock'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { createLeaderboardConfig } from '../../_shared/leaderboards/helper.ts'

/** Fake ctx that records each insert and returns the inserted row. */
const fakeCtx = () => {
  const inserts: Record<string, unknown>[] = []
  const builder = {
    from: () => builder,
    insert: (fields: Record<string, unknown>) => {
      inserts.push(fields)
      return builder
    },
    select: () => builder,
    single: () =>
      Promise.resolve({
        data: { id: 1, ...inserts.at(-1), leaderboard_processing_type: { name: 'Max' } },
        error: null,
      }),
  }
  const ctx = {
    supabaseAdmin: { schema: () => builder },
    userClaims: { id: 'user-1' },
  } as unknown as SupabaseContext
  return { ctx, inserts }
}

const EMOJI = '\u{1F600}' // one code point, two UTF-16 code units

describe('createLeaderboardConfig key and name length', () => {
  it('accepts a 512-emoji key and name, as varchar(512) does', async () => {
    const info = stub(console, 'info')
    const { ctx, inserts } = fakeCtx()

    const res = await createLeaderboardConfig(ctx, {
      key: EMOJI.repeat(512),
      name: EMOJI.repeat(512),
      leaderboard_processing_type_id: 1,
    })
    info.restore()

    assertEquals(res.status, 201)
    assertEquals(inserts.length, 1)
  })

  it('rejects a 513-character key and name without calling the database', async () => {
    const { ctx, inserts } = fakeCtx()

    const res = await createLeaderboardConfig(ctx, {
      key: EMOJI.repeat(513),
      name: 'a'.repeat(513),
      leaderboard_processing_type_id: 1,
    })

    assertEquals(res.status, 400)
    assertEquals((await res.json()).props, {
      key: 'must be at most 512 characters',
      name: 'must be at most 512 characters',
    })
    assertEquals(inserts.length, 0)
  })
})
