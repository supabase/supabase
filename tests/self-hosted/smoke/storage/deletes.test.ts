import { PutObjectCommand } from '@aws-sdk/client-s3'
import { beforeAll, expect, test } from 'vitest'

import { secretClient } from '../../helpers/clients.ts'
import { psql } from '../../helpers/docker.ts'
import { redact } from '../../helpers/env.ts'
import { waitFor } from '../../helpers/ready.ts'
import { describeWhen, need } from '../../helpers/services.ts'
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

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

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

  test(
    'bulk delete preserves the other files, then emptying and deleting removes all traces',
    { timeout: 60_000 },
    async () => {
      const docker = need.docker() === null
      const onDisk = docker && need.storageBackend('file') === null
      // Establish that we are checking the right database and directory first.
      if (docker) {
        const count = await psql(
          `select count(*) from storage.objects where bucket_id = '${bucket}';`
        )
        expect(count).toBe(String(all.length))
      }
      if (onDisk) {
        const files = (await filesOnDisk(bucket)).filter((file) => !isUploadMetadata(file))
        expect(files.length).toBe(all.length)
      }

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

      if (!docker) return
      const counts = await psql(`
        select count(*) from storage.objects where bucket_id = '${bucket}';
        select count(*) from storage.buckets where id = '${bucket}';
      `)
      expect(counts.split('\n')).toEqual(['0', '0'])

      if (onDisk) {
        const left = await filesOnDisk(bucket)
        expect(left.filter((file) => !isUploadMetadata(file)).length).toBe(0)
      }
    }
  )
})
