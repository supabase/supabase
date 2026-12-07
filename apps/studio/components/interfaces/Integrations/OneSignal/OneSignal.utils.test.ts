import { describe, expect, it } from 'vitest';



import { getOneSignalSecrets, getServiceAccountError, hasFirebaseServiceAccount, isOneSignalInstalled, ONESIGNAL_SECRET_NAMES } from './OneSignal.utils';


const appId = { name: ONESIGNAL_SECRET_NAMES.appId }
const apiKey = { name: ONESIGNAL_SECRET_NAMES.apiKey }
const serviceAccount = { name: ONESIGNAL_SECRET_NAMES.firebaseServiceAccount }

describe('isOneSignalInstalled', () => {
  it('returns true once the app ID and API key exist, without the Firebase service account', () => {
    expect(isOneSignalInstalled([appId, apiKey, { name: 'unrelated' }])).toBe(true)
  })

  it('returns false when the API key is missing', () => {
    expect(isOneSignalInstalled([appId, serviceAccount])).toBe(false)
  })

  it('returns false when there are no secrets', () => {
    expect(isOneSignalInstalled([])).toBe(false)
  })
})

describe('hasFirebaseServiceAccount', () => {
  it('reports whether the optional service account is saved', () => {
    expect(hasFirebaseServiceAccount([appId, apiKey, serviceAccount])).toBe(true)
    expect(hasFirebaseServiceAccount([appId, apiKey])).toBe(false)
  })
})

describe('getOneSignalSecrets', () => {
  it('returns all three OneSignal secrets and nothing else', () => {
    expect(
      getOneSignalSecrets([appId, apiKey, serviceAccount, { name: 'Not_a_one_signal_secret' }])
    ).toEqual([appId, apiKey, serviceAccount])
  })

  it('returns a partial set left by a failed save', () => {
    expect(getOneSignalSecrets([appId]))
      .toEqual([appId])
  })

  it('returns a partial set left by a failed save', () => {
    expect(getOneSignalSecrets([apiKey]))
      .toEqual([apiKey])
  })

  it('returns a partial set left by a failed save', () => {
    expect(getOneSignalSecrets([serviceAccount]))
      .toEqual([serviceAccount])
  })
})

describe('getServiceAccountError', () => {
  const valid = {
    type: 'service_account',
    project_id: 'my-project',
    client_email: 'push@my-project.iam.gserviceaccount.com',
    private_key: '-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----\n',
  }

  it('accepts a service account key file', () => {
    expect(getServiceAccountError(JSON.stringify(valid))).toBeUndefined()
  })

  it('rejects text that is not JSON, or JSON that is not an object', () => {
    expect(getServiceAccountError('{ "type": ')).toBe('Paste the full service account JSON file')
    expect(getServiceAccountError('"just a string"')).toBe(
      'Paste the full service account JSON file'
    )
  })

  it('rejects other Google credential types', () => {
    expect(getServiceAccountError(JSON.stringify({ ...valid, type: 'authorized_user' }))).toMatch(
      /service_account/
    )
  })

  it('names the missing fields', () => {
    const { private_key, client_email, ...partial } = valid
    expect(getServiceAccountError(JSON.stringify(partial))).toBe(
      'Missing client_email, private_key'
    )
  })
})
