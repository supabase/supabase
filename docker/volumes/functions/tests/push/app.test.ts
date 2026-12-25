import { assertEquals } from 'jsr:@std/assert'
import { afterEach, beforeEach, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCallArgs, assertSpyCalls, restore, spy, stub } from 'jsr:@std/testing/mock'
import { exportJWK, generateKeyPair, SignJWT } from 'npm:jose@^6'
import { createApp } from '../../push/app.ts'
import { PushConfigError } from '../../_shared/push/config.ts'
import type { PushDeps } from '../../_shared/push/ports.ts'
import { RepositoryError } from '../../_shared/push/ports.ts'

// Route tests: HTTP, auth and status codes. Dependencies are fakes passed to createApp, so no
// Firebase/OneSignal env and no dynamic import. Auth is real (@supabase/server reads the env
// below per request).

// Auth mode "user" verifies the bearer JWT against SUPABASE_JWKS. Generate a signing key, publish its
// public half as the JWKS, and sign our own user tokens: the real auth path runs.
const KID = 'test-key'
const { privateKey: jwtSigningKey, publicKey: jwtPublicKey } = await generateKeyPair('ES256')
Deno.env.set(
  'SUPABASE_JWKS',
  JSON.stringify({ keys: [{ ...(await exportJWK(jwtPublicKey)), kid: KID, alg: 'ES256', use: 'sig' }] })
)
Deno.env.set('SUPABASE_URL', 'http://localhost:54321')
Deno.env.set('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
Deno.env.set('SUPABASE_SECRET_KEY', 'sb_secret_test') // auth mode "secret" compares the apikey header to this

const USER_ID = '0e79714b-0e44-43c8-90a7-6a9eb71cb1b2'
const FID = 'dIsVQ2QOHWtRbHnN4fYdQ1' // real format: the stale table is only queried for FID-shaped ids

/** Signs a user access token the way Supabase Auth would (header alg + kid, string sub). */
const signUserToken = (sub = USER_ID) =>
  new SignJWT({ role: 'authenticated', email: 'test@example.com' })
    .setProtectedHeader({ alg: 'ES256', kid: KID })
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(jwtSigningKey)

const userRequest = async (method: string, path: string) =>
  new Request(`http://localhost${path}`, { method, headers: { Authorization: `Bearer ${await signUserToken()}` } })

const sendRequest = (body: unknown, apikey = 'sb_secret_test') =>
  new Request('http://localhost/push/send', {
    method: 'POST',
    headers: { apikey, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })

/** Fake deps. The repository returns one Supabase user; Firebase and OneSignal succeed. */
const fakeDeps = (overrides: { createNotification?: () => Promise<unknown>; updateUserTags?: () => Promise<void>; refs?: () => Promise<never[]> } = {}) => {
  const deps = {
    repo: {
      findStaleReferences: overrides.refs ?? (async () => []),
      getUsers: async () => [{ id: USER_ID, email: 'test@example.com', role: 'authenticated' }],
      storeStale: async () => {},
    },
    firebase: { sendToFids: async () => ({ successCount: 0, failureCount: 0, responses: [] }) },
    oneSignal: {
      // deno-lint-ignore no-explicit-any
      createNotification: spy((..._: any[]) => (overrides.createNotification ?? (async () => ({ id: 'notif-1' })))()),
      // deno-lint-ignore no-explicit-any
      updateUserTags: spy((..._: any[]) => (overrides.updateUserTags ?? (async () => {}))()),
    },
    oneSignalAppId: 'test-app-id',
  }
  return deps as typeof deps & PushDeps
}

const appWith = (deps: PushDeps) => createApp(() => deps).fetch

describe('push routes', () => {
  beforeEach(() => {
    stub(console, 'error') // auth failures and onError log; keep output quiet
    stub(console, 'warn')
    stub(console, 'debug')
  })
  afterEach(() => restore())

  it('returns 404 for an unknown route', async () => {
    const res = await appWith(fakeDeps())(new Request('http://localhost/push/does-not-exist'))

    assertEquals(res.status, 404)
    assertEquals(await res.json(), { error: 'No route for GET /push/does-not-exist' })
  })

  it('answers a CORS preflight', async () => {
    const res = await appWith(fakeDeps())(
      new Request('http://localhost/push/send', {
        method: 'OPTIONS',
        headers: { Origin: 'http://example.com', 'Access-Control-Request-Method': 'POST' },
      })
    )
    await res.body?.cancel()

    assertEquals(res.status, 204)
    assertEquals(res.headers.get('access-control-allow-origin'), '*')
  })

  describe('GET /push/config', () => {
    it('rejects a request without an auth header', async () => {
      const res = await appWith(fakeDeps())(new Request('http://localhost/push/config'))
      await res.body?.cancel()

      assertEquals(res.status, 401)
    })

    it('returns the OneSignal app id for a signed-in user', async () => {
      const res = await appWith(fakeDeps())(await userRequest('GET', '/push/config'))

      assertEquals(res.status, 200)
      assertEquals(await res.json(), { onesignalAppId: 'test-app-id' })
    })
  })

  describe('/push/topics/:topic', () => {
    for (const [method, value] of [['PUT', 'true'], ['DELETE', '']] as const) {
      it(`${method} sets the topic tag to "${value}" for the signed-in user`, async () => {
        const deps = fakeDeps()

        const res = await appWith(deps)(await userRequest(method, '/push/topics/news'))

        assertEquals(res.status, 200)
        assertEquals(await res.json(), { tagTopicSubscription: {} })
        assertSpyCallArgs(deps.oneSignal.updateUserTags, 0, [USER_ID, { news: value }])
      })

      it(`${method} returns 500 when OneSignal fails`, async () => {
        const deps = fakeDeps({ updateUserTags: () => Promise.reject(new Error('boom')) })

        const res = await appWith(deps)(await userRequest(method, '/push/topics/news'))

        assertEquals(res.status, 500)
        assertEquals(await res.json(), { error: `Unexpected error appending tag; userId: ${USER_ID}, tag: news` })
      })
    }

    it('rejects a request without a user token', async () => {
      const res = await appWith(fakeDeps())(new Request('http://localhost/push/topics/news', { method: 'PUT' }))
      await res.body?.cancel()

      assertEquals(res.status, 401)
    })
  })

  describe('POST /push/send', () => {
    it('returns the per-identifier results', async () => {
      const deps = fakeDeps()

      const res = await appWith(deps)(sendRequest({ unique_identifier: [USER_ID], contents: { en: 'hi' } }))

      assertEquals(res.status, 200)
      const [record] = await res.json()
      assertEquals([record.unique_identifier, record.isSuccess], [USER_ID, true])
      assertSpyCalls(deps.oneSignal.createNotification, 1)
    })

    it('rejects a request without the secret key', async () => {
      const res = await appWith(fakeDeps())(sendRequest({ unique_identifier: [USER_ID] }, 'sb_secret_wrong'))
      await res.body?.cancel()

      assertEquals(res.status, 401)
    })

    it('returns 400 with the validation errors', async () => {
      const res = await appWith(fakeDeps())(sendRequest({ contents: { en: 'hi' } }))

      assertEquals(res.status, 400)
      assertEquals(await res.json(), { error: 'Invalid request', props: { unique_identifier: 'is required' } })
    })

    it('returns 500 with the database error when the lookup fails', async () => {
      const deps = fakeDeps({ refs: () => Promise.reject(new RepositoryError('db down', 'XX000')) })

      const res = await appWith(deps)(sendRequest({ unique_identifier: [FID, USER_ID] }))

      assertEquals(res.status, 500)
      assertEquals(await res.json(), { error: 'db down', code: 'XX000' })
    })

    it('returns a generic 500 via onError when a dependency throws unexpectedly', async () => {
      const deps = fakeDeps({ createNotification: () => Promise.reject(new TypeError('network down')) })

      const res = await appWith(deps)(sendRequest({ unique_identifier: [USER_ID] }))

      assertEquals(res.status, 500)
      assertEquals(await res.json(), { error: 'Internal error' }) // internal message is not leaked
    })
  })

  describe('when the push settings are missing from Vault', () => {
    const unconfigured = () =>
      createApp(() => Promise.reject(new PushConfigError('Push is not configured: OneSignal_Api_Key missing from Vault'))).fetch

    it('answers 503 with the reason for /send', async () => {
      const res = await unconfigured()(sendRequest({ unique_identifier: [USER_ID] }))

      assertEquals(res.status, 503)
      assertEquals(await res.json(), { error: 'Push is not configured: OneSignal_Api_Key missing from Vault' })
    })

    it('answers 503 for /config, after auth', async () => {
      const unauthenticated = await unconfigured()(new Request('http://localhost/push/config'))
      await unauthenticated.body?.cancel()
      assertEquals(unauthenticated.status, 401) // auth runs before the settings are read

      const res = await unconfigured()(await userRequest('GET', '/push/config'))
      await res.body?.cancel()
      assertEquals(res.status, 503)
    })
  })
})
