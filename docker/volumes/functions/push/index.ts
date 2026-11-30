/*
Composition root for the push function: reads config, builds the real adapters, and hands them
to the app. Routes are in ./app.ts. Env is read at module load so a misconfigured worker fails
at startup rather than on the first request.
*/
import { cert, getApps, initializeApp } from 'npm:firebase-admin/app'
import { getMessaging } from 'npm:firebase-admin/messaging'
import { requireEnv } from '../_shared/helper.ts'
import { createFirebaseSender } from '../_shared/push/adapters/firebase.ts'
import { createOneSignalApi, createOneSignalClient } from '../_shared/push/adapters/onesignal.ts'
import { createSupabasePushRepository } from '../_shared/push/adapters/supabase-repository.ts'
import { createApp } from './app.ts'

// getApps() guards against "app already exists" when the module is re-evaluated in a warm worker.
const firebaseApp =
  getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(requireEnv('FIREBASE_SERVICE_ACCOUNT'))) })

const oneSignalAppId = requireEnv('ONESIGNAL_API_APP_ID')
const oneSignalApiKey = requireEnv('ONESIGNAL_API_KEY')

const firebase = createFirebaseSender(getMessaging(firebaseApp))
const oneSignal = createOneSignalClient(createOneSignalApi(oneSignalApiKey), oneSignalAppId)

const app = createApp((ctx) => ({
  repo: createSupabasePushRepository(ctx.supabaseAdmin),
  firebase,
  oneSignal,
  oneSignalAppId,
}))

export default { fetch: app.fetch }
