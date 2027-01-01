import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import { PushNotificationRequest } from '../../../_shared/push/models.ts'
import {
  applyFcmResults,
  applyOneSignalResult,
  buildFcmMessage,
  buildOneSignalNotification,
  FID_STALE,
  fidsToLookUp,
  firebaseFids,
  matchFirebaseReferences,
  matchIdentifiers,
  matchSupabaseUsers,
  oneSignalExternalIds,
  pickLocalizedText,
  type ProcessingRecord,
  toFcmData,
  userIdsToLookUp,
} from '../../../_shared/push/logic.ts'

// Pure functions: plain values in, plain values out. No env, stubs or dynamic imports.

const USER_ID = '0e79714b-0e44-43c8-90a7-6a9eb71cb1b2'
// Real-format FIDs: 22 URL-safe base64 chars, first char c-f.
const FID = 'dIsVQ2QOHWtRbHnN4fYdQ1' // not in the stale table: sent
const STALE_FID = 'eAbCdEfGhIjKlMnOpQrStU' // in the stale table: not sent
const STALE_REF = { fid: STALE_FID, stale_date: new Date('2026-12-01T00:00:00Z') }
const USER = { id: USER_ID, email: 'test@example.com', role: 'authenticated' }

const fidRecord: ProcessingRecord = { unique_identifier: FID, providers: { firebase: { firebaseReference: { fid: FID } } } }
const staleRecord: ProcessingRecord = {
  unique_identifier: STALE_FID,
  providers: { firebase: { firebaseReference: STALE_REF } },
  errors: [FID_STALE],
}
const userRecord: ProcessingRecord = { unique_identifier: USER_ID, providers: { supabase: { supabaseUser: USER } } }
const unmatched = (id: string): ProcessingRecord => ({ unique_identifier: id, providers: {} })

const request = (overrides: Partial<PushNotificationRequest> = {}): PushNotificationRequest => ({
  unique_identifier: [FID, USER_ID],
  contents: { en: 'body' },
  headings: { en: 'title' },
  ...overrides,
})

describe('matching', () => {
  it('matchFirebaseReferences sends FID-shaped ids, blocks stale FIDs with a reason, and ignores the rest', () => {
    assertEquals(matchFirebaseReferences([FID, STALE_FID, USER_ID, 'other'], [STALE_REF]), [
      fidRecord,
      staleRecord,
      unmatched(USER_ID),
      unmatched('other'),
    ])
  })

  it('matchFirebaseReferences only accepts a lower-case c-f first character, like real FIDs', () => {
    const upper = 'DIsVQ2QOHWtRbHnN4fYdQ1'
    const tooShort = FID.slice(0, 21)
    const badChar = 'dIsVQ2QOHWtRbHnN4fYd+1'
    assertEquals(matchFirebaseReferences([upper, tooShort, badChar], []), [unmatched(upper), unmatched(tooShort), unmatched(badChar)])
  })

  it('fidsToLookUp keeps only FID-shaped ids, so UUIDs and junk never reach the stale table query', () => {
    assertEquals(fidsToLookUp([FID, USER_ID, STALE_FID, 'junk', 'DIsVQ2QOHWtRbHnN4fYdQ1']), [FID, STALE_FID])
  })

  it('userIdsToLookUp skips FIDs and anything that is not a UUID', () => {
    const records = [fidRecord, unmatched(USER_ID), unmatched('not-a-uuid')]
    assertEquals(userIdsToLookUp(records), [USER_ID])
  })

  it('matchSupabaseUsers keeps only id, role and email from the user row', () => {
    const [record] = matchSupabaseUsers([unmatched(USER_ID)], [{ ...USER, extra: 'dropped' } as never])
    assertEquals(record, userRecord)
  })

  it('matchIdentifiers combines both steps and keeps unmatched identifiers', () => {
    assertEquals(matchIdentifiers([FID, STALE_FID, USER_ID, 'nobody'], [STALE_REF], [USER]), [
      fidRecord,
      staleRecord,
      userRecord,
      unmatched('nobody'),
    ])
  })

  it('firebaseFids and oneSignalExternalIds split records by provider and skip stale FIDs', () => {
    const records = [fidRecord, staleRecord, userRecord, unmatched('nobody')]

    assertEquals(firebaseFids(records), [FID])
    assertEquals(oneSignalExternalIds(records), [USER_ID])
  })
})

describe('firebase', () => {
  it('pickLocalizedText prefers English, then the first non-empty value', () => {
    assertEquals(pickLocalizedText({ fr: 'bonjour', en: 'hello' }), 'hello')
    assertEquals(pickLocalizedText({ en: '', fr: '', de: 'hallo' }), 'hallo')
    assertEquals(pickLocalizedText(undefined), undefined)
  })

  it('toFcmData stringifies non-string values and drops null/undefined', () => {
    assertEquals(toFcmData({ s: 'x', n: 1, o: { a: 1 }, nil: null, u: undefined }), { s: 'x', n: '1', o: '{"a":1}' })
    assertEquals(toFcmData(undefined), undefined)
  })

  it('buildFcmMessage targets FIDs with the localized title and body', () => {
    assertEquals(buildFcmMessage([FID], request({ data: { promo: 'X' } })), {
      fids: [FID],
      notification: { title: 'title', body: 'body' },
      data: { promo: 'X' },
    })
  })

  it('applyFcmResults marks successes, records errors, and reports stale FIDs', () => {
    const records = [unmatched('a'), unmatched('b'), unmatched('c')]
    // FCM errors carry more than code and message; only those two are returned to the caller.
    const gone = { code: 'messaging/installation-id-not-registered', message: 'gone', stack: 'internal' }
    const transient = { code: 'messaging/internal-error', message: 'try later', stack: 'internal' }

    const result = applyFcmResults(records, ['a', 'b', 'c'], {
      responses: [{ success: true }, { success: false, error: gone }, { success: false, error: transient }] as never,
    })

    assertEquals(result.records, [
      { ...unmatched('a'), isSuccess: true },
      { ...unmatched('b'), errors: { code: gone.code, message: gone.message } },
      { ...unmatched('c'), errors: { code: transient.code, message: transient.message } },
    ])
    assertEquals(result.staleFids, ['b']) // only permanent errors go stale
    assertEquals(records[0].isSuccess, undefined) // input not mutated
  })
})

describe('onesignal', () => {
  it('buildOneSignalNotification uses the request idempotency key when given', () => {
    const n = buildOneSignalNotification([USER_ID], request({ idempotency_key: 'key-1' }), () => 'generated')

    assertEquals(n.idempotency_key, 'key-1')
    assertEquals(n.include_aliases, { external_id: [USER_ID] })
    assertEquals(n.target_channel, 'push')
  })

  it('buildOneSignalNotification generates an idempotency key when missing', () => {
    assertEquals(buildOneSignalNotification([], request(), () => 'generated').idempotency_key, 'generated')
  })

  it('applyOneSignalResult only touches Supabase-user records', () => {
    assertEquals(applyOneSignalResult([fidRecord, userRecord], { ok: true }), [fidRecord, { ...userRecord, isSuccess: true }])
    assertEquals(applyOneSignalResult([fidRecord, userRecord], { ok: false, errors: ['nope'] }), [
      fidRecord,
      { ...userRecord, errors: ['nope'] },
    ])
  })
})
