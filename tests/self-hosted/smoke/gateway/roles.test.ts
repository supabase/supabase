import { beforeAll, describe, expect, test } from 'vitest'

import { parseJson } from '../../helpers/clients.ts'
import type { Credential } from '../../helpers/credentials.ts'
import { psql } from '../../helpers/docker.ts'
import { stackVar } from '../../helpers/env.ts'
import { jwtAlgorithm } from '../../helpers/jwt.ts'
import { onCleanup, uniqueSqlName } from '../../helpers/names.ts'
import { waitFor } from '../../helpers/ready.ts'
import { describeWhen, need, testWhen } from '../../helpers/services.ts'
import { send } from '../../helpers/tables.ts'
import { sessionToken } from '../../helpers/users.ts'

// Who a request is in the end: the key Auth signs a session with, and the
// database role PostgREST gives a request, credential by credential.

describe('signing keys', () => {
  testWhen(need.service('auth'))('Auth signs a session with the asymmetric key', async () => {
    expect(jwtAlgorithm(await sessionToken())).toBe('ES256')
  })

  // `JWT_KEYS` holds the key pair. Its content never goes into a message.
  const value = stackVar('JWT_KEYS')
  const configured = testWhen(value === undefined ? 'JWT_KEYS is not set' : null)
  const jwtKeys = (): unknown => {
    try {
      return JSON.parse(value ?? '')
    } catch {
      throw new Error('JWT_KEYS in .env is not JSON')
    }
  }

  configured('JWT_KEYS is a JSON array, the form Auth reads, not a JWKS object', () => {
    expect(Array.isArray(jwtKeys())).toBe(true)
  })

  configured('JWT_KEYS has a key for signing', () => {
    const list = jwtKeys() as { key_ops?: string[] }[]
    expect(list.some((key) => key.key_ops?.includes('sign'))).toBe(true)
  })
})

interface RoleRow {
  as: Credential
  role: string
}

// The status of an answer doesn't tell which role the request had. A throwaway
// SQL function does: it returns the role that PostgREST switched to.
describeWhen(
  need.docker(),
  need.service('rest'),
  need.service('auth')
)('effective role in PostgREST', () => {
  const fn = uniqueSqlName('role')
  const roleAs = async (as: Credential) => {
    const response = await send({
      method: 'POST',
      path: `/rest/v1/rpc/${fn}`,
      as,
      headers: { 'Content-Profile': 'public' },
      body: '{}',
    })
    return response.status === 200 ? String(parseJson(response)) : `status ${response.status}`
  }
  const testRoles = (rows: RoleRow[]) =>
    test.each(rows)('$as runs as $role', async ({ as, role }) => {
      expect(await roleAs(as)).toBe(role)
    })

  beforeAll(async () => {
    onCleanup(`function public.${fn}`, () =>
      psql(`drop function if exists public.${fn}(); notify pgrst, 'reload schema';`)
    )
    await psql(
      `create function public.${fn}() returns text language sql
           as 'select current_user::text';
         notify pgrst, 'reload schema';`
    )
    // PostgREST answers 404 until it has reloaded its schema cache.
    await waitFor('PostgREST to load the new function', async () =>
      (await roleAs('secret')).startsWith('status') ? undefined : true
    )
  })

  describe('sb_ keys', () => {
    testRoles([
      // An `sb_` key is no token. The gateway puts the token of its role in its place.
      { as: 'publishable', role: 'anon' },
      { as: 'secret', role: 'service_role' },
      { as: 'publishable + bearer', role: 'anon' },
      { as: 'secret + bearer', role: 'service_role' },
      // An app with a signed-in user: the user's token has to reach PostgREST
      // as it is, whichever key the app sends with it.
      { as: 'publishable + user', role: 'authenticated' },
      { as: 'secret + user', role: 'authenticated' },
    ])
  })

  describe('legacy keys and HS256 tokens', () => {
    testRoles([
      { as: 'legacy anon', role: 'anon' },
      { as: 'legacy service_role', role: 'service_role' },
      { as: 'legacy anon + user', role: 'authenticated' },
      { as: 'legacy anon + user, lower-case scheme', role: 'authenticated' },
      // A token signed with the legacy secret decides the role, next to any key.
      { as: 'publishable + HS256 authenticated', role: 'authenticated' },
      { as: 'publishable + HS256 service_role', role: 'service_role' },
    ])
  })
})
