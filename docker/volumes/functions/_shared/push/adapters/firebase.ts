import { type App, cert, getApps, initializeApp, type ServiceAccount } from 'npm:firebase-admin/app'
import { getMessaging, type Messaging } from 'npm:firebase-admin/messaging'
import { PushConfigError } from '../config.ts'
import type { FirebaseSender } from '../ports.ts'

/** FirebaseSender over a firebase-admin Messaging instance (getMessaging(app)). */
export const createFirebaseSender = (messaging: Pick<Messaging, 'sendEachForMulticast'>): FirebaseSender => ({
  sendToFids: (message) => messaging.sendEachForMulticast(message),
})

/**
 * The firebase-admin app for this service account JSON, created on first use.
 * Apps are named after the key, so a key changed in Vault gets a new app instead of
 * "app already exists", and a warm worker reuses the existing one.
 */
export const firebaseAppFor = (serviceAccountJson: string): App => {
  let account: ServiceAccount & { private_key_id?: string; client_email?: string }
  try {
    account = JSON.parse(serviceAccountJson)
  } catch {
    throw new PushConfigError('Firebase_Service_Account in Vault is not valid JSON')
  }

  const name = `push:${account.client_email ?? ''}:${account.private_key_id ?? ''}`
  const existing = getApps().find((app) => app.name === name)
  if (existing) return existing

  try {
    return initializeApp({ credential: cert(account) }, name)
  } catch (e) {
    // cert() rejects a missing project_id, client_email or a malformed private_key.
    throw new PushConfigError(`Firebase_Service_Account in Vault is not a valid service account: ${(e as Error).message}`)
  }
}

/** FirebaseSender for a service account JSON from Vault. */
export const createFirebaseSenderFor = (serviceAccountJson: string): FirebaseSender =>
  createFirebaseSender(getMessaging(firebaseAppFor(serviceAccountJson)))
