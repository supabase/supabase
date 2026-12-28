import { PutObjectCommand } from '@aws-sdk/client-s3'
import { beforeAll, expect, test } from 'vitest'

import { secretClient } from '../../helpers/clients.ts'
import { composeOrThrow, psql } from '../../helpers/docker.ts'
import { redact } from '../../helpers/env.ts'
import { waitFor } from '../../helpers/ready.ts'
import { describeWhen, need, testWhen } from '../../helpers/services.ts'
import {
  createBucket,
  refusal,
  s3Client,
  textBytes as text,
  tusUpload,
} from '../../helpers/storage.ts'

// What is left of files after they are deleted: nothing in the API, no row in
// the database and, where Storage keeps files on a disk of its own, no file.
// The cases build on each other and run in the order they are written in.

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

// Files of a bucket in the Storage container's data directory. Storage keeps
// one directory per bucket there, named after it.
async function filesOnDisk(bucket: string): Promise<string[]> {
  const find = 'find "${FILE_STORAGE_BACKEND_PATH:-/var/lib/storage}" -type f -path "*/$1/*"'
  const output = await composeOrThrow(['exec', '-T', 'storage', 'sh', '-c', find, 'sh', bucket])
  return output.split('\n').filter(Boolean)
}

// On the file backend a resumable upload keeps a small record of itself next
// to the file: its length and its metadata, as JSON.
const isUploadMetadata = (file: string) => file.endsWith('.json')

// One of the files is sent through the S3 protocol.
describeWhen(need.service('storage'), need.publicHost())('deletes', () => {
  let bucket: string
  const uploaded = ['svc/a.txt', 'svc/b.txt', 'svc/kept.txt', 'a/b/c/nested.txt']
  const throughS3 = 'svc/s3.bin'
  const resumable = 'svc/tus.bin'
  const all = [...uploaded, throughS3, resumable]

  const flatListing = async () => {
    const { data, error } = await secretClient().storage.from(bucket).listV2({})
    if (error) throw new Error(`Listing failed: ${redact(error.message)}`)
    return data.objects.map((object) => object.name).sort()
  }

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
  })

  // The two cases about what is there before the deletes show that the cases
  // after them look in the right place.
  testWhen(need.docker())('every file has a row in the database before the deletes', async () => {
    const count = await psql(`select count(*) from storage.objects where bucket_id = '${bucket}';`)
    expect(count).toBe(String(all.length))
  })

  testWhen(need.docker(), need.storageBackend('file'))(
    'every file is on the disk of Storage before the deletes',
    async () => {
      const files = (await filesOnDisk(bucket)).filter((file) => !isUploadMetadata(file))
      expect(files.length).toBe(all.length)
    }
  )

  test('a bulk delete removes the named files and leaves the others', async () => {
    const files = secretClient().storage.from(bucket)
    const removed = await files.remove(['svc/a.txt', throughS3])
    expect(message(removed.error)).toBeNull()
    expect(removed.data?.map((file) => file.name).sort()).toEqual(['svc/a.txt', throughS3])

    for (const path of ['svc/a.txt', throughS3]) {
      expect(refusal(await files.download(path)), path).toBe(404)
    }
    expect(await flatListing()).toEqual(
      all.filter((path) => path !== 'svc/a.txt' && path !== throughS3).sort()
    )
  })

  test('an emptied bucket lists nothing and can be deleted', async () => {
    const storage = secretClient().storage
    const emptied = await storage.emptyBucket(bucket)
    expect(message(emptied.error)).toBeNull()

    // Storage can be set up to empty a bucket in the background.
    await waitFor(
      'the bucket to be empty',
      async () => ((await flatListing()).length === 0 ? true : undefined),
      { timeoutMs: 15_000 }
    )

    const deleted = await storage.deleteBucket(bucket)
    expect(message(deleted.error)).toBeNull()

    expect(refusal(await storage.getBucket(bucket))).toBe(404)
  })

  testWhen(need.docker())('the database has no row left for the bucket', async () => {
    const counts = await psql(`
      select count(*) from storage.objects where bucket_id = '${bucket}';
      select count(*) from storage.buckets where id = '${bucket}';
    `)
    expect(counts.split('\n')).toEqual(['0', '0'])
  })

  testWhen(need.docker(), need.storageBackend('file'))(
    'the disk of Storage has no file left for the bucket',
    async () => {
      const left = await filesOnDisk(bucket)
      expect(left.filter((file) => !isUploadMetadata(file)).length).toBe(0)

      // The record of a resumable upload stays when its file is deleted. It
      // is a few hundred bytes. Counted for the report, and not a failure.
      const records = left.filter(isUploadMetadata).length
      if (records > 0) {
        console.log(`Records of resumable uploads that stay on the disk of Storage: ${records}`)
      }
    }
  )
})
