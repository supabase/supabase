/*
Pure push-notification logic: no I/O, no env, no clients. Everything here is input → output,
so it is tested with plain values (tests/_shared/push/logic.test.ts).
*/
import type { BatchResponse, FidMulticastMessage } from 'npm:firebase-admin/messaging'
import  { PushNotificationRequest, StringMap } from './models.ts'

/** Row of firebase.reference: a Firebase Installation ID (FID) registered for a user. */
export interface FirebaseReference {
  fid: string
  stale_date?: Date
}

/** Row returned by firebase.get_users: a Supabase auth user. */
export interface UserReference {
  id: string
  email: string
  role: string
}

/** One requested unique_identifier, the providers it matched, and the send outcome. */
export interface ProcessingRecord {
  unique_identifier: string
  providers: {
    firebase?: { firebaseReference: FirebaseReference }
    supabase?: { supabaseUser: UserReference }
  }
  isSuccess?: boolean
  errors?: unknown
}

type WithFirebase = ProcessingRecord & { providers: { firebase: { firebaseReference: FirebaseReference } } }
type WithSupabase = ProcessingRecord & { providers: { supabase: { supabaseUser: UserReference } } }

export const isFirebaseProvider = (r: ProcessingRecord): r is WithFirebase => r.providers.firebase !== undefined
export const isFirebaseProviderStale = (r: ProcessingRecord): boolean =>  r.providers.firebase?.firebaseReference.stale_date !== undefined
export const isSupabaseProvider = (r: ProcessingRecord): r is WithSupabase => r.providers.supabase !== undefined

// Canonical 8-4-4-4-12 hex UUID (any version), as stored in auth.users.id.
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const FID_REGEX = /^[cdef][A-Za-z0-9_-]{21}$/

/** FCM error codes meaning the FID will never work again, so its reference should be marked stale. */
export const STALE_FID_ERROR_CODES = new Set([
  'messaging/invalid-registration-token',
  'messaging/registration-token-not-registered',
  'messaging/installation-id-not-registered',
])

// ── Matching ──────────────────────────────────────────────────────────────────────────────

export const FID_STALE = 'FID is stale: FCM reported it as no longer registered'

/** Step 1 of matching: attach a Firebase stale reference to each identifier that is a known FID. */
export const matchFirebaseReferences = (ids: string[], refs: FirebaseReference[]): ProcessingRecord[] =>
  ids.map((id) => {
    const stale = refs.find((r) => r.fid === id)
    if (stale) return { unique_identifier: id, providers: { firebase: { firebaseReference: stale } }, errors: [FID_STALE] }
    if (FID_REGEX.test(id)) return { unique_identifier: id, providers: { firebase: { firebaseReference: { fid: id } } } }
    return { unique_identifier: id, providers: {} }
  })

/** Identifiers worth looking up as Supabase users: not already a FID, and shaped like a UUID. */
export const userIdsToLookUp = (records: ProcessingRecord[]): string[] =>
  records.filter((r) => !isFirebaseProvider(r) && UUID_REGEX.test(r.unique_identifier)).map((r) => r.unique_identifier)

export const fidsToLookUp = (ids: string[]): string[] => ids.filter((id) => FID_REGEX.test(id))

/** Step 2 of matching: attach the Supabase user to each identifier that is a user id. */
export const matchSupabaseUsers = (records: ProcessingRecord[], users: UserReference[]): ProcessingRecord[] =>
  records.map((r) => {
    const user = users.find((u) => u.id == r.unique_identifier)
    if (!user) return r
    return {
      ...r,
      providers: { ...r.providers, supabase: { supabaseUser: { id: user.id, role: user.role, email: user.email } } },
    }
  })

/** Both matching steps, for callers that already have the references and users. */
export const matchIdentifiers = (ids: string[], refs: FirebaseReference[], users: UserReference[]) =>
  matchSupabaseUsers(matchFirebaseReferences(ids, refs), users)

