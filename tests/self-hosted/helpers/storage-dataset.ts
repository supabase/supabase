import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import type { SupabaseClient } from '@supabase/supabase-js'
import { expect } from 'vitest'

import { gatewayFetch, publishableClient, secretClient } from './clients.ts'
import { psql } from './docker.ts'
import { addSecret, baseUrl, redact } from './env.ts'
import { dimensions, imageInfo } from './images.ts'
import { onCleanup, uniqueName, uniqueSqlName } from './names.ts'
import { need, testWhen } from './services.ts'
import {
  download,
  grayPng,
  MIB,
  randomPayload,
  refusal,
  removeBucket,
  removeBucketOnCleanup,
  s3Bytes,
  s3Client,
  sha256,
  storageStatus,
  textBytes,
  tusUpload,
} from './storage.ts'
import { createTestUser, removeUserOnCleanup, signedInClient, type TestUser } from './users.ts'

// A set of Storage data that is written at one time and read back at another:
// by the smoke tests within one run, and, with the state saved in between, by
// a later process, for example after an update of the stack.
// `seedStorage()` writes the data and returns what a reader has to know.
// `STORAGE_CHECKS` read it back, each as a test of its own. `removeStorage()`
// takes it away again.

export interface StoredObject {
  bucket: string
  path: string
  size: number
  sha256: string
}

/** What the seed wrote. Plain data: it can be saved as JSON and loaded by another process. */
export interface StorageState {
  buckets: {
    /** Public, takes files up to 1 MiB of the types PNG and plain text. */
    public: string
    private: string
  }
  users: {
    /** May read and write the folder of the private bucket that is named after their id. */
    owner: TestUser
    other: TestUser
  }
  /**
   * The policies on `storage.objects` that give a user their folder. Empty
   * when the seed ran without the Docker tier, which it needs to run SQL.
   */
  policies: string[]
  objects: {
    /** A small text file. */
    text: StoredObject
    /** Sent as a multipart form, into the owner's folder. */
    form: StoredObject
    /** 7 MiB, sent as a resumable upload in two chunks. */
    resumable: StoredObject
    /** Sent through the S3 protocol. */
    s3: StoredObject
    /** A PNG in the public bucket. */
    png: StoredObject
    /** Has spaces in its folder and file name. */
    spaces: StoredObject
    /** Three folders deep, written twice: the second upload replaced the first. */
    nested: StoredObject
  }
  /** Path and query of a signed URL for `objects.text`. Treat it as a secret. */
  signedUrlPath: string
  /** When the signed URL stops working, as an ISO date. The checks have to run before. */
  signedUrlExpiresAt: string
}

const PUBLIC_BUCKET_LIMIT = MIB
const PUBLIC_BUCKET_TYPES = ['image/png', 'text/plain']
const SIGNED_URL_SECONDS = 24 * 60 * 60

interface Upload {
  bucket: string
  path: string
  bytes: Uint8Array<ArrayBuffer>
  contentType: string
  /** Send the file as a multipart form, the way a browser sends a `File`. */
  asForm?: boolean
  upsert?: boolean
}

function stored(bucket: string, path: string, bytes: Uint8Array): StoredObject {
  return { bucket, path, size: bytes.length, sha256: sha256(bytes) }
}

async function upload(client: SupabaseClient, what: string, file: Upload): Promise<StoredObject> {
  const body = file.asForm ? new Blob([file.bytes], { type: file.contentType }) : file.bytes
  const { error } = await client.storage
    .from(file.bucket)
    .upload(file.path, body, { contentType: file.contentType, upsert: file.upsert ?? false })
  if (error) {
    const reason = `${storageStatus(error)} ${redact(error.message).slice(0, 200)}`
    throw new Error(`Seeding Storage: the upload of ${what} was refused: ${reason}`)
  }
  return stored(file.bucket, file.path, file.bytes)
}

function dropPolicies(policies: string[]): Promise<unknown> {
  const drops = policies.map((name) => `drop policy if exists ${name} on storage.objects;`)
  return psql(drops.join('\n'))
}

