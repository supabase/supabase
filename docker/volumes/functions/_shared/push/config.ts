/*
Push settings, read from Vault (public.get_push_secrets) with the service role key.
Studio's OneSignal integration writes them. Nothing here reads env.
*/
import type { SupabaseContext } from 'npm:@supabase/server@^1'

type SupabaseClient = SupabaseContext['supabaseAdmin']

export interface PushConfig {
  oneSignalAppId: string
  oneSignalApiKey: string
  /** Service account JSON. null when Firebase isn't set up; FIDs then fail with FIREBASE_NOT_CONFIGURED. */
  firebaseServiceAccount: string | null
}

/** The push settings are missing or unreadable. Routes answer 503 with the message. */
export class PushConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PushConfigError'
  }
}

const nonEmpty = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null

/** Validates the get_push_secrets row. Throws PushConfigError when a required setting is missing. */
export const parsePushConfig = (row: unknown): PushConfig => {
  const values = (row ?? {}) as Record<string, unknown>
  const oneSignalAppId = nonEmpty(values.onesignal_app_id)
  const oneSignalApiKey = nonEmpty(values.onesignal_api_key)

  const missing = [!oneSignalAppId && 'OneSignal_App_Id', !oneSignalApiKey && 'OneSignal_Api_Key'].filter(Boolean)
  if (missing.length) {
    throw new PushConfigError(
      `Push is not configured: ${missing.join(', ')} missing from Vault. Add them in Studio under Integrations > OneSignal.`
    )
  }

  return {
    oneSignalAppId: oneSignalAppId!,
    oneSignalApiKey: oneSignalApiKey!,
    firebaseServiceAccount: nonEmpty(values.firebase_service_account),
  }
}

/** Reads the push settings from Vault. Needs the admin (secret key) client: the RPC is service_role only. */
export const readPushConfig = async (supabaseAdmin: SupabaseClient): Promise<PushConfig> => {
  const { data, error } = await supabaseAdmin.rpc('get_push_secrets')
  if (error) throw new PushConfigError(`Could not read push settings from Vault: ${error.message}`)
  return parsePushConfig(data)
}

/**
 * Caches load() for ttlMs per worker, so a request doesn't pay a Vault round trip and SDK setup.
 * The TTL bounds how long a warm worker keeps old settings after they change in Studio.
 * Failures are not cached: the next request tries again.
 */
export const cacheFor = <A, T>(ttlMs: number, load: (arg: A) => Promise<T>, now = () => Date.now()) => {
  let cached: { value: Promise<T>; expiresAt: number } | undefined

  return (arg: A): Promise<T> => {
    if (cached && now() < cached.expiresAt) return cached.value

    const value = load(arg)
    const entry = { value, expiresAt: now() + ttlMs }
    cached = entry
    value.catch(() => {
      if (cached === entry) cached = undefined
    })
    return value
  }
}
