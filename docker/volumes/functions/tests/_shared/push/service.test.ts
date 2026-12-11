import { assertEquals, assertRejects } from 'jsr:@std/assert'
import { afterEach, beforeEach, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCallArgs, assertSpyCalls, restore, spy, type Stub, stub } from 'jsr:@std/testing/mock'
import { FID_STALE, type FirebaseReference, type UserReference } from '../../../_shared/push/logic.ts'
import { OneSignalApiError, RepositoryError } from '../../../_shared/push/ports.ts'
import { createPushService, FIREBASE_NOT_CONFIGURED, ONESIGNAL_NOT_SENT } from '../../../_shared/push/service.ts'

// The service depends only on the ports, so every dependency here is a plain object. No env,
// no HTTP, no SDKs. Each test overrides just the behavior it cares about.

const USER_ID = '0e79714b-0e44-43c8-90a7-6a9eb71cb1b2'
// Real-format FIDs: 22 URL-safe base64 chars, first char c-f.
const FID = 'dIsVQ2QOHWtRbHnN4fYdQ1'
const STALE_FID = 'eAbCdEfGhIjKlMnOpQrStU'
const STALE_REF: FirebaseReference = { fid: STALE_FID, stale_date: new Date('2026-12-01T00:00:00Z') }
const USER: UserReference = { id: USER_ID, email: 'test@example.com', role: 'authenticated' }

type Overrides = {
  refs?: () => Promise<FirebaseReference[]>
  users?: () => Promise<UserReference[]>
  storeStale?: () => Promise<void>
  fcm?: () => Promise<unknown>
  createNotification?: () => Promise<unknown>
  updateUserTags?: () => Promise<void>
}

/** A spy that records any arguments and answers with the override, or the default. */
// deno-lint-ignore no-explicit-any
const fake = <T>(override: (() => Promise<T>) | undefined, fallback: () => Promise<T>) => spy((..._args: any[]) => (override ?? fallback)())

const fakeDeps = (o: Overrides = {}) => {
  const deps = {
    repo: {
      // firebase.reference only holds stale FIDs, so by default nothing is stale.
      findStaleReferences: fake(o.refs, async (): Promise<FirebaseReference[]> => []),
      getUsers: fake(o.users, async () => [USER]),
      storeStale: fake(o.storeStale, async () => {}),
    },
    firebase: {
      sendToFids: fake(o.fcm, async () => ({ successCount: 1, failureCount: 0, responses: [{ success: true }] })),
    },
    oneSignal: {
      createNotification: fake(o.createNotification, async () => ({ id: 'notif-1' })),
      updateUserTags: fake(o.updateUserTags, async () => {}),
    },
    oneSignalAppId: 'app-1',
  }
  return deps as typeof deps & Parameters<typeof createPushService>[0]
}

const body = (ids: string[]) => ({ unique_identifier: ids, contents: { en: 'body' }, headings: { en: 'title' } })