async function removeUser(id: string): Promise<void> {
  const { error } = await secretClient().auth.admin.deleteUser(id)
  if (error && error.status !== 404) throw new Error(error.message)
}

interface Created {
  buckets: string[]
  userIds: string[]
  policies: string[]
}

// Every part is attempted, so that one failed removal doesn't keep the others
// from running.
async function remove(created: Created): Promise<void> {
  const failures: string[] = []
  const attempt = async (what: string, run: () => Promise<unknown>) => {
    try {
      await run()
    } catch (error) {
      failures.push(`${what}: ${redact(String((error as Error).message)).slice(0, 200)}`)
    }
  }

  if (created.policies.length > 0) {
    await attempt('policies on storage.objects', () => dropPolicies(created.policies))
  }
  for (const bucket of created.buckets) {
    await attempt(`bucket ${bucket}`, () => removeBucket(bucket))
  }
  for (const id of created.userIds) {
    await attempt(`user ${id}`, () => removeUser(id))
  }
  if (failures.length > 0) {
    throw new Error(`Could not remove all of the Storage dataset:\n${failures.join('\n')}`)
  }
}

/**
 * Removes what `seedStorage()` created: the policies, both buckets with their
 * objects, both users. It needs nothing but the state, and the Docker tier
 * when the state has policies. It throws when something could not be removed.
 */
export function removeStorage(state: StorageState): Promise<void> {
  return remove({
    buckets: Object.values(state.buckets),
    userIds: [state.users.owner.id, state.users.other.id],
    policies: state.policies,
  })
}

async function seed(created: Created, keep: boolean): Promise<StorageState> {
  const buckets = { public: created.buckets[0], private: created.buckets[1] }
  const admin = secretClient()

  const owner = await createTestUser('owner', { keep: true })
  created.userIds.push(owner.id)
  if (!keep) removeUserOnCleanup(owner.id)
  const other = await createTestUser('other', { keep: true })
  created.userIds.push(other.id)
  if (!keep) removeUserOnCleanup(other.id)

  if (!keep) created.buckets.forEach(removeBucketOnCleanup)
  const publicBucket = await admin.storage.createBucket(buckets.public, {
    public: true,
    fileSizeLimit: PUBLIC_BUCKET_LIMIT,
    allowedMimeTypes: PUBLIC_BUCKET_TYPES,
  })
  const privateBucket = await admin.storage.createBucket(buckets.private, { public: false })
  for (const { error } of [publicBucket, privateBucket]) {
    if (error) {
      throw new Error(`Seeding Storage: creating a bucket was refused: ${storageStatus(error)}`)
    }
  }

  // The policies need SQL, and SQL needs the Docker tier. A seed without it
  // leaves them out and says so in the state.
  if (need.docker() === null) {
    // A user may read, add and replace files in the folder that is named
    // after their id, in this bucket only.
    const ownFolder = `bucket_id = '${buckets.private}' and (storage.foldername(name))[1] = (select auth.uid())::text`
    const policy = uniqueSqlName('folder')
    created.policies.push(`${policy}_read`, `${policy}_add`, `${policy}_replace`)
    if (!keep) onCleanup('policies on storage.objects', () => dropPolicies(created.policies))
    await psql(`
      create policy ${policy}_read on storage.objects for select to authenticated using (${ownFolder});
      create policy ${policy}_add on storage.objects for insert to authenticated with check (${ownFolder});
      create policy ${policy}_replace on storage.objects for update to authenticated using (${ownFolder});
    `)
  }
  const hasPolicies = created.policies.length > 0

  const stamp = new Date().toISOString()
  const resumable = randomPayload(7 * MIB)
  await tusUpload({ bucket: buckets.private, path: 'files/resumable.bin' }, resumable, 6 * MIB)

  const throughS3 = randomPayload(100 * 1024)
  const s3 = s3Client()
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: buckets.private,
        Key: 'files/through-s3.bin',
        Body: throughS3,
      })
    )
  } finally {
    s3.destroy()
  }

  const nested = { bucket: buckets.private, path: 'one/two/three/replaced.txt' }
  await upload(admin, 'a nested file', {
    ...nested,
    bytes: textBytes('the first version\n'),
    contentType: 'text/plain',
  })

  const objects: StorageState['objects'] = {
    text: await upload(admin, 'a text file', {
      bucket: buckets.private,
      path: 'files/note.txt',
      bytes: textBytes(`a note, written ${stamp}\n`),
      contentType: 'text/plain',
    }),
    // As the owner where the policies allow it, so the upload itself passes them.
    form: await upload(hasPolicies ? await signedInClient(owner) : admin, 'a multipart form', {
      bucket: buckets.private,
      path: `${owner.id}/sent-as-form.txt`,
      bytes: textBytes(`sent as a form, written ${stamp}\n`),
      contentType: 'text/plain',
      asForm: true,
    }),
    resumable: stored(buckets.private, 'files/resumable.bin', resumable),
    s3: stored(buckets.private, 'files/through-s3.bin', throughS3),
    png: await upload(admin, 'a PNG', {
      bucket: buckets.public,
      path: 'image.png',
      bytes: grayPng(64, 48),
      contentType: 'image/png',
    }),
    spaces: await upload(admin, 'a name with spaces', {
      bucket: buckets.private,
      path: 'folder with spaces/file with spaces.txt',
      bytes: textBytes(`spaces in the name, written ${stamp}\n`),
      contentType: 'text/plain',
    }),
    nested: await upload(admin, 'the second version of the nested file', {
      ...nested,
      bytes: textBytes(`the second version, written ${stamp}\n`),
      contentType: 'text/plain',
      upsert: true,
    }),
  }

  const signed = await admin.storage
    .from(objects.text.bucket)
    .createSignedUrl(objects.text.path, SIGNED_URL_SECONDS)
  if (signed.error) {
    throw new Error(`Seeding Storage: signing a URL was refused: ${storageStatus(signed.error)}`)
  }
  const signedUrl = signed.data.signedUrl
  addSecret(signedUrl)
  addSecret(new URL(signedUrl).searchParams.get('token') ?? '')
  if (!signedUrl.startsWith(`${baseUrl}/`)) {
    throw new Error('Seeding Storage: the signed URL is not under the base URL of the stack')
  }

  return {
    buckets,
    users: { owner, other },
    policies: created.policies,
    objects,
    signedUrlPath: signedUrl.slice(baseUrl.length),
    signedUrlExpiresAt: new Date(Date.now() + SIGNED_URL_SECONDS * 1000).toISOString(),
  }
}

