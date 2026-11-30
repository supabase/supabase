import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import type { PushNotificationRequestV2 } from '../../../_shared/one-signal/models.ts'
import {
  applyFcmResults,
  applyOneSignalResult,
  buildFcmMessage,
  buildOneSignalNotification,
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
const REF = { fid: 'fid-1', email: 'a@example.com', user_id: USER_ID }
const USER = { id: USER_ID, email: 'test@example.com', role: 'authenticated' }

const fidRecord: ProcessingRecord = { unique_identifier: 'fid-1', providers: { firebase: { firebaseReference: REF } } }
const userRecord: ProcessingRecord = { unique_identifier: USER_ID, providers: { supabase: { supabaseUser: USER } } }
const unmatched = (id: string): ProcessingRecord => ({ unique_identifier: id, providers: {} })

const request = (overrides: Partial<PushNotificationRequestV2> = {}): PushNotificationRequestV2 => ({
  unique_identifier: ['fid-1', USER_ID],
  contents: { en: 'body' },
  headings: { en: 'title' },
  ...overrides,
})

describe('matching', () => {
  it('matchFirebaseReferences attaches the reference to known FIDs only', () => {
    assertEquals(matchFirebaseReferences(['fid-1', 'other'], [REF]), [fidRecord, unmatched('other')])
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
    assertEquals(matchIdentifiers(['fid-1', USER_ID, 'nobody'], [REF], [USER]), [fidRecord, userRecord, unmatched('nobody')])
  })

  it('firebaseFids and oneSignalExternalIds split records by provider', () => {
    const both: ProcessingRecord = { unique_identifier: 'x', providers: { ...fidRecord.providers, ...userRecord.providers } }
    const records = [fidRecord, userRecord, both, unmatched('nobody')]

    assertEquals(firebaseFids(records), ['fid-1']) // a record that is also a user goes to OneSignal
    assertEquals(oneSignalExternalIds(records), [USER_ID, 'x'])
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
    assertEquals(buildFcmMessage(['fid-1'], request({ data: { promo: 'X' } })), {
      fids: ['fid-1'],
      notification: { title: 'title', body: 'body' },
      data: { promo: 'X' },
    })
  })

  it('applyFcmResults marks successes, records errors, and reports stale FIDs', () => {
    const records = [unmatched('a'), unmatched('b'), unmatched('c')]
    const gone = { code: 'messaging/installation-id-not-registered' }
    const transient = { code: 'messaging/internal-error' }

    const result = applyFcmResults(records, ['a', 'b', 'c'], {
      responses: [{ success: true }, { success: false, error: gone }, { success: false, error: transient }] as never,
    })

    assertEquals(result.records, [
      { ...unmatched('a'), isSuccess: true },
      { ...unmatched('b'), errors: gone },
      { ...unmatched('c'), errors: transient },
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
