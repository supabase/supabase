/*
Ports: what the push service needs from the outside world, described as plain interfaces.

The service depends only on these. Real implementations live in ./adapters; tests pass plain
objects. Keep them small and shaped around what the service does, not around the SDKs.
*/
import type { BatchResponse, FidMulticastMessage } from 'npm:firebase-admin/messaging'
import type { FirebaseReference, OneSignalNotification, UserReference } from './logic.ts'

/** Database access for push. */
export interface PushRepository {
  /** References for these FIDs that are not marked stale. */
  findActiveReferences(fids: string[]): Promise<FirebaseReference[]>
  /** Supabase auth users with these ids (firebase.get_users). */
  getUsers(ids: string[]): Promise<UserReference[]>
  /** Marks these FIDs stale so they are no longer targeted. */
  markStale(fids: string[]): Promise<void>
}

/** Thrown by a PushRepository when a query fails. */
export class RepositoryError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message)
    this.name = 'RepositoryError'
  }
}

/** Firebase Cloud Messaging. Errors are thrown as-is. */
export interface FirebaseSender {
  sendToFids(message: FidMulticastMessage): Promise<BatchResponse>
}

/** Result of creating a OneSignal notification. A 200 can still carry `errors`. */
export interface OneSignalSendResult {
  id?: string
  errors?: unknown
}

/** OneSignal REST API, bound to one app. */
export interface OneSignalClient {
  /** Throws OneSignalApiError when OneSignal rejects the request; other errors are thrown as-is. */
  createNotification(notification: OneSignalNotification): Promise<OneSignalSendResult>
  /** Merges tags into the user's existing tags. A value of "" deletes that tag. */
  updateUserTags(externalId: string, tags: Record<string, string>): Promise<void>
}

/** OneSignal answered with an HTTP error. `details` is the original SDK error. */
export class OneSignalApiError extends Error {
  constructor(readonly status: number, readonly details: unknown) {
    super(`OneSignal API error: HTTP ${status}`)
    this.name = 'OneSignalApiError'
  }
}

/** Everything the push service needs. Built per request, because the repository wraps ctx.supabaseAdmin. */
export interface PushDeps {
  repo: PushRepository
  /** null when no Firebase service account is saved in Vault; FIDs then fail with FIREBASE_NOT_CONFIGURED. */
  firebase: FirebaseSender | null
  oneSignal: OneSignalClient
  /** OneSignal app id, returned to clients by GET /push/config. */
  oneSignalAppId: string
}
