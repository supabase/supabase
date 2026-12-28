import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { pollUntilBucketEmpty } from './bucket-util'
import type { components } from '@/data/api'
import { addAPIMock } from '@/tests/lib/msw'

type ListPage = components['schemas']['StorageListResponseV2_Output']

const EMPTY_PAGE: ListPage = { folders: [], objects: [], hasNext: false }
const FOLDER_ONLY_PAGE: ListPage = { folders: [{ name: 'photos/' }], objects: [], hasNext: false }

/** Mocks list-v2 to answer each poll with the next page, repeating the last one */
const mockListPages = (pages: ListPage[]) => {
  const prefixes: string[] = []
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: async ({ request }) => {
      const body = (await request.json()) as { prefix: string }
      prefixes.push(body.prefix)
      return HttpResponse.json(pages[Math.min(prefixes.length - 1, pages.length - 1)])
    },
  })
  return prefixes
}

describe('pollUntilBucketEmpty', () => {
  it('keeps polling while only folders remain at the bucket root', async () => {
    const prefixes = mockListPages([FOLDER_ONLY_PAGE, EMPTY_PAGE])

    await pollUntilBucketEmpty({ projectRef: 'default', bucketId: 'avatars', intervalMs: 0 })

    expect(prefixes).toEqual(['', ''])
  })

  it('throws once the bucket still has entries after the last attempt', async () => {
    mockListPages([FOLDER_ONLY_PAGE])

    await expect(
      pollUntilBucketEmpty({
        projectRef: 'default',
        bucketId: 'avatars',
        intervalMs: 0,
        maxAttempts: 2,
      })
    ).rejects.toThrow('Failed to empty bucket')
  })
})
