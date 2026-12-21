import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { setProfile } from '../../_shared/profile/helper.ts'

/** Fake ctx that records each upsert_profile call. */
const fakeCtx = () => {
  const calls: unknown[] = []
  const ctx = {
    supabase: {
      schema: () => ({
        rpc: (_name: string, params: unknown) => {
          calls.push(params)
          return Promise.resolve({ data: [], error: null })
        },
      }),
    },
    userClaims: { id: 'user-1' },
  } as unknown as SupabaseContext
  return { ctx, calls }
}

const BODY = { value: { volume: 0.8 } }
const EMOJI = '\u{1F600}' // one code point, two UTF-16 code units

describe('setProfile key length', () => {
  const accepted: [string, string][] = [
    ['512 ASCII characters', 'a'.repeat(512)],
    ['512 emoji (1,024 UTF-16 code units)', EMOJI.repeat(512)],
  ]
  for (const [name, key] of accepted) {
    it(`accepts ${name}`, async () => {
      const { ctx, calls } = fakeCtx()

      const res = await setProfile(ctx, key, BODY)

      assertEquals(res.status, 200)
      assertEquals(calls.length, 1)
    })
  }

  const rejected: [string, string][] = [
    ['513 ASCII characters', 'a'.repeat(513)],
    ['513 emoji', EMOJI.repeat(513)],
  ]
  for (const [name, key] of rejected) {
    it(`rejects ${name} without calling the database`, async () => {
      const { ctx, calls } = fakeCtx()

      const res = await setProfile(ctx, key, BODY)

      assertEquals(res.status, 400)
      assertEquals(await res.json(), { error: 'Invalid request', props: { key: 'length' } })
      assertEquals(calls.length, 0)
    })
  }
})
