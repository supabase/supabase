import { beforeAll, expect, test } from 'vitest'

import { dashboardAuthHeaders, gatewayFetch, type GatewayResponse } from '../../helpers/clients.ts'
import { credentialHeaders } from '../../helpers/credentials.ts'
import { answeredBy, createFunction, waitForFunction } from '../../helpers/functions.ts'
import { describeWhen, need, testWhen } from '../../helpers/services.ts'

// Which origins a browser may read answers from, route by route.

const ALLOWED = 'https://app.example.com'
const OTHER = 'https://other.example.com'

const allowOrigin = (response: GatewayResponse) =>
  response.headers.get('access-control-allow-origin')

// The preflight of a cross-origin POST that has a JSON body and a token.
const preflightHeaders = (origin: string) => ({
  Origin: origin,
  'Access-Control-Request-Method': 'POST',
  'Access-Control-Request-Headers': 'authorization, content-type',
})

// A function with a CORS policy of its own: one origin, with credentials. If
// the gateway added its allow-all policy on top, a page on any other origin
// could read answers that were meant for that one origin.
const FUNCTION = `
Deno.serve((req) => {
  const allowed = req.headers.get('Origin') === '${ALLOWED}'
  const headers = new Headers({ 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' })
  if (allowed) headers.set('Access-Control-Allow-Origin', '${ALLOWED}')
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: allowed ? 204 : 403, headers })
  }
  return new Response('ok', { headers })
})
`

describeWhen(need.docker(), need.service('functions'))('Edge Functions own their CORS', () => {
  let path = ''

  beforeAll(async () => {
    const name = await createFunction('cors', FUNCTION)
    path = `/functions/v1/${name}`
    await waitForFunction(name)
  })

  test.each([
    { method: 'OPTIONS', origin: OTHER, status: 403, allowed: null },
    { method: 'OPTIONS', origin: ALLOWED, status: 204, allowed: ALLOWED },
    { method: 'POST', origin: OTHER, status: 200, allowed: null },
    { method: 'POST', origin: ALLOWED, status: 200, allowed: ALLOWED },
  ])('$method from $origin gets the answer of the function', async (row) => {
    const headers =
      row.method === 'OPTIONS'
        ? preflightHeaders(row.origin)
        : { Origin: row.origin, ...(await credentialHeaders('publishable')) }
    const response = await gatewayFetch(path, { method: row.method, headers })
    expect(response.status).toBe(row.status)
    expect(allowOrigin(response)).toBe(row.allowed)
  })

  // Envoy answers a request with an unknown sb_ key itself, on a route where
  // it adds no CORS headers otherwise. A page has to be able to read that
  // error, so it allows every origin.
  testWhen(need.gateway('envoy'))(
    'the refusal of an unknown sb_ key allows any origin',
    async () => {
      const headers = { Origin: OTHER, ...(await credentialHeaders('unknown sb_ key')) }
      const response = await gatewayFetch(path, { method: 'POST', headers })
      expect(`${response.status} from ${answeredBy(response)}`).toBe('401 from the gateway')
      expect(allowOrigin(response)).toBe('*')
    }
  )
})

describeWhen(need.service('rest'))('gateway CORS', () => {
  test('a REST preflight from another origin is approved', async () => {
    const response = await gatewayFetch('/rest/v1/', {
      method: 'OPTIONS',
      headers: { Origin: OTHER, 'Access-Control-Request-Method': 'GET' },
    })
    expect(response.status).toBe(200)
    expect(['*', OTHER]).toContain(allowOrigin(response))
  })
})

// Nothing on another origin has a reason to call Studio: its pages call it
// from its own origin, and an MCP client is not a page in a browser.
describeWhen(need.service('studio'))('Studio routes have no CORS', () => {
  test.each(['/', '/api/platform/pg-meta/default/query', '/mcp', '/api/mcp'])(
    'a preflight to %s is not approved',
    async (path) => {
      const response = await gatewayFetch(path, {
        method: 'OPTIONS',
        headers: preflightHeaders(OTHER),
      })
      expect(allowOrigin(response)).toBeNull()
    }
  )

  // A route of Studio that only reads, so Studio answers a GET from any
  // origin. The 200 shows that the answer is Studio's own, and not an error
  // on the way to it, which has no CORS headers either.
  test('a GET from another origin is answered without Allow-Origin', async () => {
    const response = await gatewayFetch('/api/platform/profile', {
      headers: { Origin: OTHER, ...dashboardAuthHeaders() },
    })
    expect(response.status).toBe(200)
    expect(allowOrigin(response)).toBeNull()
  })
})
