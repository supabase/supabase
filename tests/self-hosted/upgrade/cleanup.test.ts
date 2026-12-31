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
// data from before an update can be deleted completely.
//
// The deletes run once, before the cases, and keep what they saw. Each case
// checks one part of that, so a case also holds when it runs alone, and one
// that this config can't check is reported as skipped.

const message = (error: { message: string } | null) => (error ? redact(error.message) : null)

describeWhen(
  need.service('storage'),
  need.publicHost(),
  need.stateDir()
)('upgrade: cleanup', () => {
  let state: StorageState
  const buckets = () => [state.buckets.public, state.buckets.private]

  const bulk = () => [state.objects.text.path, state.objects.s3.path].sort()

  async function deleteInSteps() {
    const storage = secretClient().storage
    const files = storage.from(state.buckets.private)

    const removed = await files.remove(bulk())
    const downloads: (number | null)[] = []
    for (const path of bulk()) downloads.push(refusal(await files.download(path)))
    const bulkDelete = {
      error: message(removed.error),
      names: removed.data?.map((file) => file.name).sort(),
      downloads,
    }

    const bucketDeletes = []
    for (const bucket of buckets()) {
      const emptied = message((await storage.emptyBucket(bucket)).error)
      // Storage can be set up to empty a bucket in the background.
      const listsNothing = await waitFor(
        'the bucket to be empty',
        async () => {
          const { data, error } = await storage.from(bucket).listV2({})
          if (error) throw new Error(`Listing failed: ${redact(error.message)}`)
          return data.objects.length === 0 ? true : undefined
        },
        { timeoutMs: 15_000 }
      ).then(
        () => true,
        () => false
      )
      const deleted = message((await storage.deleteBucket(bucket)).error)
      const lookup = refusal(await storage.getBucket(bucket))
      bucketDeletes.push({ emptied, listsNothing, deleted, lookup })
    }

    // `null` where the run can't look: without the Docker tier, and for the
    // files where Storage keeps none on a disk of its own.
    let rows: string[] | null = null
    let filesLeft: number[] | null = null
    if (need.docker() === null) {
      const list = buckets()
        .map((bucket) => `'${bucket}'`)
        .join(', ')
      rows = (
        await psql(`
          select count(*) from storage.objects where bucket_id in (${list});
          select count(*) from storage.buckets where id in (${list});
        `)
      ).split('\n')
      if (need.storageBackend('file') === null) {
        filesLeft = []
        for (const bucket of buckets()) {
          const left = await filesOnDisk(bucket)
          filesLeft.push(left.filter((file) => !isUploadMetadata(file)).length)
        }
      }
    }

    return { bulkDelete, bucketDeletes, rows, filesLeft }
  }
  let seen: Awaited<ReturnType<typeof deleteInSteps>>

  beforeAll(async () => {
    state = loadStorageState()
    seen = await deleteInSteps()
  }, 90_000)

  // Also after a failed case: the policies and users, and whatever is left of
  // the buckets. The state stays when something could not be removed.
  afterAll(async () => {
    if (!state) return
    await removeStorage(state)
    removeStorageState()
  }, 60_000)

  test('a bulk delete removes files from before', () => {
    expect(seen.bulkDelete).toEqual({ error: null, names: bulk(), downloads: [404, 404] })
  })

  test('the buckets can be emptied and deleted', () => {
    const done = { emptied: null, listsNothing: true, deleted: null, lookup: 404 }
    expect(seen.bucketDeletes).toEqual([done, done])
  })

  testWhen(need.docker())('the database has no row left for the buckets', () => {
    expect(seen.rows).toEqual(['0', '0'])
  })

  testWhen(need.docker(), need.storageBackend('file'))(
    'the disk of Storage has no file left for the buckets',
    () => {
      expect(seen.filesLeft).toEqual([0, 0])
    }
  )
})
