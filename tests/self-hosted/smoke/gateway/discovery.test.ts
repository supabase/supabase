import { expect, test } from 'vitest'

import { parseJson } from '../../helpers/clients.ts'
import { requireStackVar } from '../../helpers/env.ts'
import { jwtHeader } from '../../helpers/jwt.ts'
import { sessionToken } from '../../helpers/users.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import { check, REFUSED, send } from '../../helpers/tables.ts'

// What a client fetches before it has a key: the public keys, the OIDC and
// OAuth discovery documents, and the endpoints of Auth's OAuth server.

const get = (path: string, method = 'GET') => send({ path, method, as: 'none' })

// The OAuth server is off unless the owner of the stack turns it on. Auth then
// answers its routes with the JSON error `feature_disabled`. Either that or
// the real answer shows that the request got to Auth.
const METADATA_FROM_AUTH = /"issuer"|"error_code":"feature_disabled"/
// Every JSON error of Auth has an `error_code`. A refusal by the gateway has none.
const ERROR_FROM_AUTH = /"error_code"/

// Where an OIDC client goes after it has read the discovery document.
const OIDC_ENDPOINTS = [
  'authorization_endpoint',
  'token_endpoint',
  'jwks_uri',
  'userinfo_endpoint',
] as const
type OidcDiscovery = Partial<Record<'issuer' | (typeof OIDC_ENDPOINTS)[number], string>>

describeWhen(need.service('auth'))('discovery without a key', () => {
  test('JWKS has the public EC key and no symmetric key', async () => {
    const response = await get('/auth/v1/.well-known/jwks.json')
    expect(response.status).toBe(200)
    const { keys } = parseJson<{ keys: { kty: string; kid?: string }[] }>(response)
    // Keep key material out of assertion failures.
    expect(keys.some((key) => key.kty === 'oct' || 'd' in key || 'k' in key)).toBe(false)
    const { kid } = jwtHeader(await sessionToken())
    expect(Boolean(kid)).toBe(true)
    expect(keys.some((key) => key.kty === 'EC' && key.kid === kid)).toBe(true)
  })

  // Without an issuer, Auth still answers with 200, but with an empty `issuer`
  // and with endpoints that are paths and not URLs.
  test('OIDC discovery has the external URL as the issuer and in every endpoint', async () => {
    const externalUrl = requireStackVar('API_EXTERNAL_URL')
    const response = await get('/auth/v1/.well-known/openid-configuration')
    expect(response.status).toBe(200)

    const discovery = parseJson<OidcDiscovery>(response)
    expect.soft(discovery.issuer).toBe(externalUrl)
    for (const name of OIDC_ENDPOINTS) {
      expect
        .soft(discovery[name]?.startsWith(`${externalUrl}/`), `${name} is under the external URL`)
        .toBe(true)
    }
  })

  test.each([
    // Where RFC 8414 puts the metadata of an issuer that has a path.
    '/.well-known/oauth-authorization-server/auth/v1',
    '/auth/v1/.well-known/oauth-authorization-server',
  ])('OAuth server metadata at %s reaches Auth', async (path) => {
    expect(METADATA_FROM_AUTH.test((await get(path)).body)).toBe(true)
  })

  // Without the issuer's path the document would be Studio's to serve.
  test('OAuth server metadata at the bare root path is not routed to Auth', async () => {
    const response = await get('/.well-known/oauth-authorization-server')
    expect(response.status).toBe(401)
    expect(METADATA_FROM_AUTH.test(response.body)).toBe(false)
  })
})

describeWhen(need.service('auth'))('OAuth server endpoints', () => {
  // An OAuth client is someone else's app. It has its own client credentials
  // and no API key of this stack.
  test.each([
    ['GET', '/auth/v1/oauth/authorize'],
    ['POST', '/auth/v1/oauth/token'],
    ['GET', '/auth/v1/oauth/userinfo'],
    ['POST', '/auth/v1/oauth/clients/register'],
  ])('%s %s reaches Auth without a key', async (method, path) => {
    expect(ERROR_FROM_AUTH.test((await get(path, method)).body)).toBe(true)
  })

  // The consent screen belongs to the stack owner's app, which has a key.
  test('the consent endpoints need a key', () =>
    check({
      name: 'consent',
      service: 'auth',
      path: '/auth/v1/oauth/authorizations/test',
      as: 'none',
      ...REFUSED,
    }))
})
