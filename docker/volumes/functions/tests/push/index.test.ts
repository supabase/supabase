import { assertEquals } from 'jsr:@std/assert'
import { afterEach, beforeAll, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCalls, restore, stub } from 'jsr:@std/testing/mock'
import { generateKeyPairSync } from 'node:crypto'
import Onesignal from 'npm:@onesignal/node-onesignal'
import { getMessaging } from 'npm:firebase-admin/messaging'
import { stubDb } from '../helper.ts'

// End-to-end wiring check for push/index.ts: the real adapters, built from env, against stubbed
// HTTP edges (PostgREST via fetch, FCM via the Messaging instance, OneSignal via the SDK prototype).
// Behavior is covered by the logic/service/adapter/route tests; this only proves they are connected.

// index.ts reads env at module load, so set it first and import dynamically in beforeAll.
// firebase-admin parses the private key in cert(), so generate a throwaway one rather than commit one.
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})
Deno.env.set('ONESIGNAL_API_KEY', 'test-api-key')
Deno.env.set('ONESIGNAL_API_APP_ID', 'test-app-id')
Deno.env.set(
  'FIREBASE_SERVICE_ACCOUNT',
  JSON.stringify({
    type: 'service_account',
    project_id: 'test-project',
    private_key: privateKey,
    client_email: 'test@test-project.iam.gserviceaccount.com',
  })
)
Deno.env.set('SUPABASE_URL', 'http://localhost:54321')
Deno.env.set('SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_test')
Deno.env.set('SUPABASE_SECRET_KEY', 'sb_secret_test')

const USER_ID = '0e79714b-0e44-43c8-90a7-6a9eb71cb1b2'

describe('push (wired)', () => {
  let fetchApp: (req: Request) => Response | Promise<Response>

  beforeAll(async () => {
    fetchApp = (await import('../../push/index.ts')).default.fetch
  })

  afterEach(() => restore())

  it('POST /push/send flows through the real adapters', async () => {
    const { calls } = stubDb({
      'GET /reference': () => [{ fid: 'fid-1', email: 'a@example.com', user_id: USER_ID }],
      'POST /rpc/get_users': () => [{ id: USER_ID, email: 'test@example.com', role: 'authenticated' }],
    })
    const fcm = stub(getMessaging(), 'sendEachForMulticast', () =>
      Promise.resolve({ successCount: 1, failureCount: 0, responses: [{ success: true, messageId: 'm1' }] } as never))
    const createNotification = stub(Onesignal.DefaultApi.prototype, 'createNotification', () =>
      Promise.resolve({ id: 'notif-1' } as never))
    stub(console, 'debug')

    const res = await fetchApp(
      new Request('http://localhost/push/send', {
        method: 'POST',
        headers: { apikey: 'sb_secret_test', 'content-type': 'application/json' },
        body: JSON.stringify({ unique_identifier: ['fid-1', USER_ID], contents: { en: 'hi' } }),
      })
    )

    assertEquals(res.status, 200)
    assertEquals((await res.json()).map((r: { isSuccess?: boolean }) => r.isSuccess), [true, true])
    assertEquals(calls.map((c) => `${c.method} ${c.path}`), ['GET /reference', 'POST /rpc/get_users'])
    assertSpyCalls(fcm, 1)
    assertSpyCalls(createNotification, 1)
    assertEquals(createNotification.calls[0].args[0].app_id, 'test-app-id') // env reached the adapter
  })
})
