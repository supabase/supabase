// @vitest-environment jsdom
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { uploadFiles, type UploadContext } from './uploadFiles'
import { createUploadStore } from './uploadStore'
import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import type { StorageItem } from '@/components/interfaces/Storage/Storage.types'
import { getQueryClient } from '@/data/query-client'
import type { Bucket } from '@/data/storage/buckets-query'
import { addAPIMock } from '@/tests/lib/msw'

const { tusUploads } = vi.hoisted(() => ({
  tusUploads: [] as { objectName: string; upsert?: string }[],
}))

vi.mock('tus-js-client', () => ({
  DetailedError: class extends Error {},
  Upload: class {
    constructor(
      _file: File,
      private options: {
        metadata: { objectName: string }
        headers: Record<string, string>
        onSuccess: () => void
      }
    ) {}
    findPreviousUploads = async () => []
    start = () => {
      tusUploads.push({
        objectName: this.options.metadata.objectName,
        upsert: this.options.headers['x-upsert'],
      })
      this.options.onSuccess()
    }
  },
}))

describe('uploadFiles name conflicts', () => {
  const makeRow = (name: string, overrides: Record<string, unknown> = {}) => ({
    id: name,
    name,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_accessed_at: '2024-01-01T00:00:00Z',
    metadata: { size: 1, mimetype: 'image/png' },
    ...overrides,
  })

  const makeItem = (name: string): StorageItem => ({
    id: name,
    name,
    type: STORAGE_ROW_TYPES.FILE,
    status: STORAGE_ROW_STATUS.READY,
    metadata: null,
    isCorrupted: false,
    created_at: null,
    updated_at: null,
    last_accessed_at: null,
  })

  /** A single root column holding `live`, in a versioned bucket. */
  const makeContext = (live: string[]): UploadContext => {
    const items = live.map(makeItem)
    const bucket = {
      id: 'bucket-a',
      name: 'bucket-a',
      public: false,
      type: 'STANDARD',
      versioning_status: 'ENABLED',
    } as Bucket

    return {
      projectRef: 'test-ref',
      resumableUploadUrl: '',
      getSelectedBucket: () => bucket,
      getColumnItems: (columnIndex) => (columnIndex === 0 ? items : undefined),
      getColumnPath: (columnIndex) => (columnIndex === 0 ? '' : undefined),
      getOpenedFolderPath: () => '',
      addTempRow: ({ type, name, status, metadata }) => {
        items.push({ ...makeItem(name), type, status, metadata })
      },
      updateRowStatus: vi.fn(),
      refetch: async () => {},
    }
  }

  /** Uploads one file into a versioned bucket root holding `live`, choosing "Replace". */
  const uploadAndReplace = async ({
    fileName,
    live,
    history = [],
  }: {
    fileName: string
    live: string[]
    history?: ReturnType<typeof makeRow>[]
  }) => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        // Only the archived-names lookup asks for delete markers
        const { deleteMarkers } = (await request.json()) as { deleteMarkers?: string }
        const objects = deleteMarkers ? history : live.map((name) => makeRow(name))
        return HttpResponse.json({ folders: [], objects, hasNext: false })
      },
    })
    addAPIMock({
      method: 'delete',
      path: '/platform/storage/:ref/buckets/:id/objects',
      response: () => HttpResponse.json([]),
    })

    const onConflict = vi.fn().mockResolvedValue('replace')
    await uploadFiles(makeContext(live), createUploadStore(), {
      files: [new File(['x'], fileName)] as unknown as FileList,
      columnIndex: 0,
      onConflict,
    })
    return onConflict
  }

  beforeEach(() => {
    getQueryClient().clear()
    tusUploads.length = 0
  })

  it.each(['photo.png', 'Photo.png'])(
    'replaces %s itself when another casing of the name exists',
    async (fileName) => {
      await uploadAndReplace({ fileName, live: ['Photo.png', 'photo.png'] })

      expect(tusUploads).toEqual([{ objectName: fileName, upsert: 'true' }])
    }
  )

  it('offers an archived name even when a live file differs from it only by case', async () => {
    const onConflict = await uploadAndReplace({
      fileName: 'Photo.png',
      live: ['photo.png'],
      history: [
        makeRow('Photo.png', { version: 'v1', archived_at: '2024-02-01T00:00:00Z' }),
        makeRow('Photo.png', { version: 'marker', is_delete_marker: true }),
      ],
    })

    expect(onConflict).toHaveBeenCalledWith(
      expect.objectContaining({ liveNames: [], archivedNames: ['Photo.png'] })
    )
  })
})
