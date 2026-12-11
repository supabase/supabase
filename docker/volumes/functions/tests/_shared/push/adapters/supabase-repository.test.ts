import { assertEquals, assertRejects } from 'jsr:@std/assert'
import { afterEach, describe, it } from 'jsr:@std/testing/bdd'
import { restore } from 'jsr:@std/testing/mock'
import { createAdminClient } from 'npm:@supabase/server@^1/core'
import { createSupabasePushRepository } from '../../../../_shared/push/adapters/supabase-repository.ts'
import { RepositoryError } from '../../../../_shared/push/ports.ts'
import { pgError, stubDb } from '../../../helper.ts'

// The one place where exact PostgREST requests matter. createAdminClient reads these when called,
// so setting them here (after the imports) is fine. Requests are answered by stubDb, never sent.
Deno.env.set('SUPABASE_URL', 'http://localhost:54321')
Deno.env.set('SUPABASE_SECRET_KEY', 'sb_secret_test')
Deno.env.set('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')

const USER_ID = '0e79714b-0e44-43c8-90a7-6a9eb71cb1b2'
const FID = 'dIsVQ2QOHWtRbHnN4fYdQ1'
const STALE_FID = 'eAbCdEfGhIjKlMnOpQrStU'
const repo = () => createSupabasePushRepository(createAdminClient())

describe('SupabasePushRepository', () => {
  afterEach(() => restore())

  it('findStaleReferences returns the rows in firebase.reference for the FIDs (every row is stale)', async () => {
    const stale = { fid: STALE_FID, stale_date: '2026-12-01T00:00:00+00:00' }
    const { calls } = stubDb({ 'GET /reference': () => [stale] })

    // PostgREST returns stale_date as a JSON string, whatever FirebaseReference says, so compare untyped.
    const rows: unknown = await repo().findStaleReferences([STALE_FID, FID])
    assertEquals(rows, [stale])
    assertEquals(calls[0].search, `?select=*&fid=in.(${STALE_FID},${FID})`) // no stale_date filter any more
    assertEquals(calls[0].profile, 'firebase')
  })

  it('getUsers calls firebase.get_users with the ids', async () => {
    const user = { id: USER_ID, email: 'test@example.com', role: 'authenticated' }
    const { calls } = stubDb({ 'POST /rpc/get_users': () => [user] })

    assertEquals(await repo().getUsers([USER_ID]), [user])
    assertEquals(calls[0].body, { p_user_ids: [USER_ID] })
    assertEquals(calls[0].profile, 'firebase')
  })

  it('storeStale inserts one row per FID and leaves FIDs that are already stale untouched', async () => {
    const { calls } = stubDb({ 'POST /reference': () => new Response(null, { status: 201 }) })

    await repo().storeStale([FID, STALE_FID])

    assertEquals(calls[0].profile, 'firebase')
    assertEquals(calls[0].search.includes('on_conflict=fid'), true)
    // ignoreDuplicates: an existing row keeps its original stale_date (ON CONFLICT DO NOTHING).
    assertEquals(calls[0].prefer?.includes('resolution=ignore-duplicates'), true)
    const rows = calls[0].body as { fid: string; stale_date: unknown }[]
    assertEquals(rows.map((r) => r.fid), [FID, STALE_FID])
    assertEquals(rows.every((r) => typeof r.stale_date === 'string'), true)
  })

  for (const [name, key, call] of [
    ['findStaleReferences', 'GET /reference', () => repo().findStaleReferences([FID])],
    ['getUsers', 'POST /rpc/get_users', () => repo().getUsers([USER_ID])],
    ['storeStale', 'POST /reference', () => repo().storeStale([FID])],
  ] as const) {
    it(`${name} throws RepositoryError with the Postgres code`, async () => {
      stubDb({ [key]: () => pgError(500, 'XX000', 'db down') })

      const err = await assertRejects(call, RepositoryError, 'db down')
      assertEquals(err.code, 'XX000')
    })
  }
})
