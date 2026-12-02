import { assertEquals } from 'jsr:@std/assert'
import { afterEach, beforeAll, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCalls, restore, stub } from 'jsr:@std/testing/mock'
import { generateKeyPairSync } from 'node:crypto'
import Onesignal from 'npm:@onesignal/node-onesignal'
import { Messaging } from 'npm:firebase-admin/messaging'
import { stubDb } from '../helper.ts'

// End-to-end wiring check for push/index.ts: the real adapters, built from the Vault settings, against
// stubbed HTTP edges (PostgREST via fetch, FCM via the Messaging prototype, OneSignal via the SDK prototype).
// Behavior is covered by the logic/service/adapter/route tests; this only proves they are connected.

// firebase-admin parses the private key in cert(), so generate a throwaway one rather than commit one.
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})

/** What public.get_push_secrets() returns once the OneSignal integration is saved in Studio. */
const VAULT_SETTINGS = {
  onesignal_app_id: 'test-app-id',
  onesignal_api_key: 'test-api-key',
  firebase_service_account: JSON.stringify({
    type: 'service_account',
    project_id: 'test-project',
    private_key_id: 'key-1',
    private_key: privateKey,
    client_email: 'test@test-project.iam.gserviceaccount.com',
  }),
}

// The push settings come from Vault; only the Supabase connection is env.
Deno.env.set('SUPABASE_URL', 'http://localhost:54321')
Deno.env.set('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
Deno.env.set('SUPABASE_SECRET_KEY', 'sb_secret_test')

const USER_ID = '0e79714b-0e44-43c8-90a7-6a9eb71cb1b2'
const FID = 'dIsVQ2QOHWtRbHnN4fYdQ1'

describe('push (wired)', () => {
  let fetchApp: (req: Request) => Response | Promise<Response>

  beforeAll(async () => {
    fetchApp = (await import('../../push/index.ts')).default.fetch
  })

  afterEach(() => restore())

  const sendRequest = () =>
    new Request('http://localhost/push/send', {
      method: 'POST',
      headers: { apikey: 'sb_secret_test', 'content-type': 'application/json' },
      body: JSON.stringify({ unique_identifier: [FID, USER_ID], contents: { en: 'hi' } }),
    })

  // Runs first: failed loads aren't cached, so the next test still reads Vault.
  it('answers 503 when the OneSignal settings are missing from Vault', async () => {
    stubDb({ 'POST /rpc/get_push_secrets': () => ({ onesignal_app_id: null, onesignal_api_key: null }) })
    stub(console, 'error')

    const res = await fetchApp(sendRequest())

    assertEquals(res.status, 503)
    assertEquals((await res.json()).error.includes('OneSignal_App_Id, OneSignal_Api_Key'), true)
  })

  it('POST /push/send flows through the real adapters', async () => {
    const { calls } = stubDb({
      'POST /rpc/get_push_secrets': () => VAULT_SETTINGS,
      'GET /reference': () => [], // nothing stale, so the FID is sent
      'POST /rpc/get_users': () => [{ id: USER_ID, email: 'test@example.com', role: 'authenticated' }],
    })
    const fcm = stub(Messaging.prototype, 'sendEachForMulticast', () =>
      Promise.resolve({ successCount: 1, failureCount: 0, responses: [{ success: true, messageId: 'm1' }] } as never))
    const createNotification = stub(Onesignal.DefaultApi.prototype, 'createNotification', () =>
      Promise.resolve({ id: 'notif-1' } as never))
    stub(console, 'debug')

    const res = await fetchApp(sendRequest())

    assertEquals(res.status, 200)
    assertEquals((await res.json()).map((r: { isSuccess?: boolean }) => r.isSuccess), [true, true])
    assertEquals(calls.map((c) => `${c.method} ${c.path}`), [
      'POST /rpc/get_push_secrets',
      'GET /reference',
      'POST /rpc/get_users',
    ])
    assertSpyCalls(fcm, 1)
    assertSpyCalls(createNotification, 1)
    assertEquals(createNotification.calls[0].args[0].app_id, 'test-app-id') // Vault settings reached the adapter
  })
})
