import { QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse } from 'msw'
import { NuqsTestingAdapter, type OnUrlUpdateFunction } from 'nuqs/adapters/testing'
import type { PropsWithChildren } from 'react'
import { useSnapshot } from 'valtio'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
} from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { getColumnItems } from './columnListings.utils'
import { getColumnQueryOptions } from './columnQuery.utils'
import {
  StorageExplorerNavigationProvider,
  useStorageExplorerNavigation,
} from './StorageExplorerNavigation'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import { createStorageExplorerState, type StorageExplorerState } from '@/state/storage-explorer'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const store = vi.hoisted(() => ({ current: undefined as unknown }))

vi.mock('@/state/storage-explorer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/storage-explorer')>()),
  useStorageExplorerState: () => store.current as StorageExplorerState,
  useStorageExplorerStateSnapshot: () => useSnapshot(store.current as StorageExplorerState),
}))

const PROJECT_REF = 'test-ref'

const file = (name: string, id = name) => ({
  id,
  name,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  last_accessed_at: '2024-01-01T00:00:00Z',
  metadata: { size: 1, mimetype: 'text/plain' },
})

const page = ({
  folders = [],
  objects = [],
  nextCursor,
}: {
  folders?: string[]
  objects?: StorageObjectsPage['objects']
  nextCursor?: string
} = {}): StorageObjectsPage => ({
  folders: folders.map((name) => ({ name })),
  objects,
  hasNext: !!nextCursor,
  ...(nextCursor ? { nextCursor } : {}),
})

