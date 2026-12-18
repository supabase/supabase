import * as z from 'zod'

import type { VaultSecret } from '@/types'

/**
 * Vault secret names the push settings are stored under. The push edge function reads them
 * through public.get_push_secrets(), so keep the two in sync.
 */
export const ONESIGNAL_SECRET_NAMES = {
  appId: 'OneSignal_App_Id',
  apiKey: 'OneSignal_Api_Key',
  firebaseServiceAccount: 'Firebase_Service_Account',
} as const

/** The settings OneSignal can't work without. The Firebase service account is optional. */
const REQUIRED_SECRET_NAMES = [ONESIGNAL_SECRET_NAMES.appId, ONESIGNAL_SECRET_NAMES.apiKey]

const SECRET_NAME_SET = new Set<string>(Object.values(ONESIGNAL_SECRET_NAMES))

/** The Vault secrets that belong to OneSignal, including a partial set left by a failed save. */
export const getOneSignalSecrets = <T extends Pick<VaultSecret, 'name'>>(secrets: T[]) =>
  secrets.filter((secret) => SECRET_NAME_SET.has(secret.name))

/** OneSignal counts as installed once its app ID and API key have been saved to Vault. */
export const isOneSignalInstalled = (secrets: Pick<VaultSecret, 'name'>[]) =>
  REQUIRED_SECRET_NAMES.every((name) => secrets.some((secret) => secret.name === name))

/** Whether the optional Firebase service account has been saved to Vault. */
export const hasFirebaseServiceAccount = (secrets: Pick<VaultSecret, 'name'>[]) =>
  secrets.some((secret) => secret.name === ONESIGNAL_SECRET_NAMES.firebaseServiceAccount)

const REQUIRED_SERVICE_ACCOUNT_FIELDS = ['project_id', 'client_email', 'private_key'] as const

const ServiceAccountSchema = z.object({ type: z.string().optional() }).catchall(z.unknown())

/**
 * Checks pasted Firebase service account JSON for the fields firebase-admin's cert() needs.
 * Returns an error message, or undefined when the value is usable.
 */
export const getServiceAccountError = (value: string): string | undefined => {
  let json: unknown
  try {
    json = JSON.parse(value)
  } catch {
    return 'Paste the full service account JSON file'
  }

  const result = ServiceAccountSchema.safeParse(json)
  if (!result.success) return 'Paste the full service account JSON file'

  const account = result.data
  if (account.type !== 'service_account') {
    return 'Must be a service account key ("type": "service_account")'
  }
  const missing = REQUIRED_SERVICE_ACCOUNT_FIELDS.filter(
    (field) => typeof account[field] !== 'string' || account[field] === ''
  )
  if (missing.length > 0) return `Missing ${missing.join(', ')}`
  return undefined
}