/**
 * Writes the dataset: two users, a public and a private bucket, policies that
 * give a user a folder of the private bucket, files sent in every way Storage
 * takes them, and a signed URL that is valid for a day.
 *
 * The dataset is removed when the test file ends, also when the seed failed
 * halfway. With `keep` it stays, for a reader that runs later and then calls
 * `removeStorage()`. A seed with `keep` that fails removes what it had made.
 */
export async function seedStorage(options: { keep?: boolean } = {}): Promise<StorageState> {
  const keep = options.keep ?? false
  const created: Created = {
    buckets: [uniqueName('public'), uniqueName('private')],
    userIds: [],
    policies: [],
  }
  try {
    return await seed(created, keep)
  } catch (error) {
    // Without `keep` the removals are registered and run when the file ends.
    if (keep) await remove(created).catch(() => {})
    throw error
  }
}

function expectSame(bytes: Uint8Array, object: StoredObject): void {
  expect(bytes.length, `size of ${object.path}`).toBe(object.size)
  expect(sha256(bytes), `SHA-256 of ${object.path}`).toBe(object.sha256)
}

async function expectReadsBack(client: SupabaseClient, object: StoredObject): Promise<void> {
  expectSame(await download(client, object.bucket, object.path), object)
}

async function names(
  listing: PromiseLike<{ data: { name: string }[] | null; error: { message: string } | null }>
): Promise<string[]> {
  const { data, error } = await listing
  if (error) throw new Error(`Listing failed: ${redact(error.message)}`)
  return (data ?? []).map((entry) => entry.name)
}

