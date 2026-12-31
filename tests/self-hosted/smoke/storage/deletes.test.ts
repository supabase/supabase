import { PutObjectCommand } from '@aws-sdk/client-s3'
import { beforeAll, expect, test } from 'vitest'

import { secretClient } from '../../helpers/clients.ts'
import { psql } from '../../helpers/docker.ts'
import { redact } from '../../helpers/env.ts'
import { waitFor } from '../../helpers/ready.ts'
import { describeWhen, need, testWhen } from '../../helpers/services.ts'
import {
  createBucket,
  filesOnDisk,
  isUploadMetadata,
  refusal,
  s3Client,
  textBytes as text,
  tusUpload,
} from '../../helpers/storage.ts'

// What is left of files after they are deleted: nothing in the API, no row in
// the database and, where Storage keeps files on a disk of its own, no file.
//
// The deletes run once, before the cases, and keep what they saw. Each case
// checks one part of that, so a case also holds when it runs alone, and one
// that this config can't check is reported as skipped.

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

// One of the files is sent through the S3 protocol.
describeWhen(need.service('storage'), need.publicHost())('deletes', () => {
  let bucket: string
  const uploaded = ['svc/a.txt', 'svc/b.txt', 'svc/kept.txt', 'a/b/c/nested.txt']
  const throughS3 = 'svc/s3.bin'
  const resumable = 'svc/tus.bin'
  const all = [...uploaded, throughS3, resumable]
  const bulk = ['svc/a.txt', throughS3]

  const flatListing = async () => {
    const { data, error } = await secretClient().storage.from(bucket).listV2({})
    if (error) throw new Error(`Listing failed: ${redact(error.message)}`)
    return data.objects.map((object) => object.name).sort()
  }

  // The rows of the bucket's files and of the bucket itself. `null` without
  // the Docker tier, which the cases for it require.
  const rowsInDatabase = async () =>
    need.docker() === null
      ? (
          await psql(`
            select count(*) from storage.objects where bucket_id = '${bucket}';
            select count(*) from storage.buckets where id = '${bucket}';
          `)
        ).split('\n')
      : null

  // `null` where Storage keeps no files on a disk of its own, or without the
  // Docker tier.
  const filesOnOwnDisk = async () =>
    need.docker() === null && need.storageBackend('file') === null
      ? (await filesOnDisk(bucket)).filter((file) => !isUploadMetadata(file)).length
      : null

  async function deleteInSteps() {
    const storage = secretClient().storage
    const files = storage.from(bucket)
    const before = { rows: await rowsInDatabase(), files: await filesOnOwnDisk() }

    const removed = await files.remove(bulk)
    const downloads: (number | null)[] = []
    for (const path of bulk) downloads.push(refusal(await files.download(path)))
    const bulkDelete = {
      error: message(removed.error),
      names: removed.data?.map((file) => file.name).sort(),
      downloads,
      listing: await flatListing(),
    }

    const emptied = message((await storage.emptyBucket(bucket)).error)
    // Storage can be set up to empty a bucket in the background.
    const listsNothing = await waitFor(
      'the bucket to be empty',
      async () => ((await flatListing()).length === 0 ? true : undefined),
      { timeoutMs: 15_000 }
    ).then(
      () => true,
      () => false
    )
    const deleted = message((await storage.deleteBucket(bucket)).error)
    const lookup = refusal(await storage.getBucket(bucket))

    return {
      before,
      bulkDelete,
      bucketDelete: { emptied, listsNothing, deleted, lookup },
      after: { rows: await rowsInDatabase(), files: await filesOnOwnDisk() },
    }
  }
  let seen: Awaited<ReturnType<typeof deleteInSteps>>

  beforeAll(async () => {
    bucket = await createBucket('deletes')
    const files = secretClient().storage.from(bucket)
    for (const path of uploaded) {
      const { error } = await files.upload(path, text(path), { contentType: 'text/plain' })
      expect(message(error), `upload of ${path}`).toBeNull()
    }
    const s3 = s3Client()
    try {
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: throughS3, Body: text(throughS3) }))
    } finally {
      s3.destroy()
    }
    await tusUpload({ bucket, path: resumable }, text(resumable), 1024)

    seen = await deleteInSteps()
  }, 90_000)

  // The two cases about what is there before the deletes show that the cases
  // after them look in the right place.
  testWhen(need.docker())('every file has a row in the database before the deletes', () => {
    expect(seen.before.rows).toEqual([String(all.length), '1'])
  })

  testWhen(need.docker(), need.storageBackend('file'))(
    'every file is on the disk of Storage before the deletes',
    () => {
      expect(seen.before.files).toBe(all.length)
    }
  )

  test('a bulk delete removes the named files and leaves the others', () => {
    expect(seen.bulkDelete.error).toBeNull()
    expect(seen.bulkDelete.names).toEqual([...bulk].sort())
    expect(seen.bulkDelete.downloads).toEqual([404, 404])
    expect(seen.bulkDelete.listing).toEqual(all.filter((path) => !bulk.includes(path)).sort())
  })

  test('an emptied bucket lists nothing and can be deleted', () => {
    expect(seen.bucketDelete).toEqual({
      emptied: null,
      listsNothing: true,
      deleted: null,
      lookup: 404,
    })
  })

  testWhen(need.docker())('the database has no row left for the bucket', () => {
    expect(seen.after.rows).toEqual(['0', '0'])
  })

  testWhen(need.docker(), need.storageBackend('file'))(
    'the disk of Storage has no file left for the bucket',
    () => {
      expect(seen.after.files).toBe(0)
    }
  )
})
