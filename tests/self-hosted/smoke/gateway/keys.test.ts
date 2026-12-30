import { describe, expect, test } from 'vitest'

import { parseJson, upgradeStatus } from '../../helpers/clients.ts'
import { credentialHeaders, type Credential } from '../../helpers/credentials.ts'
import { testHello } from '../../helpers/hello.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import {
  NOT_FOR_THIS_KEY,
  REFUSED,
  routeRows,
  send,
  testRows,
  type Row,
} from '../../helpers/tables.ts'
import { removeUserOnCleanup, TEST_PASSWORD, testEmail } from '../../helpers/users.ts'

// Which key gets through to which service, and as whom: the `sb_` keys, a
// signed-in user next to them, and requests without a usable key. The legacy
// keys have the same routes in legacy-keys.test.ts.

// What the routes where the gateway asks for a key do without one.
const KEY_REQUIRED = { none: REFUSED, 'unknown sb_ key': REFUSED, 'not a key': REFUSED }

// Storage checks credentials itself. It answers 400 and puts its own status in the body.
const STORAGE_NO_CREDENTIALS = { expect: 400, bodyMatches: /"statusCode":"400".*authorization/ }
const STORAGE_BAD_CREDENTIALS = { expect: 400, bodyMatches: /"statusCode":"403"/ }
// The S3 protocol is signed with AWS Signature Version 4. An API key is no credential there.
const S3_DENIED = { expect: 403, bodyMatches: /<Code>AccessDenied<\/Code>/ }

const ROWS: Row[] = [
  // PostgREST's root serves the OpenAPI description, to admin keys only.
  ...routeRows(
    { route: 'REST root', service: 'rest', path: '/rest/v1/' },
    {
      publishable: NOT_FOR_THIS_KEY,
      secret: 200,
      // supabase-js sends its key in both headers.
      'publishable + bearer': NOT_FOR_THIS_KEY,
      'secret + bearer': 200,
      // The key decides, also next to the token of a signed-in user.
      'publishable + user': NOT_FOR_THIS_KEY,
      'secret + user': 200,
      // A key is read from `apikey`, not from `Authorization`.
      'publishable as bearer only': REFUSED,
      ...KEY_REQUIRED,
    }
  ),
  ...routeRows(
    { route: 'Auth settings', service: 'auth', path: '/auth/v1/settings' },
    { publishable: 200, secret: 200, ...KEY_REQUIRED }
  ),
  // Server-side code sends the secret key in `apikey` alone. The gateway has
  // to give Auth a service_role token in its place.
  ...routeRows(
    { route: 'Auth admin API', service: 'auth', path: '/auth/v1/admin/users?per_page=1' },
    {
      secret: 200,
      'secret + bearer': 200,
      // The publishable key stands for anon, which is no admin. Auth says so.
      publishable: { expect: 403, bodyMatches: /"error_code":"not_admin"/ },
      ...KEY_REQUIRED,
    }
  ),
  // Auth answers for the user whose token came with the key, so the gateway
  // kept that token and didn't put the key's own in its place.
  ...routeRows(
    { route: 'Auth user', service: 'auth', path: '/auth/v1/user' },
    { 'publishable + user': { expect: 200, bodyMatches: /"email":"sh-test-[^"]*-session-/ } }
  ),
  ...routeRows(
    { route: 'Storage buckets', service: 'storage', path: '/storage/v1/bucket' },
    {
      publishable: 200,
      secret: 200,
      'publishable + user': 200,
      none: STORAGE_NO_CREDENTIALS,
      'unknown sb_ key': STORAGE_BAD_CREDENTIALS,
      'not a key': STORAGE_BAD_CREDENTIALS,
    }
  ),
  ...routeRows(
    { route: 'Storage S3', service: 'storage', path: '/storage/v1/s3/' },
    { none: S3_DENIED, publishable: S3_DENIED, secret: S3_DENIED }
  ),
  ...routeRows(
    {
      route: 'GraphQL',
      service: 'rest',
      path: '/graphql/v1',
      method: 'POST',
      body: '{"query":"{ __typename }"}',
    },
    { publishable: 200, secret: 200, ...KEY_REQUIRED }
  ),
  ...routeRows(
    { route: 'Realtime ping', service: 'realtime', path: '/realtime/v1/api/ping' },
    { publishable: 200, secret: 200, ...KEY_REQUIRED }
  ),
]

describe('sb_ keys', () => {
  testRows(ROWS)
})

describeWhen(need.service('auth'))('sb_ keys, Auth admin API', () => {
  test('the secret key alone creates and deletes a user', async () => {
    const created = await send({
      method: 'POST',
      path: '/auth/v1/admin/users',
      as: 'secret',
      body: JSON.stringify({
        email: testEmail('admin-api'),
        password: TEST_PASSWORD,
        email_confirm: true,
      }),
    })
    const { id } = parseJson<{ id?: string }>(created)
    if (typeof id === 'string') removeUserOnCleanup(id)
    expect(created.status).toBe(200)

    const deleted = await send({
      method: 'DELETE',
      path: `/auth/v1/admin/users/${id}`,
      as: 'secret',
    })
    expect(deleted.status).toBe(200)
  })
})

describe('sb_ keys, Edge Functions', () => {
  testHello([
    { as: 'publishable', outcome: 'answers' },
    { as: 'secret', outcome: 'answers' },
    // The user's token stays in `Authorization`, the key is translated next to it.
    { as: 'publishable + user', outcome: 'answers' },
    { as: 'none', outcome: 'has no token for the router' },
    // The gateway doesn't judge a value that is no `sb_` key on this route.
    { as: 'not a key', outcome: 'has no token for the router' },
    // The gateway translates the key for the router. The function reads `apikey` only.
    { as: 'publishable as bearer only', outcome: 'refused by the function' },
    {
      as: 'unknown sb_ key',
      outcome: {
        envoy: 'refused by the gateway',
        kong: 'has no token for the router',
        why: 'on this route Kong passes every key on, Envoy only the ones it knows',
      },
    },
    {
      as: 'secret + publishable bearer',
      outcome: {
        envoy: 'refused by the gateway',
        kong: 'answers',
        why: 'Envoy refuses two different sb_ keys in one request, Kong uses the one in `apikey`',
      },
    },
  ])
})

// supabase-js opens the socket with its key in the query string.
describeWhen(need.service('realtime'))('sb_ keys, Realtime WebSocket upgrade', () => {
  test.each<{ as: Credential; status: number }>([
    { as: 'publishable', status: 101 },
    { as: 'secret', status: 101 },
    { as: 'none', status: 401 },
    { as: 'unknown sb_ key', status: 401 },
  ])('$as in the query string -> $status', async ({ as, status }) => {
    const { apikey } = await credentialHeaders(as)
    const key = apikey === undefined ? '' : `apikey=${encodeURIComponent(apikey)}&`
    expect(await upgradeStatus(`/realtime/v1/websocket?${key}vsn=1.0.0`)).toBe(status)
  })
})