describe('PushService', () => {
  // The service logs progress and failures; keep test output quiet.
  beforeEach(() => {
    stub(console, 'error')
    stub(console, 'warn')
    stub(console, 'debug')
  })
  afterEach(() => restore())

  describe('send', () => {
    it('sends FIDs through Firebase and user ids through OneSignal', async () => {
      const deps = fakeDeps()

      const result = await createPushService(deps).send(body([FID, USER_ID]))

      assertEquals(result.kind, 'sent')
      if (result.kind !== 'sent') return
      assertEquals(result.records.map((r) => [r.unique_identifier, r.isSuccess]), [[FID, true], [USER_ID, true]])
      assertSpyCallArgs(deps.repo.findStaleReferences, 0, [[FID]]) // only FID-shaped ids are checked
      assertSpyCallArgs(deps.repo.getUsers, 0, [[USER_ID]])
      assertEquals(deps.firebase.sendToFids.calls[0].args[0].fids, [FID])
      assertEquals(deps.oneSignal.createNotification.calls[0].args[0].include_aliases, { external_id: [USER_ID] })
      assertSpyCalls(deps.repo.storeStale, 0) // nothing stale
    })

    it('does not send to a stale FID and records why, but still sends to the others', async () => {
      const deps = fakeDeps({ refs: async () => [STALE_REF] })

      const result = await createPushService(deps).send(body([STALE_FID, FID, USER_ID]))

      if (result.kind !== 'sent') throw new Error(`expected sent, got ${result.kind}`)
      assertEquals(result.records.map((r) => [r.unique_identifier, r.isSuccess, r.errors]), [
        [STALE_FID, undefined, [FID_STALE]],
        [FID, true, undefined],
        [USER_ID, true, undefined],
      ])
      assertSpyCallArgs(deps.repo.findStaleReferences, 0, [[STALE_FID, FID]])
      assertEquals(deps.firebase.sendToFids.calls[0].args[0].fids, [FID])
    })

    it('does not query the stale table when no identifier is shaped like a FID', async () => {
      const deps = fakeDeps()

      await createPushService(deps).send(body([USER_ID, 'fid-1']))

      assertSpyCalls(deps.repo.findStaleReferences, 0)
      assertSpyCallArgs(deps.repo.getUsers, 0, [[USER_ID]])
    })

    it('fails FIDs but still sends to users when Firebase is not configured', async () => {
      const deps = { ...fakeDeps(), firebase: null }

      const result = await createPushService(deps).send(body([FID, USER_ID]))

      assertEquals(result.kind, 'sent')
      if (result.kind !== 'sent') return
      assertEquals(result.records.map((r) => [r.unique_identifier, r.isSuccess, r.errors]), [
        [FID, undefined, [FIREBASE_NOT_CONFIGURED]],
        [USER_ID, true, undefined],
      ])
      assertSpyCalls(deps.oneSignal.createNotification, 1)
      assertSpyCalls(deps.repo.storeStale, 0) // a missing service account says nothing about the FID
    })

    it('returns invalid without touching any dependency', async () => {
      const deps = fakeDeps()

      assertEquals(await createPushService(deps).send({ contents: { en: 'x' } }), {
        kind: 'invalid',
        props: { unique_identifier: 'is required' },
      })
      assertSpyCalls(deps.repo.findStaleReferences, 0)
    })

    it('returns lookup-failed when the reference lookup fails', async () => {
      const deps = fakeDeps({ refs: () => Promise.reject(new RepositoryError('reference exploded', 'XX000')) })

      // Needs a FID: the stale table is only queried when there is one.
      assertEquals(await createPushService(deps).send(body([FID, USER_ID])), {
        kind: 'lookup-failed',
        error: { error: 'reference exploded', code: 'XX000' },
      })
      assertSpyCalls(deps.repo.getUsers, 0)
    })

    it('returns lookup-failed when get_users fails', async () => {
      const deps = fakeDeps({ refs: async () => [], users: () => Promise.reject(new RepositoryError('get_users exploded', 'XX000')) })

      assertEquals(await createPushService(deps).send(body([USER_ID])), {
        kind: 'lookup-failed',
        error: { error: 'get_users exploded', code: 'XX000' },
      })
    })

    it('skips get_users, Firebase and OneSignal when there is nothing to send to', async () => {
      const deps = fakeDeps({ refs: async () => [] })

      const result = await createPushService(deps).send(body(['not-a-fid-or-uuid']))

      assertEquals(result.kind, 'sent')
      assertSpyCalls(deps.repo.findStaleReferences, 0)
      assertSpyCalls(deps.repo.getUsers, 0)
      assertSpyCalls(deps.firebase.sendToFids, 0)
      assertSpyCalls(deps.oneSignal.createNotification, 0)
    })

    it('stores FIDs as stale when FCM says they are no longer registered', async () => {
      const deps = fakeDeps({
        users: async () => [],
        fcm: async () => ({
          successCount: 0,
          failureCount: 1,
          responses: [{ success: false, error: { code: 'messaging/installation-id-not-registered' } }],
        }),
      })

      await createPushService(deps).send(body([FID]))

      assertSpyCallArgs(deps.repo.storeStale, 0, [[FID]])
    })

    it('still returns the send result when storing stale FIDs fails', async () => {
      const deps = fakeDeps({
        fcm: async () => ({ successCount: 0, failureCount: 1, responses: [{ success: false, error: { code: 'messaging/installation-id-not-registered' } }] }),
        storeStale: () => Promise.reject(new RepositoryError('insert failed')),
      })

      const result = await createPushService(deps).send(body([FID]))

      assertEquals(result.kind, 'sent')
    })

    it('records OneSignal partial errors on the user records', async () => {
      const deps = fakeDeps({ refs: async () => [], createNotification: async () => ({ id: 'n', errors: ['invalid_aliases'] }) })

      const result = await createPushService(deps).send(body([USER_ID]))

      if (result.kind !== 'sent') throw new Error(`expected sent, got ${result.kind}`)
      assertEquals(result.records[0].errors, ['invalid_aliases'])
      assertEquals(result.records[0].isSuccess, undefined)
    })

    it('warns and records the errors when OneSignal creates no notification', async () => {
      // OneSignal answers 200 with an empty id when, e.g., none of the aliases have a subscription.
      const deps = fakeDeps({ refs: async () => [], createNotification: async () => ({ id: '', errors: ['All included players are not subscribed'] }) })

      const result = await createPushService(deps).send(body([USER_ID]))

      if (result.kind !== 'sent') throw new Error(`expected sent, got ${result.kind}`)
      assertEquals(result.records[0].errors, ['All included players are not subscribed'])
      assertEquals(result.records[0].isSuccess, undefined)
      const warn = console.warn as unknown as Stub
      assertSpyCalls(warn, 1)
      assertEquals(warn.calls[0].args, ['OneSignal notification was not sent:', ['All included players are not subscribed']])
    })

    it('marks users as failed when OneSignal returns no id and no errors', async () => {
      const deps = fakeDeps({ refs: async () => [], createNotification: async () => ({}) })

      const result = await createPushService(deps).send(body([USER_ID]))

      if (result.kind !== 'sent') throw new Error(`expected sent, got ${result.kind}`)
      assertEquals(result.records[0].errors, [ONESIGNAL_NOT_SENT])
      assertEquals(result.records[0].isSuccess, undefined) // nothing was sent, so not a success
      assertSpyCalls(console.warn as unknown as Stub, 1)
    })

    it('lets a non-repository error during matching propagate (the app turns it into 500)', async () => {
      // Only RepositoryError becomes lookup-failed; a bug or network error must not look like a DB answer.
      const deps = fakeDeps({ refs: () => Promise.reject(new TypeError('fetch failed')) })

      await assertRejects(() => createPushService(deps).send(body([FID, USER_ID])), TypeError, 'fetch failed')
      assertSpyCalls(deps.repo.getUsers, 0)
      assertSpyCalls(deps.firebase.sendToFids, 0)
      assertSpyCalls(deps.oneSignal.createNotification, 0)
    })

    it('records a OneSignal API error on the user records instead of failing', async () => {
      const details = { code: 400, body: 'bad' }
      const deps = fakeDeps({ refs: async () => [], createNotification: () => Promise.reject(new OneSignalApiError(400, details)) })

      const result = await createPushService(deps).send(body([USER_ID]))

      if (result.kind !== 'sent') throw new Error(`expected sent, got ${result.kind}`)
      assertEquals(result.records[0].errors, details)
    })

    it('lets unexpected Firebase and OneSignal errors propagate (the app turns them into 500)', async () => {
      await assertRejects(() => createPushService(fakeDeps({ fcm: () => Promise.reject(new Error('fcm down')) })).send(body([FID])), Error, 'fcm down')
      await assertRejects(
        () => createPushService(fakeDeps({ refs: async () => [], createNotification: () => Promise.reject(new TypeError('network down')) })).send(body([USER_ID])),
        TypeError,
        'network down'
      )
    })
  })

  describe('topics', () => {
    it('subscribeTopic sets the tag to "true"', async () => {
      const deps = fakeDeps()

      assertEquals(await createPushService(deps).subscribeTopic(USER_ID, 'news'), { ok: true })
      assertSpyCallArgs(deps.oneSignal.updateUserTags, 0, [USER_ID, { news: 'true' }])
    })

    it('unsubscribeTopic deletes the tag with ""', async () => {
      const deps = fakeDeps()

      assertEquals(await createPushService(deps).unsubscribeTopic(USER_ID, 'news'), { ok: true })
      assertSpyCallArgs(deps.oneSignal.updateUserTags, 0, [USER_ID, { news: '' }])
    })

    it('returns the error instead of throwing when OneSignal fails', async () => {
      const boom = new Error('boom')
      const result = await createPushService(fakeDeps({ updateUserTags: () => Promise.reject(boom) })).subscribeTopic(USER_ID, 'news')

      assertEquals(result, { ok: false, error: boom })
    })
  })
})
