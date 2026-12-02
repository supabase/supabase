/*
Composition root for the push function: loads the settings from Vault, builds the real adapters,
and hands them to the app. Routes are in ./app.ts.

The OneSignal app ID, OneSignal API key and (optional) Firebase service account are stored in
Vault by Studio's OneSignal integration, not in env. They are read with the service role key
through public.get_push_secrets(), which anon and authenticated can't execute.
*/
import { createFirebaseSenderFor } from '../_shared/push/adapters/firebase.ts'
import { createOneSignalApi, createOneSignalClient } from '../_shared/push/adapters/onesignal.ts'
import { createSupabasePushRepository } from '../_shared/push/adapters/supabase-repository.ts'
import { cacheFor, type PushConfig, readPushConfig } from '../_shared/push/config.ts'
import { createApp } from './app.ts'

/** How long a warm worker keeps the Vault settings before reading them again. */
const CONFIG_TTL_MS = 60_000

const buildClients = (config: PushConfig) => ({
  firebase: config.firebaseServiceAccount ? createFirebaseSenderFor(config.firebaseServiceAccount) : null,
  oneSignal: createOneSignalClient(createOneSignalApi(config.oneSignalApiKey), config.oneSignalAppId),
  oneSignalAppId: config.oneSignalAppId,
})

const loadClients = cacheFor(CONFIG_TTL_MS, async (supabaseAdmin: Parameters<typeof readPushConfig>[0]) =>
  buildClients(await readPushConfig(supabaseAdmin))
)

const app = createApp(async (ctx) => ({
  repo: createSupabasePushRepository(ctx.supabaseAdmin),
  ...(await loadClients(ctx.supabaseAdmin)),
}))

export default { fetch: app.fetch }
