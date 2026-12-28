import { act, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { useSnapshot } from 'valtio'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { getColumnItems } from './columnListings.utils'
import { useStorageExplorerActions } from './useStorageExplorerActions'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import { storageKeys } from '@/data/storage/keys'
import { createStorageExplorerState, type StorageExplorerState } from '@/state/storage-explorer'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

const store = vi.hoisted(() => ({ current: undefined as unknown }))

const { CLIENT_ENDPOINT } = vi.hoisted(() => ({ CLIENT_ENDPOINT: 'https://test-ref.storage.test' }))

vi.mock('./useStorageClientEndpoint', () => ({
  useStorageClientEndpoint: () => ({ clientEndpoint: CLIENT_ENDPOINT, isReady: true }),
}))
vi.mock('@/state/storage-explorer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/storage-explorer')>()),
  useStorageExplorerState: () => store.current as StorageExplorerState,
  useStorageExplorerStateSnapshot: () => useSnapshot(store.current as StorageExplorerState),
}))

const listedObject = (name: string) => ({
  id: name,
  name,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  last_accessed_at: '2024-01-01T00:00:00Z',
  metadata: { size: 1, mimetype: 'image/png' },
})

const folderItem = (name: string): StorageItem => ({
  id: null,
  name,
  type: STORAGE_ROW_TYPES.FOLDER,
  status: STORAGE_ROW_STATUS.READY,
  metadata: null,
  isCorrupted: false,
  created_at: null,
  updated_at: null,
  last_accessed_at: null,
})

let state: StorageExplorerState
/** What the storage server holds, keyed by the listed prefix. */
let listings: Record<string, { folders?: string[]; files?: string[] }>
/** Every storage request in the order it arrived. */
let requests: string[]
let failingRequests: string[]

const respond = (request: string) => {
  requests.push(request)
  return failingRequests.includes(request)
    ? HttpResponse.json({ message: 'Request failed' }, { status: 400 })
    : HttpResponse.json({ message: 'ok' })
}

beforeEach(() => {
  localStorage.clear()
  getQueryClient().clear()
  requests = []
  failingRequests = []
  listings = {
    '': { folders: ['docs/'] },
    'docs/': { files: ['docs/a.png', 'docs/b.png', 'docs/c.png'] },
  }
  state = createStorageExplorerState({ projectRef: 'test-ref', bucketId: 'bucket-a' })
  getQueryClient().setQueryData(storageKeys.bucket('test-ref', 'bucket-a'), {
    id: 'bucket-a',
    name: 'bucket-a',
    public: false,
  })
  state.openedFolders = [folderItem('docs')]
  store.current = state

  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: async ({ request }) => {
      const { prefix, limit } = (await request.json()) as { prefix: string; limit?: number }
      // The empty-folder check is the only listing that asks for a single row
      const label = `${limit === 1 ? 'check' : 'list'}:${prefix}`
      requests.push(label)
      if (failingRequests.includes(label)) {
        return HttpResponse.json({ message: 'Listing failed' }, { status: 400 })
      }
      return HttpResponse.json<StorageObjectsPage>({
        folders: (listings[prefix]?.folders ?? []).map((name) => ({ name })),
        objects: (listings[prefix]?.files ?? []).map(listedObject),
        hasNext: false,
      })
    },
  })
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/move',
    response: async ({ request }) => {
      const { from, to } = (await request.json()) as { from: string; to: string }
      return respond(`move:${from}>${to}`)
    },
  })
  addAPIMock({
    method: 'delete',
    path: '/platform/storage/:ref/buckets/:id/objects',
    response: async ({ request }) => {
      const { paths } = (await request.json()) as { paths: string[] }
      return respond(`delete:${paths.join(',')}`)
    },
  })
  addAPIMock({
    method: 'post',
    path: '/platform/projects/:ref/api-keys/temporary',
    response: { api_key: 'temporary-key' },
  })
  mswServer.use(
    http.post(`${CLIENT_ENDPOINT}/storage/v1/object/bucket-a/*`, ({ request }) => {
      const path = new URL(request.url).pathname.split('/object/bucket-a/')[1]
      return respond(`upload:${path}`)
    })
  )
})

