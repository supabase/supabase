/*
Push service: the steps of each use case, run against ports. No HTTP, env, or SDKs, so it is
tested with plain fake objects (tests/_shared/push/service.test.ts). HTTP mapping is in push/app.ts.
*/
import { validatePushNotificationRequestV2 } from '../one-signal/validation.ts'
import {
  applyFcmResults,
  applyOneSignalResult,
  buildFcmMessage,
  buildOneSignalNotification,
  firebaseFids,
  matchFirebaseReferences,
  matchSupabaseUsers,
  oneSignalExternalIds,
  type ProcessingRecord,
  userIdsToLookUp,
} from './logic.ts'
import { OneSignalApiError, type PushDeps, RepositoryError } from './ports.ts'
import type { PushNotificationRequestV2 } from '../one-signal/models.ts'

export type SendResult =
  | { kind: 'sent'; records: ProcessingRecord[] }
  | { kind: 'invalid'; props: Record<string, string> }
  | { kind: 'lookup-failed'; error: { error: string; code?: string } }

export type TopicResult = { ok: true } | { ok: false; error: unknown }

/** Recorded on user records when OneSignal returns no notification id and gives no reason. */
export const ONESIGNAL_NOT_SENT = 'OneSignal created no notification'

export const createPushService = ({ repo, firebase, oneSignal }: PushDeps) => {
  /** Matches identifiers to FIDs first, then to Supabase user ids. */
  const match = async (ids: string[]): Promise<ProcessingRecord[]> => {
    const byFid = matchFirebaseReferences(ids, await repo.findActiveReferences(ids))
    const userIds = userIdsToLookUp(byFid)
    return userIds.length ? matchSupabaseUsers(byFid, await repo.getUsers(userIds)) : byFid
  }

  /** Sends to FIDs through FCM and marks permanently invalid FIDs stale. FCM errors propagate. */
  const sendViaFirebase = async (records: ProcessingRecord[], req: PushNotificationRequestV2) => {
    const fids = firebaseFids(records)
    if (!fids.length) return records

    const result = applyFcmResults(records, fids, await firebase.sendToFids(buildFcmMessage(fids, req)))
    if (result.staleFids.length) {
      console.debug('marking stale FIDs', result.staleFids)
      // Best effort: failing to mark a FID stale must not fail the send.
      await repo.markStale(result.staleFids).catch((e) => console.error('markStale failed', e))
    }
    return result.records
  }

  /** Sends to Supabase users through OneSignal. API errors are recorded per user; others propagate. */
  const sendViaOneSignal = async (records: ProcessingRecord[], req: PushNotificationRequestV2) => {
    const externalIds = oneSignalExternalIds(records)
    if (!externalIds.length) return records

    try {
      const response = await oneSignal.createNotification(buildOneSignalNotification(externalIds, req))
      // No id means nothing was sent, even on a 200: always a failure, with OneSignal's reason if it gave one.
      if (!response.id) {
        console.warn('OneSignal notification was not sent:', response.errors)
        return applyOneSignalResult(records, { ok: false, errors: response.errors ?? [ONESIGNAL_NOT_SENT] })
      }
      // An id with errors is a partial failure: the notification exists, but some recipients were rejected.
      if (response.errors) return applyOneSignalResult(records, { ok: false, errors: response.errors })
      return applyOneSignalResult(records, { ok: true })
    } catch (e) {
      if (!(e instanceof OneSignalApiError)) throw e
      console.error(`createNotification failed: HTTP ${e.status}`, e.details)
      return applyOneSignalResult(records, { ok: false, errors: e.details })
    }
  }

  /** Sets one tag on the user, or deletes it when the value is "". */
  const setTopicTag = async (userId: string, topic: string, value: string): Promise<TopicResult> => {
    try {
      await oneSignal.updateUserTags(userId, { [topic]: value })
      return { ok: true }
    } catch (e) {
      console.error('updateUserTags failed:', e, userId)
      return { ok: false, error: e }
    }
  }

  return {
    async send(body: unknown): Promise<SendResult> {
      const validation = validatePushNotificationRequestV2(body)
      if (!validation.valid || validation.value == null) return { kind: 'invalid', props: validation.props }
      const req = validation.value

      let records: ProcessingRecord[]
      try {
        records = await match(req.unique_identifier)
      } catch (e) {
        if (!(e instanceof RepositoryError)) throw e
        return { kind: 'lookup-failed', error: { error: e.message, code: e.code } }
      }

      records = await sendViaFirebase(records, req)
      records = await sendViaOneSignal(records, req)
      return { kind: 'sent', records }
    },

    subscribeTopic: (userId: string, topic: string) => setTopicTag(userId, topic, 'true'),
    unsubscribeTopic: (userId: string, topic: string) => setTopicTag(userId, topic, ''),
  }
}

export type PushService = ReturnType<typeof createPushService>
