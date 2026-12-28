import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
import { HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { useSnapshot } from 'valtio'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
} from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { useStoragePreference } from './useStoragePreference'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import { createStorageExplorerState, type StorageExplorerState } from '@/state/storage-explorer'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const store = vi.hoisted(() => ({ current: undefined as unknown }))

vi.mock('@/state/storage-explorer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/storage-explorer')>()),
  useStorageExplorerStateSnapshot: () => useSnapshot(store.current as StorageExplorerState),
}))

type ListBody = { prefix: string; cursor?: string; sortBy?: { column: string; order: string } }

const PROJECT_REF = 'test-ref'
const folderItem = (name: string) =>
  ({
    id: null,
    name,
    type: STORAGE_ROW_TYPES.FOLDER,
    status: STORAGE_ROW_STATUS.READY,
  }) as StorageItem
const file = (name: string) => ({
  id: `id-${name}`,
  name,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  last_accessed_at: '2024-01-01T00:00:00Z',
  metadata: { size: 1, mimetype: 'text/plain' },
})
const page = (
  names: string[],
  next?: { cursor?: string },
  folders: string[] = []
): StorageObjectsPage => ({
  folders: folders.map((name) => ({ name })),
  objects: names.map(file),
  hasNext: !!next,
  ...(next?.cursor ? { nextCursor: next.cursor } : {}),
})

const mockListV2 = (
  respond: (body: ListBody, bucketId: string) => StorageObjectsPage | Promise<StorageObjectsPage>
) => {
  const bodies: ListBody[] = []
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: async ({ request, params }) => {
      const body = (await request.json()) as ListBody
      bodies.push(body)
      return HttpResponse.json<StorageObjectsPage>(await respond(body, params.id as string))
    },
  })
  return bodies
}

const renderColumn = (columnIndex = 0) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  return renderHook(
    () => ({
      column: useStorageExplorerColumn(columnIndex),
      preference: useStoragePreference(PROJECT_REF),
    }),
    { wrapper }
  )
}

const names = (items: StorageItem[]) => items.map((item) => item.name)

