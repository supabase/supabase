import { describe, expect, test } from 'vitest'

import { upgradeStatus } from '../../helpers/clients.ts'
import { keys } from '../../helpers/env.ts'
import { testHello } from '../../helpers/hello.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import {
  BLOCKED,
  NOT_FOR_THIS_KEY,
  notForwardedByProxy,
  routeRows,
  testRows,
  type Row,
} from '../../helpers/tables.ts'

// Backward compatibility: the legacy JWT keys on the routes that
// keys.test.ts has for the `sb_` keys, and HS256 tokens. The roles that
// requests with these keys run as are in roles.test.ts.
//
// A legacy key is a token, and clients send it in `apikey` and in
// `Authorization`. With `apikey` alone, the role a request runs as depends on
// the gateway. The `apikey only` rows are routes where the gateway decides by
// the key and the role makes no difference to the answer.

// PostgREST's own refusal of a token.
const TOKEN_REFUSED = { expect: 401, bodyMatches: /"code":"PGRST30\d"/ }

const ROWS: Row[] = [
  // PostgREST's root serves the OpenAPI description, to admin keys only.
  ...routeRows(
    { route: 'REST root', service: 'rest', path: '/rest/v1/' },
    {
      'legacy anon': NOT_FOR_THIS_KEY,
      'legacy service_role': 200,
      'legacy anon, apikey only': NOT_FOR_THIS_KEY,
      'legacy service_role, apikey only': 200,
      // The key decides, also next to the token of a signed-in user.
      'legacy anon + user': NOT_FOR_THIS_KEY,
      'legacy service_role + user': 200,
      // HS256 tokens, as Auth issued them before it had asymmetric keys.
      'legacy anon + HS256 anon': NOT_FOR_THIS_KEY,
      'legacy service_role + HS256 anon': 200,
      // PostgREST verifies a token also when the gateway accepted the key.
      'secret + HS256 expired': TOKEN_REFUSED,
      'secret + HS256 wrong secret': TOKEN_REFUSED,
    }
  ),
  ...routeRows(
    { route: 'Auth settings', service: 'auth', path: '/auth/v1/settings' },
    { 'legacy anon': 200, 'legacy anon, apikey only': 200 }
  ),
  ...routeRows(
    { route: 'Auth admin API', service: 'auth', path: '/auth/v1/admin/users?per_page=1' },
    {
      'legacy service_role': 200,
      'legacy anon': { expect: 403, bodyMatches: /"error_code":"not_admin"/ },
    }
  ),
  ...routeRows(
    { route: 'Auth user', service: 'auth', path: '/auth/v1/user' },
    { 'legacy anon + user': { expect: 200, bodyMatches: /"email":"sh-test-[^"]*-session-/ } }
  ),
  ...routeRows(
    { route: 'Storage buckets', service: 'storage', path: '/storage/v1/bucket' },
    { 'legacy anon': 200, 'legacy anon + user': 200 }
  ),
  ...routeRows(
    {
      route: 'GraphQL',
      service: 'rest',
      path: '/graphql/v1',
      method: 'POST',
      body: '{"query":"{ __typename }"}',
    },
    { 'legacy anon': 200, 'legacy anon, apikey only': 200 }
  ),
  ...routeRows(
    { route: 'Realtime ping', service: 'realtime', path: '/realtime/v1/api/ping' },
    { 'legacy anon': 200, 'legacy anon, apikey only': 200 }
  ),
  // Realtime's management API is closed to every key, by the gateway.
  ...routeRows(
    { route: 'Realtime tenants API', service: 'realtime', path: '/realtime/v1/api/tenants' },
    { 'legacy anon': BLOCKED, 'legacy service_role': BLOCKED }
  ),
  ...routeRows(
    { route: 'Realtime OpenAPI', service: 'realtime', path: '/realtime/v1/api/openapi' },
    { 'legacy anon': BLOCKED }
  ),
  // pg-meta is for admin keys only.
  ...routeRows(
    { route: 'pg-meta', service: 'meta', path: '/pg/schemas' },
    notForwardedByProxy({
      'legacy service_role': 200,
      'legacy service_role, apikey only': 200,
      'legacy anon': NOT_FOR_THIS_KEY,
      'legacy anon, apikey only': NOT_FOR_THIS_KEY,
    })
  ),
]

describe('legacy keys', () => {
  testRows(ROWS)
})

describe('legacy keys, Edge Functions', () => {
  // `hello` takes `sb_` keys only.
  testHello([
    // The router can verify the token in `Authorization`.
    { as: 'legacy anon', outcome: 'refused by the function' },
    // The gateway doesn't turn `apikey` into a token on this route.
    { as: 'legacy anon, apikey only', outcome: 'has no token for the router' },
  ])
})

describeWhen(need.service('realtime'))('legacy keys, Realtime WebSocket upgrade', () => {
  test('the legacy anon key in the query string -> 101', async () => {
    const key = encodeURIComponent(keys.legacy.anon)
    expect(await upgradeStatus(`/realtime/v1/websocket?apikey=${key}&vsn=1.0.0`)).toBe(101)
  })
})