/** Mounts the open columns too, so that an invalidation which refetches would be seen. */
async function renderExplorer() {
  const hasOpenedFolder = state.openedFolders.length > 0
  const { result } = customRenderHook(
    () => ({
      actions: useStorageExplorerActions(),
      root: useStorageExplorerColumn(0),
      nested: useStorageExplorerColumn(1, { enabled: hasOpenedFolder }),
    }),
    { queryClient: getQueryClient() }
  )
  await waitFor(() => {
    expect(result.current.root.isPending).toBe(false)
    if (hasOpenedFolder) expect(result.current.nested.isPending).toBe(false)
  })
  requests = []
  return result
}

const rows = (path: string) =>
  getColumnItems(state, path)?.map(({ name, status }) => ({ name, status }))

const filesInDocs = () =>
  (getColumnItems(state, 'docs') ?? []).map((item) => ({ ...item, columnIndex: 1 }))

describe('useStorageExplorerActions', () => {
  it('moves every queued file despite a failure, then lists each open column once', async () => {
    const result = await renderExplorer()
    state.setSelectedItemsToMove(filesInDocs())
    failingRequests = ['move:docs/b.png>archive/b.png']

    await act(() => result.current.actions.moveFiles('archive'))

    expect(requests.filter((request) => request.startsWith('move:')).sort()).toEqual([
      'move:docs/a.png>archive/a.png',
      'move:docs/b.png>archive/b.png',
      'move:docs/c.png>archive/c.png',
    ])
    expect(requests.filter((request) => request.startsWith('list:')).sort()).toEqual([
      'list:',
      'list:docs/',
    ])
    expect(state.selectedItemsToMove).toEqual([])
  })

  it('restores the row without refetching when a file rename fails', async () => {
    const result = await renderExplorer()
    failingRequests = ['move:docs/a.png>docs/z.png']

    await act(() => result.current.actions.renameFile(filesInDocs()[0], 'z.png', 1))

    expect(requests).toEqual(['move:docs/a.png>docs/z.png'])
    expect(rows('docs')?.[0]).toEqual({ name: 'a.png', status: STORAGE_ROW_STATUS.READY })
  })

  it('restores the rows and keeps the pending delete when deleting files fails', async () => {
    const result = await renderExplorer()
    state.setSelectedItemsToDelete(filesInDocs().slice(0, 2))
    failingRequests = ['delete:docs/a.png,docs/b.png']

    await act(() => result.current.actions.deleteFiles({ files: state.selectedItemsToDelete }))

    expect(requests).toEqual(['delete:docs/a.png,docs/b.png'])
    expect(rows('docs')?.map((row) => row.status)).toEqual([
      STORAGE_ROW_STATUS.READY,
      STORAGE_ROW_STATUS.READY,
      STORAGE_ROW_STATUS.READY,
    ])
    expect(state.selectedItemsToDelete.map((item) => item.name)).toEqual(['a.png', 'b.png'])
  })

  it('restores the placeholder of a folder losing its last file before listing it again', async () => {
    listings['docs/'] = { files: ['docs/a.png'] }
    const result = await renderExplorer()
    const files = filesInDocs()
    listings['docs/'] = {}

    await act(() => result.current.actions.deleteFiles({ files }))

    expect(requests.slice(0, 3)).toEqual([
      'delete:docs/a.png',
      'check:docs/',
      'upload:docs/.emptyFolderPlaceholder',
    ])
    expect(requests.slice(3).sort()).toEqual(['list:', 'list:docs/'])
  })

  it('shows one row for a new nested folder, without refetching its parent', async () => {
    const result = await renderExplorer()
    act(() => state.addNewFolderPlaceholder(1))
    listings['docs/'].folders = ['docs/new/']
    const otherSortKey = [...storageKeys.bucketObjects('test-ref', 'bucket-a'), 'other-sort']
    getQueryClient().setQueryData(otherSortKey, 'cached')

    await act(async () => {
      await result.current.actions.addNewFolder({ folderName: 'new', columnIndex: 1 })
    })

    expect(requests).toEqual([
      'upload:docs/new/.emptyFolderPlaceholder',
      'delete:docs/.emptyFolderPlaceholder',
    ])
    expect(rows('docs')?.filter((row) => row.name === 'new')).toHaveLength(1)
    expect(getQueryClient().getQueryState(otherSortKey)?.isInvalidated).toBe(true)
    expect(state.openedFolders.map((folder) => folder.name)).toEqual(['docs', 'new'])
  })

  it('reloads the listing when a folder rename fails, so the row does not stay loading', async () => {
    state.openedFolders = []
    const result = await renderExplorer()
    // Fails the walk of the folder's files, while the listing that holds the folder works
    failingRequests = ['list:docs/']

    await act(async () => {
      await result.current.actions.renameFolder({
        folder: { ...getColumnItems(state, '')![0], columnIndex: 0 },
        newName: 'renamed',
        columnIndex: 0,
      })
    })

    expect(rows('')).toEqual([{ name: 'docs', status: STORAGE_ROW_STATUS.READY }])
    expect(requests).toEqual(['list:docs/', 'list:'])
  })

  const openedNames = () => state.openedFolders.map((folder) => folder.name)
  const rootFolder = (name: string) => ({ ...folderItem(name), columnIndex: 0 })

  it('keeps the open folder when a sibling folder is deleted', async () => {
    listings[''].folders = ['docs/', 'photos/']
    listings['photos/'] = { files: ['photos/a.png'] }
    const result = await renderExplorer()

    await act(() => result.current.actions.deleteFolder(rootFolder('photos')))

    expect(requests).toContain('delete:photos/a.png')
    expect(openedNames()).toEqual(['docs'])
  })

  it('closes the open folder when it is deleted', async () => {
    const result = await renderExplorer()

    await act(() => result.current.actions.deleteFolder(rootFolder('docs')))

    expect(openedNames()).toEqual([])
  })

  it('follows an open folder to its new name', async () => {
    const result = await renderExplorer()

    await act(async () => {
      await result.current.actions.renameFolder({
        folder: rootFolder('docs'),
        newName: 'renamed',
        columnIndex: 0,
      })
    })

    expect(requests).toContain('move:docs/a.png>renamed/a.png')
    expect(openedNames()).toEqual(['renamed'])
  })

  const previewKeys = (bucketId: string) => [
    storageKeys.fileUrl({
      projectRef: 'test-ref',
      bucketId,
      isBucketPublic: false,
      path: 'docs/a.png',
    }),
    storageKeys.fileUrl({
      projectRef: 'test-ref',
      bucketId,
      isBucketPublic: true,
      path: 'docs/a.png',
    }),
    storageKeys.objectVersions('test-ref', bucketId, 'docs/a.png'),
  ]
  const seedPreviewCache = () =>
    [...previewKeys('bucket-a'), ...previewKeys('bucket-b')].forEach((key) =>
      getQueryClient().setQueryData(key, 'cached')
    )
  const invalidated = (bucketId: string) =>
    previewKeys(bucketId).map((key) => getQueryClient().getQueryState(key)?.isInvalidated)

  it('marks the cached previews stale and keeps a renamed preview open on its new path', async () => {
    const result = await renderExplorer()
    seedPreviewCache()
    state.setSelectedFilePreview(filesInDocs()[0])

    await act(() => result.current.actions.renameFile(filesInDocs()[0], 'z.png', 1))

    expect(state.selectedFilePreview).toMatchObject({
      name: 'z.png',
      path: 'docs/z.png',
      columnIndex: 1,
    })
    expect(invalidated('bucket-a')).toEqual([true, true, true])
    expect(invalidated('bucket-b')).toEqual([false, false, false])
  })

  it('closes the preview of a moved file', async () => {
    const result = await renderExplorer()
    seedPreviewCache()
    state.setSelectedFilePreview(filesInDocs()[0])
    state.setSelectedItemsToMove(filesInDocs().slice(0, 1))

    await act(() => result.current.actions.moveFiles('archive'))

    expect(state.selectedFilePreview).toBeUndefined()
    expect(invalidated('bucket-a')).toEqual([true, true, true])
  })

  it('keeps the preview of a file that failed to move', async () => {
    const result = await renderExplorer()
    state.setSelectedFilePreview(filesInDocs()[0])
    state.setSelectedItemsToMove(filesInDocs().slice(0, 1))
    failingRequests = ['move:docs/a.png>archive/a.png']

    await act(() => result.current.actions.moveFiles('archive'))

    expect(state.selectedFilePreview?.name).toBe('a.png')
  })

  it('marks the cached previews stale after a folder rename', async () => {
    const result = await renderExplorer()
    seedPreviewCache()

    await act(async () => {
      await result.current.actions.renameFolder({
        folder: rootFolder('docs'),
        newName: 'renamed',
        columnIndex: 0,
      })
    })

    expect(invalidated('bucket-a')).toEqual([true, true, true])
  })
})
