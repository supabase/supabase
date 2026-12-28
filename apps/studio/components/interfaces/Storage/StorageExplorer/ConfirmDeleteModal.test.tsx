import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { useSnapshot } from 'valtio'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItemWithColumn } from '../Storage.types'
import { ConfirmDeleteModal } from './ConfirmDeleteModal'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { createStorageExplorerState, type StorageExplorerState } from '@/state/storage-explorer'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const mocks = vi.hoisted(() => ({
  state: undefined as unknown,
  isVersioningEnabled: false,
}))

vi.mock('./useStorageClientEndpoint', () => ({
  useStorageClientEndpoint: () => ({ clientEndpoint: '', isReady: true }),
}))
vi.mock('@/components/interfaces/Storage/FilesBuckets/useSelectedBucket', async () => {
  const { useQuery } = await import('@tanstack/react-query')
  return {
    useSelectedBucket: () =>
      useQuery({ queryKey: ['projects', 'test-ref', 'buckets', 'bucket-a'], enabled: false }),
  }
})
vi.mock('@/state/storage-explorer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/storage-explorer')>()),
  useStorageExplorerState: () => mocks.state as StorageExplorerState,
  useStorageExplorerStateSnapshot: () => useSnapshot(mocks.state as StorageExplorerState),
}))
vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsStorageVersioningEnabled: () => mocks.isVersioningEnabled,
}))

const item = (name: string, type = STORAGE_ROW_TYPES.FILE): StorageItemWithColumn => ({
  id: type === STORAGE_ROW_TYPES.FILE ? name : null,
  name,
  type,
  status: STORAGE_ROW_STATUS.READY,
  metadata: null,
  isCorrupted: false,
  created_at: null,
  updated_at: null,
  last_accessed_at: null,
  columnIndex: 0,
})

const listedObject = (name: string) => ({
  id: name,
  name,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  last_accessed_at: '2024-01-01T00:00:00Z',
  metadata: null,
})

const LISTINGS: Record<string, { folders: string[]; files: string[] }> = {
  '': { folders: [], files: ['kept.png'] },
  'docs/': { folders: ['docs/inner/'], files: ['docs/a.png'] },
  'docs/inner/': { folders: [], files: ['docs/inner/b.png'] },
}

let deletions: string[][]

function renderModal(
  itemsToDelete: StorageItemWithColumn[],
  { versioningStatus }: { versioningStatus?: Bucket['versioning_status'] } = {}
) {
  const state = createStorageExplorerState({ projectRef: 'test-ref', bucketId: 'bucket-a' })
  getQueryClient().setQueryData(storageKeys.bucket('test-ref', 'bucket-a'), {
    id: 'bucket-a',
    name: 'bucket-a',
    versioning_status: versioningStatus,
  })
  state.setSelectedItemsToDelete(itemsToDelete)
  mocks.state = state
  customRender(<ConfirmDeleteModal />, { queryClient: getQueryClient() })
}

function mockDelete(respond: () => Response | Promise<Response> = () => HttpResponse.json([])) {
  addAPIMock({
    method: 'delete',
    path: '/platform/storage/:ref/buckets/:id/objects',
    response: async ({ request }) => {
      const { paths } = (await request.json()) as { paths: string[] }
      deletions.push(paths)
      return respond()
    },
  })
}

beforeEach(() => {
  localStorage.clear()
  getQueryClient().clear()
  mocks.isVersioningEnabled = false
  deletions = []
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: async ({ request }) => {
      const { prefix } = (await request.json()) as { prefix: string }
      return HttpResponse.json<StorageObjectsPage>({
        folders: (LISTINGS[prefix]?.folders ?? []).map((name) => ({ name })),
        objects: (LISTINGS[prefix]?.files ?? []).map(listedObject),
        hasNext: false,
      })
    },
  })
})

describe('ConfirmDeleteModal', () => {
  it('deletes all the files in one request and closes', async () => {
    mockDelete()
    renderModal([item('a.png'), item('b.png')])

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(screen.queryByText('Delete 2 items?')).not.toBeInTheDocument())
    expect(deletions).toEqual([['a.png', 'b.png']])
  })

  it('stays open and can be retried when the delete fails', async () => {
    const response = Promise.withResolvers<Response>()
    mockDelete(() => response.promise)
    renderModal([item('a.png')])
    const confirm = screen.getByRole('button', { name: 'Delete' })

    await userEvent.click(confirm)
    await waitFor(() => expect(confirm).toBeDisabled())
    response.resolve(HttpResponse.json({ message: 'Delete failed' }, { status: 400 }))

    await waitFor(() => expect(confirm).toBeEnabled())
    expect(screen.getByText('Delete a.png?')).toBeInTheDocument()
  })

  it('deletes everything nested under a folder', async () => {
    mockDelete()
    renderModal([item('docs', STORAGE_ROW_TYPES.FOLDER)])

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(screen.queryByText('Delete docs?')).not.toBeInTheDocument())
    expect(deletions).toEqual([['docs/a.png', 'docs/inner/b.png']])
  })

  it('offers to archive on a versioned bucket', () => {
    mocks.isVersioningEnabled = true
    renderModal([item('a.png')], { versioningStatus: 'ENABLED' })

    expect(screen.getByText('Archive a.png?')).toBeInTheDocument()
    expect(screen.getByText('Versions are retained')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Archive' })).toBeInTheDocument()
  })
})