const makeFolder = (name: string): StorageItem => ({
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

type ListRequest = { prefix: string; cursor?: string; bucketId: string }

const mockListV2 = (
  respond: (request: ListRequest) => StorageObjectsPage | Promise<StorageObjectsPage>
) => {
  const requests: ListRequest[] = []
  addAPIMock({
    method: 'post',
    path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
    response: async ({ request, params }) => {
      const body = (await request.json()) as Omit<ListRequest, 'bucketId'>
      const listRequest = { ...body, bucketId: params.id as string }
      requests.push(listRequest)
      return HttpResponse.json<StorageObjectsPage>(await respond(listRequest))
    },
  })
  return requests
}

/** Stands in for the explorer's columns, which fetch the listing of every open folder. */
const Column = ({ index }: { index: number }) => {
  const { isError, hasMoreItems, fetchNextPage } = useStorageExplorerColumn(index)
  return (
    <>
      {isError && <p>Column {index} failed</p>}
      {hasMoreItems && (
        <button tabIndex={0} onClick={() => fetchNextPage()}>
          Load more {index}
        </button>
      )}
    </>
  )
}

const Columns = () => {
  const snap = useSnapshot(store.current as StorageExplorerState)
  if (!snap.isRestored) return null
  return Array.from({ length: snap.openedFolders.length + 1 }, (_, index) => (
    <Column key={index} index={index} />
  ))
}

function renderWithProvider({ searchParams = '', searchString = '', isBucketReady = true } = {}) {
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>()
  let currentSearchParams = searchParams
  const utils = renderHook(() => useStorageExplorerNavigation(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={getQueryClient()}>
        <NuqsTestingAdapter searchParams={currentSearchParams} onUrlUpdate={onUrlUpdate} hasMemory>
          <StorageExplorerNavigationProvider
            isBucketReady={isBucketReady}
            searchString={searchString}
          >
            <Columns />
            {children}
          </StorageExplorerNavigationProvider>
        </NuqsTestingAdapter>
      </QueryClientProvider>
    ),
  })
  return {
    ...utils,
    onUrlUpdate,
    /** Stands in for Back/forward or a pasted link. */
    setSearchParams: (next: string) => {
      currentSearchParams = next
      act(() => utils.rerender())
    },
    lastUrlUpdate: () => {
      const [update] = onUrlUpdate.mock.calls.at(-1)!
      return { params: Object.fromEntries(update.searchParams), history: update.options.history }
    },
  }
}

describe('StorageExplorerNavigation', () => {
  let state: StorageExplorerState

  const openedNames = () => state.openedFolders.map((folder) => folder.name)
  const isConfirmed = () => state.openedFolders.every((folder) => !folder.isUnconfirmed)

  beforeEach(() => {
    localStorage.clear()
    getQueryClient().clear()
    state = createStorageExplorerState({ projectRef: PROJECT_REF, bucketId: 'bucket-a' })
    store.current = state
  })

  describe('restoring ?path', () => {
    it('waits for the bucket to be ready', async () => {
      renderWithProvider({ searchParams: '?path=images', isBucketReady: false })
      await act(async () => {})

      expect(state.isRestored).toBe(false)
      expect(state.openedFolders).toEqual([])
    })

    it('opens every folder before any listing has returned', async () => {
      mockListV2(() => new Promise<never>(() => {}))
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images/2024' })

      await waitFor(() => expect(openedNames()).toEqual(['images', '2024']))
      expect(state.isRestored).toBe(true)
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it.each([
      {
        searchParams: '?path=images/deleted&preview=gone.txt',
        opened: ['images'],
        params: { path: 'images' },
      },
      { searchParams: '?path=deleted/nested', opened: [], params: {} },
    ])('truncates at the missing folder of $searchParams', async (testCase) => {
      mockListV2(({ prefix }) => {
        if (prefix === '') return page({ folders: ['images'] })
        if (prefix === 'images/') return page({ objects: [file('a.png')] })
        return page()
      })
      const { lastUrlUpdate } = renderWithProvider({ searchParams: testCase.searchParams })

      await waitFor(() => expect(openedNames()).toEqual(testCase.opened))
      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: testCase.params, history: 'replace' })
      )
      await waitFor(() => expect(isConfirmed()).toBe(true))
    })

    it('only truncates once the last page of the parent lacks the folder', async () => {
      mockListV2(({ cursor }) => page(cursor ? {} : { nextCursor: 'page-2' }))
      const { onUrlUpdate, lastUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })

      const loadMore = await screen.findByRole('button', { name: 'Load more 0' })
      expect(openedNames()).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()

      await userEvent.click(loadMore)

      await waitFor(() => expect(openedNames()).toEqual([]))
      await waitFor(() => expect(lastUrlUpdate()).toEqual({ params: {}, history: 'replace' }))
    })

    it('keeps the folders when the parent listing fails', async () => {
      addAPIMock({
        method: 'post',
        path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
        response: () =>
          HttpResponse.json<APIErrorBody>({ message: 'Listing failed' }, { status: 500 }),
      })
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })

      await screen.findByText('Column 0 failed')
      expect(openedNames()).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('ignores a cached parent listing from an earlier visit', async () => {
      const { queryKey } = getColumnQueryOptions({
        projectRef: PROJECT_REF,
        bucketId: 'bucket-a',
        path: '',
        sortBy: { column: STORAGE_SORT_BY.NAME, order: STORAGE_SORT_BY_ORDER.ASC },
      })
      getQueryClient().setQueryData(queryKey, { pages: [page()], pageParams: [undefined] })
      mockListV2(({ prefix }) => page(prefix === '' ? { folders: ['images'] } : {}))
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })

      await waitFor(() => expect(state.openedFolders).not.toEqual([]))
      await waitFor(() => expect(isConfirmed()).toBe(true))
      expect(openedNames()).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('does not check a folder opened in the app', async () => {
      const requests = mockListV2(() => page())
      const { result, lastUrlUpdate } = renderWithProvider()
      await waitFor(() => expect(requests).toHaveLength(1))

      // A just-created folder is not in its parent's listing yet
      act(() => result.current.openFolderAtIndex(0, makeFolder('brand-new')))

      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { path: 'brand-new' }, history: 'push' })
      )
      await waitFor(() => expect(requests).toHaveLength(2))
      await waitFor(() => expect(getQueryClient().isFetching()).toBe(0))
      expect(openedNames()).toEqual(['brand-new'])
    })

    it('restores the path written by jumping to a folder', async () => {
      mockListV2(({ prefix }) => page(prefix === '' ? { folders: ['archive'] } : {}))
      const { result, lastUrlUpdate } = renderWithProvider()

      act(() => result.current.navigateToPath(['archive']))

      await waitFor(() => expect(openedNames()).toEqual(['archive']))
      expect(lastUrlUpdate()).toEqual({ params: { path: 'archive' }, history: 'push' })
    })

    it('ignores the old listing when ?path changes mid-restore', async () => {
      const staleRoot = Promise.withResolvers<StorageObjectsPage>()
      let rootRequests = 0
      mockListV2(({ prefix }) => {
        if (prefix === 'images/') return page({ folders: ['2024'] })
        if (prefix !== '') return page()
        return ++rootRequests === 1 ? staleRoot.promise : page({ folders: ['archive'] })
      })
      const { onUrlUpdate, setSearchParams } = renderWithProvider({
        searchParams: '?path=images/2024',
      })
      await waitFor(() => expect(rootRequests).toBe(1))

      setSearchParams('?path=archive')
      await waitFor(() => expect(openedNames()).toEqual(['archive']))
      await waitFor(() => expect(isConfirmed()).toBe(true))
      await act(async () => staleRoot.resolve(page()))

      expect(openedNames()).toEqual(['archive'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('ignores the old listing when the bucket changes mid-restore', async () => {
      const staleRoot = Promise.withResolvers<StorageObjectsPage>()
      const requests = mockListV2(({ prefix, bucketId }) => {
        if (prefix !== '') return page()
        return bucketId === 'bucket-a' ? staleRoot.promise : page({ folders: ['images'] })
      })
      const { onUrlUpdate, rerender } = renderWithProvider({ searchParams: '?path=images' })
      await waitFor(() => expect(requests.some((request) => request.prefix === '')).toBe(true))

      state = createStorageExplorerState({ projectRef: PROJECT_REF, bucketId: 'bucket-b' })
      store.current = state
      act(() => rerender())
      await waitFor(() => expect(state.isRestored).toBe(true))
      await waitFor(() => expect(isConfirmed()).toBe(true))
      await act(async () => staleRoot.resolve(page()))

      expect(openedNames()).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })
  })

  describe('?preview', () => {
    it('opens the file once the nested column has loaded', async () => {
      const images = Promise.withResolvers<StorageObjectsPage>()
      mockListV2(({ prefix }) => (prefix === '' ? page({ folders: ['images'] }) : images.promise))
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images&preview=a.png' })

      await waitFor(() => expect(openedNames()).toEqual(['images']))
      await waitFor(() => expect(isConfirmed()).toBe(true))
      expect(state.selectedFilePreview).toBeUndefined()

      await act(async () => images.resolve(page({ objects: [file('a.png')] })))

      await waitFor(() =>
        expect(state.selectedFilePreview).toMatchObject({ name: 'a.png', columnIndex: 1 })
      )
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('closes the preview as soon as ?path changes, then opens the file in the new folder', async () => {
      const archive = Promise.withResolvers<StorageObjectsPage>()
      mockListV2(({ prefix }) => {
        if (prefix === '') return page({ folders: ['images', 'archive'] })
        if (prefix === 'archive/') return archive.promise
        return page({ objects: [file('photo.png', 'in-images')] })
      })
      const { setSearchParams } = renderWithProvider({
        searchParams: '?path=images&preview=photo.png',
      })
      await waitFor(() => expect(state.selectedFilePreview?.id).toBe('in-images'))

      setSearchParams('?path=archive&preview=photo.png')

      // The pane addresses its file through the opened folders, so it cannot outlive them
      await waitFor(() => expect(state.selectedFilePreview).toBeUndefined())
      await act(async () => archive.resolve(page({ objects: [file('photo.png', 'in-archive')] })))
      await waitFor(() => expect(state.selectedFilePreview?.id).toBe('in-archive'))
    })

    it('is kept while the listing is incomplete, and resolved by a later page', async () => {
      mockListV2(({ cursor }) =>
        cursor
          ? page({ objects: [file('a.png')] })
          : page({ objects: [file('other.png')], nextCursor: 'page-2' })
      )
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?preview=a.png' })

      const loadMore = await screen.findByRole('button', { name: 'Load more 0' })
      expect(onUrlUpdate).not.toHaveBeenCalled()
      expect(state.selectedFilePreview).toBeUndefined()

      await userEvent.click(loadMore)

      await waitFor(() => expect(state.selectedFilePreview?.name).toBe('a.png'))
    })

    it('is dropped when the file is gone from a complete listing', async () => {
      mockListV2(() => page({ objects: [file('other.png')] }))
      const { onUrlUpdate, lastUrlUpdate } = renderWithProvider({ searchParams: '?preview=a.png' })

      await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled())
      expect(lastUrlUpdate().params).toEqual({})
    })

    it('is left alone while a search is narrowing the listing', async () => {
      state.debouncedSearchString = 'other'
      const requests = mockListV2(() => page({ objects: [file('other.png')] }))
      const { onUrlUpdate } = renderWithProvider({
        searchParams: '?preview=a.png',
        searchString: 'other',
      })

      await waitFor(() => expect(requests).toHaveLength(1))
      await waitFor(() => expect(getQueryClient().isFetching()).toBe(0))
      expect(onUrlUpdate).not.toHaveBeenCalled()
      expect(state.selectedFilePreview).toBeUndefined()
    })

    it('records an opened preview without adding a history entry', async () => {
      mockListV2(() => page({ objects: [file('a.png')] }))
      const { result, lastUrlUpdate } = renderWithProvider()
      await waitFor(() => expect(getColumnItems(state, '')).toHaveLength(1))

      act(() =>
        result.current.setPreviewedFile({ ...getColumnItems(state, '')![0], columnIndex: 0 })
      )

      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { preview: 'a.png' }, history: 'replace' })
      )
      expect(state.selectedFilePreview?.name).toBe('a.png')
    })

    it('follows a renamed preview without adding a history entry', async () => {
      mockListV2(() => page({ objects: [file('a.png')] }))
      const { lastUrlUpdate } = renderWithProvider({ searchParams: '?preview=a.png' })
      await waitFor(() => expect(state.selectedFilePreview?.name).toBe('a.png'))

      act(() => {
        state.setRowStatus('', {
          name: 'a.png',
          status: STORAGE_ROW_STATUS.LOADING,
          updatedName: 'z.png',
        })
        state.setSelectedFilePreview({ ...state.selectedFilePreview!, name: 'z.png' })
      })

      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { preview: 'z.png' }, history: 'replace' })
      )
      expect(state.selectedFilePreview?.name).toBe('z.png')
    })

    it('does not revert a freshly previewed file to the one still in the URL', async () => {
      mockListV2(() => page({ objects: [file('a.png'), file('b.png')] }))
      renderWithProvider({ searchParams: '?preview=a.png' })
      await waitFor(() => expect(state.selectedFilePreview?.name).toBe('a.png'))

      // The store moves first; the URL still names the previous file, which is still listed
      await act(async () => {
        state.setSelectedFilePreview({ ...getColumnItems(state, '')![1], columnIndex: 0 })
      })

      expect(state.selectedFilePreview?.name).toBe('b.png')
    })

    it('collapses the columns and records the file in a single URL write', async () => {
      mockListV2(({ prefix }) =>
        page(prefix === '' ? { folders: ['images'], objects: [file('a.png')] } : {})
      )
      const { result, onUrlUpdate, lastUrlUpdate } = renderWithProvider({
        searchParams: '?path=images',
      })
      await waitFor(() => expect(getColumnItems(state, '')).toHaveLength(2))
      await waitFor(() => expect(isConfirmed()).toBe(true))
      const rootFile = getColumnItems(state, '')!.find((item) => item.name === 'a.png')!

      act(() => result.current.setPreviewedFile({ ...rootFile, columnIndex: 0 }))

      // Collapsing columns is a navigation, so Back returns to the deeper folder
      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { preview: 'a.png' }, history: 'push' })
      )
      expect(onUrlUpdate).toHaveBeenCalledTimes(1)
      expect(openedNames()).toEqual([])
    })
  })
})