export interface StorageCheck {
  name: string
  /**
   * What the check needs beyond the API: `sql` is the Docker tier of the
   * process that runs it, `policies` is a dataset that was seeded with them.
   * It is skipped without.
   */
  needs?: 'sql' | 'policies'
  run: (state: StorageState) => Promise<void>
}

/**
 * What has to hold for a seeded dataset, however much later and whatever
 * happened to the stack in between. A check leaves the dataset as it found
 * it, so the list can run more than once.
 */
export const STORAGE_CHECKS: StorageCheck[] = [
  {
    name: 'the text file reads back as it was written',
    run: (state) => expectReadsBack(secretClient(), state.objects.text),
  },
  {
    name: 'the file that was sent as a form reads back',
    run: (state) => expectReadsBack(secretClient(), state.objects.form),
  },
  {
    name: 'the resumable upload reads back as it was written',
    run: (state) => expectReadsBack(secretClient(), state.objects.resumable),
  },
  {
    name: 'the S3 upload reads back through the REST API',
    run: (state) => expectReadsBack(secretClient(), state.objects.s3),
  },
  {
    name: 'the S3 upload reads back through the S3 protocol',
    run: async (state) => {
      const s3 = s3Client()
      try {
        const { bucket, path } = state.objects.s3
        const output = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: path }))
        expectSame(await s3Bytes(output), state.objects.s3)
      } finally {
        s3.destroy()
      }
    },
  },
  {
    name: 'the PNG in the public bucket reads back without a key',
    run: async (state) => {
      const { bucket, path } = state.objects.png
      const response = await gatewayFetch(`/storage/v1/object/public/${bucket}/${path}`)
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toBe('image/png')
      expectSame(response.bytes, state.objects.png)
    },
  },
  {
    name: 'the PNG in the public bucket is resized on request',
    run: async (state) => {
      const { bucket, path } = state.objects.png
      const response = await gatewayFetch(
        `/storage/v1/render/image/public/${bucket}/${path}?width=40`
      )
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toBe('image/png')
      // The PNG is 64x48, so 40 wide is 30 high.
      const resized = imageInfo(response.bytes)
      expect(resized?.format).toBe('png')
      expect(dimensions(resized)).toBe('40x30')
    },
  },
  {
    name: 'the file with spaces in its name reads back',
    run: (state) => expectReadsBack(secretClient(), state.objects.spaces),
  },
  {
    name: 'the nested file reads back in its second version',
    run: (state) => expectReadsBack(secretClient(), state.objects.nested),
  },
  {
    name: 'the signed URL serves the text file without a key',
    run: async (state) => {
      addSecret(state.signedUrlPath)
      if (Date.now() >= Date.parse(state.signedUrlExpiresAt)) {
        throw new Error(
          `The signed URL of this dataset expired at ${state.signedUrlExpiresAt}. Seed a new dataset.`
        )
      }
      const response = await gatewayFetch(state.signedUrlPath)
      expect(response.status).toBe(200)
      expectSame(response.bytes, state.objects.text)
    },
  },
  {
    name: 'the owner reads the file in their folder',
    needs: 'policies',
    run: async (state) => {
      await expectReadsBack(await signedInClient(state.users.owner), state.objects.form)
    },
  },
  {
    name: "another user can't read a file in the owner's folder",
    needs: 'policies',
    run: async (state) => {
      const { bucket, path } = state.objects.form
      const client = await signedInClient(state.users.other)
      // Storage doesn't tell a file the user may not see from one that isn't there.
      expect(refusal(await client.storage.from(bucket).download(path))).toBe(404)
    },
  },
  {
    name: "another user can't write into the owner's folder",
    needs: 'policies',
    run: async (state) => {
      const client = await signedInClient(state.users.other)
      const written = await client.storage
        .from(state.buckets.private)
        .upload(`${state.users.owner.id}/${uniqueName('intruder')}.txt`, textBytes('x'), {
          contentType: 'text/plain',
        })
      expect(refusal(written)).toBe(403)
    },
  },
  {
    name: 'a client without a user sees nothing in the private bucket',
    run: async (state) => {
      const listing = publishableClient().storage.from(state.buckets.private).list('files')
      expect(await names(listing)).toEqual([])
    },
  },
  {
    name: 'listing the bucket shows its folders',
    run: async (state) => {
      const listing = secretClient().storage.from(state.buckets.private).list('')
      expect((await names(listing)).sort()).toEqual(
        ['files', 'folder with spaces', 'one', state.users.owner.id].sort()
      )
    },
  },
  {
    name: 'listing a folder shows the next folder',
    run: async (state) => {
      const listing = secretClient().storage.from(state.buckets.private).list('one/two')
      expect(await names(listing)).toEqual(['three'])
    },
  },
  {
    name: 'listing a folder shows its files',
    run: async (state) => {
      const listing = secretClient().storage.from(state.buckets.private).list('files')
      expect((await names(listing)).sort()).toEqual(['note.txt', 'resumable.bin', 'through-s3.bin'])
    },
  },
  {
    name: 'the second listing API finds the nested file',
    run: async (state) => {
      const { data, error } = await secretClient()
        .storage.from(state.buckets.private)
        .listV2({ prefix: 'one/two/three/', with_delimiter: true })
      expect(error === null ? null : redact(error.message)).toBeNull()
      expect((data?.objects ?? []).map((object) => object.name)).toEqual([
        state.objects.nested.path,
      ])
    },
  },
  {
    name: 'the database reports the size of the private bucket',
    needs: 'sql',
    run: async (state) => {
      const inBucket = Object.values(state.objects).filter(
        (object) => object.bucket === state.buckets.private
      )
      const size = await psql(
        `select size from storage.get_size_by_bucket() where bucket_id = '${state.buckets.private}';`
      )
      expect(Number(size)).toBe(inBucket.reduce((sum, object) => sum + object.size, 0))
    },
  },
  {
    name: 'the public bucket refuses a file over its size limit',
    run: async (state) => {
      const written = await secretClient()
        .storage.from(state.buckets.public)
        .upload(`${uniqueName('big')}.txt`, new Uint8Array(2 * PUBLIC_BUCKET_LIMIT), {
          contentType: 'text/plain',
        })
      expect(refusal(written)).toBe(413)
    },
  },
  {
    name: 'the public bucket refuses a file type it does not list',
    run: async (state) => {
      const written = await secretClient()
        .storage.from(state.buckets.public)
        .upload(`${uniqueName('archive')}.zip`, textBytes('not an archive'), {
          contentType: 'application/zip',
        })
      expect(refusal(written)).toBe(415)
    },
  },
  {
    name: 'the private bucket takes a new file and a second version of it',
    run: async (state) => {
      const bucket = secretClient().storage.from(state.buckets.private)
      const path = `incoming/${uniqueName('new')}.txt`
      const options = { contentType: 'text/plain' }

      expect(refusal(await bucket.upload(path, textBytes('first'), options))).toBeNull()
      const second = await bucket.upload(path, textBytes('second'), { ...options, upsert: true })
      expect(refusal(second)).toBeNull()
      const read = await download(secretClient(), state.buckets.private, path)
      expect(sha256(read)).toBe(sha256(textBytes('second')))

      // Gone again, so that the folders and the size of the bucket are as
      // seeded for the checks of a later run.
      expect(refusal(await bucket.remove([path]))).toBeNull()
    },
  },
]

const NO_POLICIES = 'the dataset has no policies: it was seeded without the Docker tier'

/**
 * Registers one test per check. `state` is called when a test runs, so a hook
 * can load or seed it first.
 */
export function testStorageChecks(state: () => StorageState): void {
  for (const check of STORAGE_CHECKS) {
    testWhen(...(check.needs === 'sql' ? [need.docker()] : []))(check.name, async ({ skip }) => {
      const dataset = state()
      // Known only now, from the state: the process that seeded may not be this one.
      if (check.needs === 'policies' && dataset.policies.length === 0) skip(NO_POLICIES)
      await check.run(dataset)
    })
  }
}