describe('useStorageExplorerColumn', () => {
  let state: StorageExplorerState

  beforeEach(() => {
    localStorage.clear()
    state = createStorageExplorerState({ projectRef: PROJECT_REF, bucketId: 'bucket-a' })
    store.current = state
  })

  it('lists the root, hiding the empty-folder placeholder', async () => {
    const bodies = mockListV2(() =>
      page(['b.txt', '.emptyFolderPlaceholder', 'a.txt'], undefined, ['docs/'])
    )
    const { result } = renderColumn(0)

    await waitFor(() => expect(result.current.column.isPending).toBe(false))
    expect(names(result.current.column.items)).toEqual(['a.txt', 'b.txt', 'docs'])
    expect(result.current.column.path).toBe('')
    expect(bodies[0].prefix).toBe('')
  })

  it('derives a nested column path from openedFolders', async () => {
    state.openedFolders = [folderItem('photos'), folderItem('2024')]
    const bodies = mockListV2(() => page(['pic.png']))
    const { result } = renderColumn(2)

    await waitFor(() => expect(result.current.column.isPending).toBe(false))
    expect(result.current.column.path).toBe('photos/2024')
    expect(bodies.map((body) => body.prefix)).toEqual(['photos/2024/'])
    expect(result.current.column.items[0]).toMatchObject({
      name: 'pic.png',
      path: 'photos/2024/pic.png',
    })
  })

  describe('pagination', () => {
    it('sends the cursor, appends and re-sorts across pages until exhausted', async () => {
      const bodies = mockListV2(({ cursor }) => {
        if (!cursor) return page(['c.txt', 'e.txt'], { cursor: 'p2' })
        if (cursor === 'p2') return page(['a.txt', 'd.txt'], { cursor: 'p3' })
        return page(['b.txt'])
      })
      const { result } = renderColumn(0)

      await waitFor(() => expect(result.current.column.hasMoreItems).toBe(true))
      expect(names(result.current.column.items)).toEqual(['c.txt', 'e.txt'])

      act(() => void result.current.column.fetchNextPage())
      await waitFor(() =>
        expect(names(result.current.column.items)).toEqual(['a.txt', 'c.txt', 'd.txt', 'e.txt'])
      )
      expect(result.current.column.hasMoreItems).toBe(true)

      act(() => void result.current.column.fetchNextPage())
      await waitFor(() => expect(result.current.column.hasMoreItems).toBe(false))
      expect(names(result.current.column.items)).toEqual([
        'a.txt',
        'b.txt',
        'c.txt',
        'd.txt',
        'e.txt',
      ])
      expect(bodies.map((body) => body.cursor)).toEqual([undefined, 'p2', 'p3'])
    })

    it('treats a backend that repeats the same cursor as the end', async () => {
      mockListV2(({ cursor }) => page([cursor ? 'b.txt' : 'a.txt'], { cursor: 'stuck' }))
      const { result } = renderColumn(0)

      await waitFor(() => expect(result.current.column.hasMoreItems).toBe(true))
      act(() => void result.current.column.fetchNextPage())

      await waitFor(() => expect(names(result.current.column.items)).toEqual(['a.txt', 'b.txt']))
      expect(result.current.column.hasMoreItems).toBe(false)
    })

    it('keeps the first page after a failed request and continues with the same cursor on retry', async () => {
      const cursors: ListBody['cursor'][] = []
      let shouldFail = true
      addAPIMock({
        method: 'post',
        path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
        response: async ({ request }) => {
          const { cursor } = (await request.json()) as ListBody
          cursors.push(cursor)
          if (!cursor) return HttpResponse.json(page(['a.txt'], { cursor: 'p2' }))
          if (shouldFail) return HttpResponse.json({ message: 'boom' }, { status: 500 })
          return HttpResponse.json(page(['b.txt']))
        },
      })
      const { result } = renderColumn()
      await waitFor(() => expect(result.current.column.hasMoreItems).toBe(true))

      await act(async () => {
        await result.current.column.fetchNextPage()
      })
      await waitFor(() => expect(result.current.column.isFetchNextPageError).toBe(true))
      expect(result.current.column.isLoadingError).toBe(false)
      expect(names(result.current.column.items)).toEqual(['a.txt'])

      shouldFail = false
      await act(async () => {
        await result.current.column.fetchNextPage()
      })
      await waitFor(() => expect(names(result.current.column.items)).toEqual(['a.txt', 'b.txt']))
      expect(cursors).toEqual([undefined, 'p2', 'p2'])
    })
  })

  describe('search', () => {
    beforeEach(() => {
      state.openedFolders = [folderItem('photos')]
    })

    it('applies the debounced search only to the last column', async () => {
      state.debouncedSearchString = 'inv'
      const bodies = mockListV2(() => page([]))
      const root = renderColumn(0)
      const last = renderColumn(1)

      await waitFor(() => expect(root.result.current.column.isPending).toBe(false))
      await waitFor(() => expect(last.result.current.column.isPending).toBe(false))
      expect(bodies.map((body) => body.prefix).sort()).toEqual(['', 'photos/inv'])
    })

    it('searches the root when no folder is open', async () => {
      state.openedFolders = []
      state.debouncedSearchString = 'inv'
      const bodies = mockListV2(() => page([]))
      const { result } = renderColumn(0)

      await waitFor(() => expect(result.current.column.isPending).toBe(false))
      expect(bodies.map((body) => body.prefix)).toEqual(['inv'])
    })
  })

  it('re-queries with the new sort when the stored preference changes', async () => {
    const bodies = mockListV2(() => page(['a.txt']))
    const { result } = renderColumn(0)
    await waitFor(() => expect(result.current.column.isPending).toBe(false))
    expect(bodies[0].sortBy).toEqual({ column: 'name', order: 'asc' })

    act(() => result.current.preference.setSortBy(STORAGE_SORT_BY.UPDATED_AT))
    act(() => result.current.preference.setSortByOrder(STORAGE_SORT_BY_ORDER.DESC))

    await waitFor(() =>
      expect(bodies.at(-1)?.sortBy).toEqual({ column: 'updated_at', order: 'desc' })
    )
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.STORAGE_PREFERENCE(PROJECT_REF))).toContain(
      'updated_at'
    )
  })

  it('drops a new folder from the overlay once a re-sorted listing returns it', async () => {
    let folders: string[] = []
    mockListV2(() => page(['a.txt'], undefined, folders))
    const { result } = renderColumn(0)
    await waitFor(() => expect(result.current.column.isPending).toBe(false))
    act(() => {
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({ folderName: 'new-folder', columnIndex: 0 })
    })

    folders = ['new-folder/']
    act(() => result.current.preference.setSortByOrder(STORAGE_SORT_BY_ORDER.DESC))

    await waitFor(() => expect(state.pendingRows).toEqual({}))
    expect(names(result.current.column.items)).toEqual(['new-folder', 'a.txt'])
  })

  it('refetches on remount only a listing that has been marked out of date', async () => {
    const bodies = mockListV2(() => page(['a.txt']))
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
    const mountColumn = async () => {
      const view = renderHook(() => useStorageExplorerColumn(0), { wrapper })
      await waitFor(() => expect(view.result.current.isFetching).toBe(false))
      view.unmount()
    }

    await mountColumn()
    await mountColumn()
    expect(bodies).toHaveLength(1)

    await queryClient.invalidateQueries({ refetchType: 'none' })
    await mountColumn()
    expect(bodies).toHaveLength(2)
  })

  it('keeps the new bucket listing when the previous bucket responds late', async () => {
    const oldBucketStarted = Promise.withResolvers<void>()
    const oldBucketListing = Promise.withResolvers<StorageObjectsPage>()
    mockListV2((_, bucketId) => {
      if (bucketId !== 'bucket-a') return page(['from-b.txt'])
      oldBucketStarted.resolve()
      return oldBucketListing.promise
    })
    const { result, rerender } = renderColumn(0)
    await oldBucketStarted.promise

    state = createStorageExplorerState({ projectRef: PROJECT_REF, bucketId: 'bucket-b' })
    store.current = state
    act(() => rerender())

    await waitFor(() => expect(names(result.current.column.items)).toEqual(['from-b.txt']))
    await act(async () => {
      oldBucketListing.resolve(page(['from-a.txt']))
    })
    expect(names(result.current.column.items)).toEqual(['from-b.txt'])
  })

  it('merges pending rows and row overrides from the store over the server rows', async () => {
    mockListV2(() => page(['a.txt', 'b.txt']))
    const { result } = renderColumn(0)
    await waitFor(() => expect(result.current.column.isPending).toBe(false))

    act(() => {
      state.addPendingRow('', {
        type: STORAGE_ROW_TYPES.FOLDER,
        name: 'new-folder',
        status: STORAGE_ROW_STATUS.EDITING,
        metadata: null,
        isPrepend: true,
      })
      state.setRowStatus('', { name: 'b.txt', status: STORAGE_ROW_STATUS.LOADING })
    })

    await waitFor(() =>
      expect(result.current.column.items.map(({ name, status }) => [name, status])).toEqual([
        ['new-folder', STORAGE_ROW_STATUS.EDITING],
        ['a.txt', STORAGE_ROW_STATUS.READY],
        ['b.txt', STORAGE_ROW_STATUS.LOADING],
      ])
    )
  })

  it('reports an API failure as an error', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'boom' }, { status: 500 }),
    })
    const { result } = renderColumn(0)

    await waitFor(() => expect(result.current.column.isError).toBe(true))
    expect(result.current.column.isLoadingError).toBe(true)
    expect(result.current.column.isFetchNextPageError).toBe(false)
    expect(result.current.column.items).toEqual([])
  })
})
