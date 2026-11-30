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
const repo = () => createSupabasePushRepository(createAdminClient())

describe('SupabasePushRepository', () => {
  afterEach(() => restore())

  it('findActiveReferences selects non-stale references for the FIDs from the firebase schema', async () => {
    const ref = { fid: 'fid-1', email: 'a@example.com', user_id: USER_ID }
    const { calls } = stubDb({ 'GET /reference': () => [ref] })

    assertEquals(await repo().findActiveReferences(['fid-1', 'fid-2']), [ref])
    assertEquals(calls[0].search, '?select=*&fid=in.(fid-1,fid-2)&stale_date=is.null')
    assertEquals(calls[0].profile, 'firebase')
  })

  it('getUsers calls firebase.get_users with the ids', async () => {
    const user = { id: USER_ID, email: 'test@example.com', role: 'authenticated' }
    const { calls } = stubDb({ 'POST /rpc/get_users': () => [user] })

    assertEquals(await repo().getUsers([USER_ID]), [user])
    assertEquals(calls[0].body, { p_user_ids: [USER_ID] })
    assertEquals(calls[0].profile, 'firebase')
  })

  it('markStale sets stale_date on the FIDs', async () => {
    const { calls } = stubDb({ 'PATCH /reference': () => new Response(null, { status: 204 }) })

    await repo().markStale(['fid-1'])

    assertEquals(calls[0].search, '?fid=in.(fid-1)')
    assertEquals(calls[0].profile, 'firebase')
    assertEquals(typeof (calls[0].body as { stale_date: unknown }).stale_date, 'string')
  })

  for (const [name, key, call] of [
    ['findActiveReferences', 'GET /reference', () => repo().findActiveReferences(['fid-1'])],
    ['getUsers', 'POST /rpc/get_users', () => repo().getUsers([USER_ID])],
    ['markStale', 'PATCH /reference', () => repo().markStale(['fid-1'])],
  ] as const) {
    it(`${name} throws RepositoryError with the Postgres code`, async () => {
      stubDb({ [key]: () => pgError(500, 'XX000', 'db down') })

      const err = await assertRejects(call, RepositoryError, 'db down')
      assertEquals(err.code, 'XX000')
    })
  }
})