/** FIDs to send through Firebase. A record that is also a Supabase user goes through OneSignal instead. */
export const firebaseFids = (records: ProcessingRecord[]): string[] =>
  records.filter((r) => isFirebaseProvider(r) && !isFirebaseProviderStale(r) && !isSupabaseProvider(r)).map((r) => r.unique_identifier)

/** Supabase user ids, sent to OneSignal as external_id aliases. */
export const oneSignalExternalIds = (records: ProcessingRecord[]): string[] =>
  records.filter(r => isSupabaseProvider(r) && !isFirebaseProvider(r)).map((r) => r.unique_identifier)

// ── Firebase ─────────────────────────────────────────────────────────────────────────────

/**
 * FCM has no per-language payload, so pick one string from a OneSignal-style language map:
 * English if present, otherwise the first non-empty value.
 */
export const pickLocalizedText = (map: StringMap | undefined, preferred = 'en'): string | undefined => {
  if (!map) return undefined
  return map[preferred] || Object.values(map).find((v): v is string => typeof v === 'string' && v.length > 0)
}

/** FCM `data` values must all be strings; serialize anything else. */
export const toFcmData = (data: Record<string, unknown> | undefined): Record<string, string> | undefined => {
  if (!data) return undefined
  return Object.fromEntries(
    Object.entries(data)
      .filter(([, v]) => v !== undefined && v !== null)
      .map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])
  )
}

export const buildFcmMessage = (fids: string[], req: PushNotificationRequest): FidMulticastMessage => ({
  fids,
  notification: {
    title: pickLocalizedText(req.headings),
    body: pickLocalizedText(req.contents),
  },
  data: toFcmData(req.data),
})

/**
 * Applies a sendEachForMulticast response to the records. responses[i] belongs to fids[i].
 * Returns new records (inputs are not mutated) and the FIDs FCM reported as permanently invalid.
 */
export const applyFcmResults = (
  records: ProcessingRecord[],
  fids: string[],
  response: Pick<BatchResponse, 'responses'>
): { records: ProcessingRecord[]; staleFids: string[] } => {
  const next = [...records]
  const staleFids: string[] = []

  response.responses.forEach((resp, idx) => {
    const fid = fids[idx]
    const i = next.findIndex((r) => r.unique_identifier === fid)
    if (resp.success) {
      next[i] = { ...next[i], isSuccess: true }
    } else {
      if (resp.error?.code && STALE_FID_ERROR_CODES.has(resp.error.code)) {
        staleFids.push(fid)
      }
      // Only return the error code and message. resp.error is optional in the SDK types.
      next[i] = { ...next[i], errors: resp.error && { code: resp.error.code, message: resp.error.message } }
    }
  })

  return { records: next, staleFids }
}

// ── OneSignal ────────────────────────────────────────────────────────────────────────────

/** The notification fields this service sets. The OneSignal adapter adds app_id. */
export interface OneSignalNotification {
  target_channel: 'push'
  headings?: StringMap
  contents: StringMap
  subtitle?: StringMap
  data?: Record<string, unknown>
  idempotency_key: string
  include_aliases: { external_id: string[] }
}

export const buildOneSignalNotification = (
  externalIds: string[],
  req: PushNotificationRequest,
  newIdempotencyKey: () => string = () => crypto.randomUUID()
): OneSignalNotification => ({
  target_channel: 'push',
  headings: req.headings,
  contents: req.contents,
  subtitle: req.subtitle,
  data: req.data,
  idempotency_key: req.idempotency_key || newIdempotencyKey(),
  include_aliases: { external_id: externalIds },
})

/**
 * Applies a OneSignal outcome to the Supabase-user records: success marks them isSuccess,
 * a failure (partial `errors` in a 200, or an API error) is recorded on each of them.
 */
export const applyOneSignalResult = (
  records: ProcessingRecord[],
  outcome: { ok: true } | { ok: false; errors: unknown }
): ProcessingRecord[] => {
  const update: Partial<ProcessingRecord> = outcome.ok ? { isSuccess: true } : { errors: outcome.errors }
  return records.map((r) => (isSupabaseProvider(r) ? { ...r, ...update } : { ...r }))
}
