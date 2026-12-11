import { assertEquals, assertInstanceOf, assertRejects } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCalls, spy } from 'jsr:@std/testing/mock'
import Onesignal from 'npm:@onesignal/node-onesignal'
import { createOneSignalClient, type OneSignalApi } from '../../../../_shared/push/adapters/onesignal.ts'
import type { OneSignalNotification } from '../../../../_shared/push/logic.ts'
import { OneSignalApiError } from '../../../../_shared/push/ports.ts'

// The adapter takes the SDK api as a parameter, so a plain object stands in for OneSignal.

const fakeApi = (impl: Partial<Record<keyof OneSignalApi, (...args: any[]) => Promise<unknown>>> = {}) => {
  const api = {
    createNotification: spy(impl.createNotification ?? (() => Promise.resolve({ id: 'notif-1' }))),
    updateUser: spy(impl.updateUser ?? (() => Promise.resolve({}))),
  }
  return api as typeof api & OneSignalApi
}

const notification: OneSignalNotification = {
  target_channel: 'push',
  contents: { en: 'body' },
  idempotency_key: 'key-1',
  include_aliases: { external_id: ['user-1'] },
}

const apiException = () => new Onesignal.ApiException(400, 'Bad Request', { errors: ['invalid'] }, {})

describe('OneSignalClient', () => {
  it('createNotification sends an SDK Notification with app_id added', async () => {
    const api = fakeApi()

    assertEquals(await createOneSignalClient(api, 'app-1').createNotification(notification), { id: 'notif-1' })

    assertSpyCalls(api.createNotification, 1)
    const sent = api.createNotification.calls[0].args[0]
    assertInstanceOf(sent, Onesignal.Notification)
    assertEquals(sent.app_id, 'app-1')
    assertEquals(sent.include_aliases, { external_id: ['user-1'] })
    assertEquals(sent.idempotency_key, 'key-1')
  })

  it('updateUserTags updates the user by external_id', async () => {
    const api = fakeApi()

    await createOneSignalClient(api, 'app-1').updateUserTags('user-1', { news: 'true' })

    assertSpyCalls(api.updateUser, 1)
    const [appId, aliasLabel, aliasId, request] = api.updateUser.calls[0].args
    assertEquals([appId, aliasLabel, aliasId], ['app-1', 'external_id', 'user-1'])
    assertEquals(request.properties, { tags: { news: 'true' } })
  })

  it('converts SDK ApiException to OneSignalApiError, keeping the original as details', async () => {
    const original = apiException()
    const client = createOneSignalClient(fakeApi({ createNotification: () => Promise.reject(original) }), 'app-1')

    const err = await assertRejects(() => client.createNotification(notification), OneSignalApiError)
    assertEquals(err.status, 400)
    assertEquals(err.details, original)
  })

  it('rethrows non-API errors unchanged', async () => {
    const network = new TypeError('network down')
    const client = createOneSignalClient(fakeApi({ updateUser: () => Promise.reject(network) }), 'app-1')

    const err = await assertRejects(() => client.updateUserTags('user-1', { news: '' }))
    assertEquals(err, network)
  })
})
