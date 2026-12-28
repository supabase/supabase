import { waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getAllItemsAlongFolder,
  moveObjectsWithRetry,
  validateParentFolderEmpty,
} from './storageExplorerBulk.utils'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'

describe('getAllItemsAlongFolder', () => {
  it('follows cursor pages and recurses into subfolders, dropping full paths to bare names', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const { prefix, cursor } = (await request.json()) as { prefix: string; cursor?: string }
        if (prefix === 'root/') {
          if (!cursor) {
            return HttpResponse.json<StorageObjectsPage>({
              folders: [{ name: 'root/inner/' }],
              objects: [
                {
                  id: 'f1',
                  name: 'root/a.png',
                  created_at: '2024-01-01T00:00:00Z',
                  updated_at: '2024-01-01T00:00:00Z',
                  last_accessed_at: '2024-01-01T00:00:00Z',
                  metadata: null,
                },
              ],
              hasNext: true,
              nextCursor: 'page-2',
            })
          }
          return HttpResponse.json<StorageObjectsPage>({
            folders: [],
            objects: [
              {
                id: 'f2',
                name: 'root/b.png',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
                last_accessed_at: '2024-01-01T00:00:00Z',
                metadata: null,
              },
            ],
            hasNext: false,
          })
        }
        if (prefix === 'root/inner/') {
          return HttpResponse.json<StorageObjectsPage>({
            folders: [],
            objects: [
              {
                id: 'f3',
                name: 'root/inner/c.png',
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-01-01T00:00:00Z',
                last_accessed_at: '2024-01-01T00:00:00Z',
                metadata: null,
              },
            ],
            hasNext: false,
          })
        }
        return HttpResponse.json<StorageObjectsPage>({ folders: [], objects: [], hasNext: false })
      },
    })

    const items = await getAllItemsAlongFolder({
      projectRef: 'test-ref',
      bucketId: 'bucket-a',
      folderPath: 'root',
    })

    expect(
      items
        .map((item) => ({ name: item.name, prefix: item.prefix }))
        .sort((a, b) => a.name.localeCompare(b.name))
    ).toEqual([
      { name: 'a.png', prefix: 'root' },
      { name: 'b.png', prefix: 'root' },
      { name: 'c.png', prefix: 'root/inner' },
    ])
  })

  // Folder delete and rename act on this list, so a partial one would be reported as success
  it.each([
    ['missing', undefined],
    ['unchanged', 'page-2'],
  ])('fails when there are more pages but the next cursor is %s', async (_, nextCursor) => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: () =>
        HttpResponse.json<StorageObjectsPage>({
          folders: [],
          objects: [],
          hasNext: true,
          nextCursor,
        }),
    })

    await expect(
      getAllItemsAlongFolder({ projectRef: 'test-ref', bucketId: 'bucket-a', folderPath: 'root' })
    ).rejects.toThrow('Failed to retrieve all files within folder')
  })
})

describe('moveObjectsWithRetry', () => {
  const MOVES = [
    { from: 'old/a.png', to: 'new/a.png' },
    { from: 'old/b.png', to: 'new/b.png' },
  ]

  const run = () =>
    moveObjectsWithRetry({
      projectRef: 'test-ref',
      bucketId: 'bucket-a',
      moves: MOVES,
      toastId: 'rename-toast',
      message: 'Renaming folder to new',
    })

  const mockMove = (statuses: number[]) => {
    const attempts: { from: string; to: string }[] = []
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/move',
      response: async ({ request }) => {
        attempts.push((await request.json()) as { from: string; to: string })
        const status = statuses.shift() ?? 200
        return status === 200
          ? HttpResponse.json({ message: 'Successfully moved' })
          : HttpResponse.json({ message: 'Move failed' }, { status })
      },
    })
    return attempts
  }

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('moves every object and reports no failures', async () => {
    const attempts = mockMove([])

    await expect(run()).resolves.toEqual({ failedFiles: 0 })
    expect(attempts).toEqual(MOVES)
  })

  it.each([
    ['a rate limit', 429, 60_000],
    ['any other error', 500, 5_000],
  ])('waits before retrying a move after %s', async (_, status, waitMs) => {
    const attempts = mockMove([status])

    const result = run()
    await waitFor(() => expect(attempts).toHaveLength(1))

    await vi.advanceTimersByTimeAsync(waitMs - 1000)
    expect(attempts).toHaveLength(1)

    await vi.advanceTimersByTimeAsync(1000)
    await expect(result).resolves.toEqual({ failedFiles: 0 })
    expect(attempts).toEqual([MOVES[0], MOVES[0], MOVES[1]])
  })

  it('counts an object as failed after three attempts and carries on with the rest', async () => {
    const attempts = mockMove([500, 500, 500])

    const result = run()
    await waitFor(() => expect(attempts).toHaveLength(1))
    await vi.advanceTimersByTimeAsync(5_000)
    await waitFor(() => expect(attempts).toHaveLength(2))
    await vi.advanceTimersByTimeAsync(5_000)

    await expect(result).resolves.toEqual({ failedFiles: 1 })
    expect(attempts).toEqual([MOVES[0], MOVES[0], MOVES[0], MOVES[1]])
  })
})

describe('validateParentFolderEmpty', () => {
  const CLIENT_ENDPOINT = 'https://test-ref.storage.test'
  let uploads: string[]

  const run = () =>
    validateParentFolderEmpty({
      projectRef: 'test-ref',
      bucket: { id: 'bucket-a', name: 'bucket-a' },
      clientEndpoint: CLIENT_ENDPOINT,
      parentFolderPrefix: 'docs',
    })

  beforeEach(() => {
    uploads = []
    addAPIMock({
      method: 'post',
      path: '/platform/projects/:ref/api-keys/temporary',
      response: { api_key: 'temporary-key' },
    })
    mswServer.use(
      http.post(`${CLIENT_ENDPOINT}/storage/v1/object/bucket-a/*`, ({ request }) => {
        uploads.push(new URL(request.url).pathname)
        return HttpResponse.json({})
      })
    )
  })

  it.each([
    ['is left empty', [], ['/storage/v1/object/bucket-a/docs/.emptyFolderPlaceholder']],
    ['still has a subfolder', [{ name: 'docs/inner/' }], []],
  ])('reinstates the placeholder only if the folder %s', async (_, folders, expected) => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: () =>
        HttpResponse.json<StorageObjectsPage>({ folders, objects: [], hasNext: false }),
    })

    await run()

    expect(uploads).toEqual(expected)
  })

  // The delete it follows has already succeeded
  it('does not reject when the folder cannot be listed', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Listing failed' }, { status: 400 }),
    })

    await expect(run()).resolves.toBeUndefined()
    expect(uploads).toEqual([])
  })
})
