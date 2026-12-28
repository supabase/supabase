// @vitest-environment jsdom
import { waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { uploadFiles, type UploadContext } from './uploadFiles'
import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import type { StorageItem } from '@/components/interfaces/Storage/Storage.types'
import { getQueryClient } from '@/data/query-client'
import type { Bucket } from '@/data/storage/buckets-query'
import { addAPIMock } from '@/tests/lib/msw'

const { tusUploads, tusInstances, uploadsControl, toastCalls } = vi.hoisted(() => ({
  tusUploads: [] as { objectName: string; upsert?: string }[],
  tusInstances: [] as {
    options: {
      onProgress: (bytesSent: number, bytesTotal: number) => void
      onSuccess: () => void
    }
    abort: ReturnType<typeof vi.fn>
  }[],
  /** While true, started uploads stay in flight until a test completes them. */
  uploadsControl: { hold: false },
  toastCalls: [] as { id: string | number; element: ReactElement<any> }[],
}))

vi.mock('tus-js-client', () => ({
  DetailedError: class extends Error {},
  Upload: class {
    abort = vi.fn(async () => {})
    constructor(
      _file: File,
      public options: {
        metadata: { objectName: string }
        headers: Record<string, string>
        onProgress: (bytesSent: number, bytesTotal: number) => void
        onSuccess: () => void
      }
    ) {}
    findPreviousUploads = async () => []
    start = () => {
      tusUploads.push({
        objectName: this.options.metadata.objectName,
        upsert: this.options.headers['x-upsert'],
      })
      tusInstances.push(this)
      if (!uploadsControl.hold) this.options.onSuccess()
    }
  },
}))

vi.mock('sonner', async (importOriginal) => {
  let nextId = 0
  const original = await importOriginal<typeof import('sonner')>()
  const toast = Object.assign(
    vi.fn((element: ReactElement<any>, options?: { id?: string | number }) => {
      const id = options?.id ?? `toast-${++nextId}`
      toastCalls.push({ id, element })
      return id
    }),
    { error: vi.fn(), success: vi.fn(), dismiss: vi.fn(), loading: vi.fn() }
  )
  return { ...original, toast }
})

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
      getBucket: () => bucket,
      isCurrent: () => true,
      getColumnItems: (path) => (path === '' ? items : undefined),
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
    await uploadFiles(makeContext(live), {
      files: [new File(['x'], fileName)] as unknown as FileList,
      columnIndex: 0,
      onConflict,
    })
    return onConflict
  }

  beforeEach(() => {
    getQueryClient().clear()
    tusUploads.length = 0
    tusInstances.length = 0
    toastCalls.length = 0
    uploadsControl.hold = false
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

  it('writes nothing when the explorer moved to another bucket during the prompt', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: { folders: [], objects: [], hasNext: false },
    })
    let isCurrent = true
    const onConflict = vi.fn(async () => {
      isCurrent = false
      return 'replace' as const
    })

    await uploadFiles(
      { ...makeContext(['photo.png']), isCurrent: () => isCurrent },
      {
        files: [new File(['x'], 'photo.png')] as unknown as FileList,
        columnIndex: 0,
        onConflict,
      }
    )

    expect(onConflict).toHaveBeenCalled()
    expect(tusUploads).toEqual([])
  })

  it('tracks progress and cancellation per batch when uploads overlap', async () => {
    addAPIMock({
      method: 'delete',
      path: '/platform/storage/:ref/buckets/:id/objects',
      response: () => HttpResponse.json([]),
    })
    uploadsControl.hold = true

    const batchA = uploadFiles(makeContext([]), {
      files: [new File(['a'], 'a.png')] as unknown as FileList,
      columnIndex: 0,
    })
    const batchB = uploadFiles(makeContext([]), {
      files: [new File(['b'], 'b.png'), new File(['c'], 'c.png')] as unknown as FileList,
      columnIndex: 0,
    })
    await waitFor(() => expect(tusInstances).toHaveLength(3))
    const [uploadA, uploadB1, uploadB2] = tusInstances

    uploadA.options.onProgress(50, 100)
    uploadB1.options.onProgress(10, 100)

    const lastToastFor = (message: string) =>
      toastCalls.filter((call) => call.element.props.message === message).at(-1)!.element
    expect(lastToastFor('Uploading 1 file...').props.progress).toBe(50)
    expect(lastToastFor('Uploading 2 files...').props.progress).toBe(5)

    // Cancelling the first batch leaves the second one running
    lastToastFor('Uploading 1 file...').props.action.props.onClick()
    expect(uploadA.abort).toHaveBeenCalledTimes(1)
    expect(uploadB1.abort).not.toHaveBeenCalled()
    expect(uploadB2.abort).not.toHaveBeenCalled()

    uploadB1.options.onSuccess()
    uploadB2.options.onSuccess()
    await Promise.all([batchA, batchB])
  })
})
