import { afterAll, beforeAll, expect, test } from 'vitest'

import { secretClient } from '../helpers/clients.ts'
import { psql } from '../helpers/docker.ts'
import { redact } from '../helpers/env.ts'
import { waitFor } from '../helpers/ready.ts'
import { describeWhen, need, testWhen } from '../helpers/services.ts'
import { removeStorage, type StorageState } from '../helpers/storage-dataset.ts'
import { filesOnDisk, isUploadMetadata, refusal } from '../helpers/storage.ts'
import { loadStorageState, removeStorageState } from '../helpers/upgrade-state.ts'

// The last step of an upgrade test: delete what upgrade/seed wrote, and see that
// data from before an update can be deleted completely. The cases build on each
// other and run in the order they are written in.

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

describeWhen(
  need.service('storage'),
  need.publicHost(),
  need.stateDir()
)('upgrade: cleanup', () => {
  let state: StorageState
  const buckets = () => [state.buckets.public, state.buckets.private]

  beforeAll(() => {
    state = loadStorageState()
  })

  // Also after a failed case: the policies and users, and whatever is left of
  // the buckets. The state stays when something could not be removed.
  afterAll(async () => {
    if (!state) return
    await removeStorage(state)
    removeStorageState()
  }, 60_000)

  test('a bulk delete removes files from before', async () => {
    const files = secretClient().storage.from(state.buckets.private)
    const paths = [state.objects.text.path, state.objects.s3.path]
    const removed = await files.remove(paths)
    expect(message(removed.error)).toBeNull()
    expect(removed.data?.map((file) => file.name).sort()).toEqual([...paths].sort())
    for (const path of paths) {
      expect(refusal(await files.download(path)), path).toBe(404)
    }
  })

  test('the buckets can be emptied and deleted', async () => {
    const storage = secretClient().storage
    for (const bucket of buckets()) {
      const emptied = await storage.emptyBucket(bucket)
      expect(message(emptied.error)).toBeNull()
      // Storage can be set up to empty a bucket in the background.
      await waitFor(
        'the bucket to be empty',
        async () => {
          const { data, error } = await storage.from(bucket).listV2({})
          if (error) throw new Error(`Listing failed: ${redact(error.message)}`)
          return data.objects.length === 0 ? true : undefined
        },
        { timeoutMs: 15_000 }
      )
      const deleted = await storage.deleteBucket(bucket)
      expect(message(deleted.error)).toBeNull()
      expect(refusal(await storage.getBucket(bucket))).toBe(404)
    }
  })

  testWhen(need.docker())('the database has no row left for the buckets', async () => {
    const list = buckets()
      .map((bucket) => `'${bucket}'`)
      .join(', ')
    const counts = await psql(`
      select count(*) from storage.objects where bucket_id in (${list});
      select count(*) from storage.buckets where id in (${list});
    `)
    expect(counts.split('\n')).toEqual(['0', '0'])
  })

  testWhen(need.docker(), need.storageBackend('file'))(
    'the disk of Storage has no file left for the buckets',
    async () => {
      for (const bucket of buckets()) {
        const left = await filesOnDisk(bucket)
        expect(left.filter((file) => !isUploadMetadata(file)).length).toBe(0)
      }
    }
  )
})
