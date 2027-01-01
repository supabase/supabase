import Onesignal from 'npm:@onesignal/node-onesignal'
import { type OneSignalClient, OneSignalApiError } from '../ports.ts'

/** The two SDK calls this adapter uses; a real Onesignal.DefaultApi satisfies it. */
export type OneSignalApi = Pick<Onesignal.DefaultApi, 'createNotification' | 'updateUser'>

/** Builds the SDK client. Kept separate so the adapter can be tested with a fake api. */
export const createOneSignalApi = (restApiKey: string): OneSignalApi =>
  new Onesignal.DefaultApi(Onesignal.createConfiguration({ restApiKey }))

/** Converts SDK HTTP errors to OneSignalApiError; anything else is rethrown unchanged. */
const translateErrors = async <T>(call: () => Promise<T>): Promise<T> => {
  try {
    return await call()
  } catch (e) {
    if (e instanceof Onesignal.ApiException) throw new OneSignalApiError(e.code, e)
    throw e
  }
}

/** OneSignalClient for one app. Adds app_id and converts to the SDK's model classes. */
export const createOneSignalClient = (api: OneSignalApi, appId: string): OneSignalClient => ({
  createNotification: (notification) =>
    translateErrors(() =>
      api.createNotification(Object.assign(new Onesignal.Notification(), notification, { app_id: appId }))
    ),

  async updateUserTags(externalId, tags) {
    const request = new Onesignal.UpdateUserRequest()
    request.properties = { tags } // merges with existing tags; "" deletes a tag
    await translateErrors(() => api.updateUser(appId, 'external_id', externalId, request))
  },
})
