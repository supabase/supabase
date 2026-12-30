import { beforeAll, expect, test } from 'vitest'

import {
  gatewayFetch,
  parseJson,
  secretClient,
  type GatewayResponse,
} from '../../helpers/clients.ts'
import { addSecret, baseUrl, redact } from '../../helpers/env.ts'
import { uniqueName } from '../../helpers/names.ts'
import { describeWhen, need } from '../../helpers/services.ts'
import { seedStorage, testStorageChecks, type StorageState } from '../../helpers/storage-dataset.ts'
import {
  createBucket,
  MIB,
  randomPayload,
  refusal,
  removeBucketOnCleanup,
  sha256,
} from '../../helpers/storage.ts'

// Storage through its REST API, the way an app uses it with supabase-js.

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

// Storage's own "there is no such file for you": HTTP 400 with its status 404
// in the body. A gateway that can't reach Storage answers differently.
function expectNotFound(response: GatewayResponse): void {
  expect(response.status).toBe(400)
  expect(parseJson<{ statusCode?: string }>(response).statusCode).toBe('404')
}

describeWhen(need.service('storage'))('buckets and objects', () => {
  test('a bucket is created, found and deleted', async () => {
    const storage = secretClient().storage
    const name = uniqueName('lifecycle')
    removeBucketOnCleanup(name)

    const created = await storage.createBucket(name, { public: false })
    expect(message(created.error)).toBeNull()

    const found = await storage.getBucket(name)
    expect(message(found.error)).toBeNull()
    expect(found.data?.public).toBe(false)

    const deleted = await storage.deleteBucket(name)
    expect(message(deleted.error)).toBeNull()

    expect(refusal(await storage.getBucket(name))).toBe(404)
  })

  // Above the size where Studio and other clients switch to resumable
  // uploads, and still one request here.
  test('a 7 MiB file is uploaded in one request and downloaded unchanged', async () => {
    const bucket = await createBucket('large', { public: true })
    const bytes = randomPayload(7 * MIB)

    const uploaded = await secretClient()
      .storage.from(bucket)
      .upload('large.bin', bytes, { contentType: 'application/octet-stream' })
    expect(message(uploaded.error)).toBeNull()

    const response = await gatewayFetch(`/storage/v1/object/public/${bucket}/large.bin`)
    expect(response.status).toBe(200)
    expect(response.bytes.length).toBe(bytes.length)
    expect(sha256(response.bytes)).toBe(sha256(bytes))
  })

  test('a signed URL serves a private file without a key, and a deleted file is gone', async () => {
    const bucket = await createBucket('signed')
    const files = secretClient().storage.from(bucket)
    const content = 'served through a signed URL'

    const uploaded = await files.upload('note.txt', content, { contentType: 'text/plain' })
    expect(message(uploaded.error)).toBeNull()

    const signed = await files.createSignedUrl('note.txt', 600)
    expect(message(signed.error)).toBeNull()
    const signedUrl = signed.data?.signedUrl ?? ''
    addSecret(signedUrl)
    // Compared as a boolean: the URL carries a token.
    expect(signedUrl.startsWith(`${baseUrl}/storage/v1/object/sign/${bucket}/note.txt?`)).toBe(true)

    const path = signedUrl.slice(baseUrl.length)
    const served = await gatewayFetch(path)
    expect(served.status).toBe(200)
    expect(served.body).toBe(content)

    // The bucket is private: the route for public files doesn't know it.
    expectNotFound(await gatewayFetch(`/storage/v1/object/public/${bucket}/note.txt`))

    const removed = await files.remove(['note.txt'])
    expect(message(removed.error)).toBeNull()
    expect(removed.data?.map((file) => file.name)).toEqual(['note.txt'])

    expectNotFound(await gatewayFetch(path))
  })
})

// Users, policies, buckets with limits and files sent in every way Storage
// takes them are written once, then read back check by check. The seed and
// the checks are shared code, so that the same data can also be written by
// one process and read back by a later one.
// One of the files is sent through the S3 protocol.
describeWhen(need.service('storage'), need.publicHost())('a dataset, written and read back', () => {
  let state: StorageState

  beforeAll(async () => {
    // Through JSON and back, because that is how a later process would get
    // the state: the checks must not need anything that JSON drops.
    state = JSON.parse(JSON.stringify(await seedStorage()))
  }, 120_000)

  testStorageChecks(() => state)
})
