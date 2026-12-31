import { beforeAll, expect, test } from 'vitest'

import { parseJson, publishableClient, secretClient } from '../../helpers/clients.ts'
import { psql } from '../../helpers/docker.ts'
import { redact, stackVar } from '../../helpers/env.ts'
import { onCleanup, uniqueSqlName } from '../../helpers/names.ts'
import { waitFor } from '../../helpers/ready.ts'
import { describeWhen, need, testWhen } from '../../helpers/services.ts'
import { send } from '../../helpers/tables.ts'
import {
  createTestUser,
  removeUserOnCleanup,
  testPassword,
  testEmail,
} from '../../helpers/users.ts'

// The services behind the gateway as an app uses them: Auth and PostgREST
// through supabase-js, GraphQL with a plain request.

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

describeWhen(need.service('auth'))('Auth user lifecycle', () => {
  test('a user is created, signs in, is read back and is deleted', async () => {
    const user = await createTestUser('lifecycle')
    const client = publishableClient()

    const signedIn = await client.auth.signInWithPassword(user)
    expect(message(signedIn.error)).toBeNull()

    const read = await client.auth.getUser()
    expect(message(read.error)).toBeNull()
    expect(read.data.user?.id).toBe(user.id)

    const deleted = await secretClient().auth.admin.deleteUser(user.id)
    expect(message(deleted.error)).toBeNull()

    const again = await publishableClient().auth.signInWithPassword(user)
    expect(again.error?.code).toBe('invalid_credentials')
  })

  // A signup returns a session at once only when new users need no
  // confirmation. With the stack's defaults they do.
  const signupOpen =
    stackVar('DISABLE_SIGNUP') !== 'true' &&
    stackVar('ENABLE_EMAIL_SIGNUP') === 'true' &&
    stackVar('ENABLE_EMAIL_AUTOCONFIRM') === 'true'
  testWhen(signupOpen ? null : 'public signup needs email signup and autoconfirm on')(
    'public signup returns a session',
    async () => {
      const { data, error } = await publishableClient().auth.signUp({
        email: testEmail('signup'),
        password: testPassword(),
      })
      if (data.user) removeUserOnCleanup(data.user.id)
      expect(message(error)).toBeNull()
      expect(data.session !== null).toBe(true)
    }
  )

  // Both kinds of sign-up make a user that nobody has verified, so they are
  // closed until the owner of the stack opens them.
  const closedSignups = [
    {
      name: 'a phone sign-up',
      setting: 'ENABLE_PHONE_SIGNUP',
      // A number from the range that is reserved for fiction.
      signUp: () =>
        publishableClient().auth.signUp({ phone: '+12025550123', password: testPassword() }),
      refusal: { status: 400, code: 'phone_provider_disabled' },
    },
    {
      name: 'an anonymous sign-up',
      setting: 'ENABLE_ANONYMOUS_USERS',
      signUp: () => publishableClient().auth.signInAnonymously(),
      refusal: { status: 422, code: 'anonymous_provider_disabled' },
    },
  ]
  for (const { name, setting, signUp, refusal } of closedSignups) {
    // With all sign-ups turned off, Auth refuses these for that reason first.
    const closed = stackVar(setting) === 'false' && stackVar('DISABLE_SIGNUP') !== 'true'
    testWhen(closed ? null : `needs ${setting}=false, and sign-ups not disabled altogether`)(
      `${name} is refused`,
      async () => {
        const { data, error } = await signUp()
        if (data.user) removeUserOnCleanup(data.user.id)
        expect({ status: error?.status, code: error?.code }).toEqual(refusal)
      }
    )
  }
})

describeWhen(need.docker(), need.service('rest'))('PostgREST query', () => {
  const table = uniqueSqlName('items')

  beforeAll(async () => {
    onCleanup(`table public.${table}`, () =>
      psql(`drop table if exists public.${table}; notify pgrst, 'reload schema';`)
    )
    await psql(
      `create table public.${table} (id int primary key, label text not null);
       alter table public.${table} enable row level security;
       grant select on public.${table} to anon;
       grant select, insert on public.${table} to service_role;
       create policy read_one on public.${table} for select to anon using (id = 1);
       notify pgrst, 'reload schema';`
    )
    await waitFor('PostgREST to load the new table', async () => {
      const { error } = await secretClient().from(table).select('id')
      return error ? undefined : true
    })
  })

  test('the secret key writes and reads all rows, the publishable key what RLS allows', async () => {
    const written = await secretClient()
      .from(table)
      .insert([
        { id: 1, label: 'public' },
        { id: 2, label: 'private' },
      ])
    expect(message(written.error)).toBeNull()

    const all = await secretClient().from(table).select('label').order('id')
    expect(all.data).toEqual([{ label: 'public' }, { label: 'private' }])

    const visible = await publishableClient().from(table).select('label')
    expect(visible.data).toEqual([{ label: 'public' }])
  })
})

describeWhen(need.service('rest'))('GraphQL', () => {
  // pg_graphql is off by default and a user can turn it on. Both are healthy.
  test('answers with a GraphQL result, or says that the extension is off', async () => {
    const response = await send({
      method: 'POST',
      path: '/graphql/v1',
      as: 'publishable',
      body: '{"query":"{ __typename }"}',
    })
    expect(response.status).toBe(200)
    const result = parseJson<{ data?: { __typename?: string }; errors?: unknown[] }>(response)
    if (result.errors !== undefined) {
      expect(result.errors).toEqual([{ message: 'pg_graphql extension is not enabled.' }])
    } else {
      expect(result.data?.__typename).toBe('Query')
    }
  })
})
