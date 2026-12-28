import { QueryClientProvider } from '@tanstack/react-query'
import { act, render, renderHook, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LOCAL_STORAGE_KEYS } from 'common'
import { HttpResponse } from 'msw'
import { NuqsTestingAdapter, type OnUrlUpdateFunction } from 'nuqs/adapters/testing'
import { Fragment, type PropsWithChildren } from 'react'
import { Toaster } from 'sonner'
import { useSnapshot } from 'valtio'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
} from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { ArchivedFilesProvider } from './ArchivedFilesContext'
import { getColumnQueryOptions } from './columnQuery.utils'
import {
  StorageExplorerNavigationProvider,
  useStorageExplorerNavigation,
} from './StorageExplorerNavigation'
import { useStorageExplorerColumn } from './useStorageExplorerColumn'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { getLocalStorageQueryKey } from '@/hooks/misc/useLocalStorage'
import { createStorageExplorerState, type StorageExplorerState } from '@/state/storage-explorer'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const store = vi.hoisted(() => ({ current: undefined as unknown }))

vi.mock('@/state/storage-explorer', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/state/storage-explorer')>()),
  useStorageExplorerStateSnapshot: () => useSnapshot(store.current as StorageExplorerState),
}))

vi.mock(
  '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext',
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext')
    >()),
    useIsStorageVersioningEnabled: () => true,
    useFeaturePreviewContext: () => ({ flags: {}, isInitialized: true, onUpdateFlag: () => {} }),
  })
)

const PROJECT_REF = 'test-ref'
const makeBucket = (id: string) => ({ id, name: id, public: false }) as Bucket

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

const emptyFolderPage = () => page({ objects: [file('.emptyFolderPlaceholder')] })

type ListRequest = {
  prefix: string
  cursor?: string
  bucketId: string
  with_delimiter?: boolean
}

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
  const { isPending, isError, hasMoreItems, fetchNextPage } = useStorageExplorerColumn(index)
  return (
    <>
      {!isPending && <p>Column {index} loaded</p>}
      {isError && <p>Column {index} failed</p>}
      {hasMoreItems && (
        <button tabIndex={0} onClick={() => fetchNextPage()}>
          Load more {index}
        </button>
      )}
    </>
  )
}

/** List view mounts only the deepest column. */
const Columns = ({ isListView }: { isListView: boolean }) => {
  const snap = useSnapshot(store.current as StorageExplorerState)
  if (snap.restoredBucketId !== snap.selectedBucket.id) return null
  const count = snap.openedFolders.length + 1
  return Array.from({ length: count }, (_, index) =>
    isListView && index !== count - 1 ? null : <Column key={index} index={index} />
  )
}

function renderWithProvider({
  searchParams = '',
  searchString = '',
  isBucketReady = true,
  isListView = false,
  withArchive = false,
} = {}) {
  render(<Toaster />)
  const ArchiveProvider = withArchive ? ArchivedFilesProvider : Fragment
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>()
  let currentSearchParams = searchParams
  const utils = renderHook(() => useStorageExplorerNavigation(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={getQueryClient()}>
        <NuqsTestingAdapter searchParams={currentSearchParams} onUrlUpdate={onUrlUpdate} hasMemory>
          <ArchiveProvider>
            <StorageExplorerNavigationProvider
              isBucketReady={isBucketReady}
              searchString={searchString}
            >
              <Columns isListView={isListView} />
              {children}
            </StorageExplorerNavigationProvider>
          </ArchiveProvider>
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

  const listingsSettled = () => waitFor(() => expect(getQueryClient().isFetching()).toBe(0))
  const getQueryKey = (path: string) =>
    getColumnQueryOptions({
      projectRef: PROJECT_REF,
      bucketId: 'bucket-a',
      path,
      sortBy: { column: STORAGE_SORT_BY.NAME, order: STORAGE_SORT_BY_ORDER.ASC },
    }).queryKey

  beforeEach(() => {
    localStorage.clear()
    getQueryClient().clear()
    state = createStorageExplorerState({
      projectRef: PROJECT_REF,
      connectionString: '',
      bucket: makeBucket('bucket-a'),
      resumableUploadUrl: '',
      clientEndpoint: '',
    })
    store.current = state
  })

  describe('restoring ?path', () => {
    it('waits for the bucket to be ready', async () => {
      renderWithProvider({ searchParams: '?path=images', isBucketReady: false })
      await act(async () => {})

      expect(state.restoredBucketId).toBeUndefined()
      expect(state.openedFolders).toEqual([])
    })

    it('opens every folder before any listing has returned', async () => {
      mockListV2(() => new Promise<never>(() => {}))
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images/2024' })

      await waitFor(() => expect(state.openedFolders).toEqual(['images', '2024']))
      expect(state.restoredBucketId).toBe('bucket-a')
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('restores the path written by jumping to a folder', async () => {
      mockListV2(({ prefix }) =>
        prefix === '' ? page({ folders: ['archive'] }) : emptyFolderPage()
      )
      const { result, lastUrlUpdate } = renderWithProvider()

      act(() => result.current.navigateToPath(['archive']))

      await waitFor(() => expect(state.openedFolders).toEqual(['archive']))
      expect(lastUrlUpdate()).toEqual({ params: { path: 'archive' }, history: 'push' })
    })

    it('ignores the old listing when ?path changes mid-restore', async () => {
      const stale = Promise.withResolvers<StorageObjectsPage>()
      const requests = mockListV2(({ prefix }) =>
        prefix === 'images/2024/' ? stale.promise : emptyFolderPage()
      )
      const { onUrlUpdate, setSearchParams } = renderWithProvider({
        searchParams: '?path=images/2024',
      })
      await waitFor(() =>
        expect(requests.some(({ prefix }) => prefix === 'images/2024/')).toBe(true)
      )

      setSearchParams('?path=archive')
      await waitFor(() => expect(state.openedFolders).toEqual(['archive']))
      await act(async () => stale.resolve(page()))
      await listingsSettled()

      expect(state.openedFolders).toEqual(['archive'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('ignores the old listing when the bucket changes mid-restore', async () => {
      const stale = Promise.withResolvers<StorageObjectsPage>()
      const requests = mockListV2(({ prefix, bucketId }) =>
        prefix === 'images/' && bucketId === 'bucket-a' ? stale.promise : emptyFolderPage()
      )
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })
      await waitFor(() => expect(requests.some(({ prefix }) => prefix === 'images/')).toBe(true))

      act(() => state.setSelectedBucket(makeBucket('bucket-b')))
      await waitFor(() => expect(state.restoredBucketId).toBe('bucket-b'))
      await act(async () => stale.resolve(page()))
      await listingsSettled()

      expect(state.openedFolders).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })
  })

  describe('missing folders', () => {
    it.each([
      {
        searchParams: '?path=images/deleted&preview=gone.txt',
        opened: ['images'],
        params: { path: 'images' },
        closed: 'deleted',
        isListView: false,
      },
      {
        searchParams: '?path=deleted/nested',
        opened: [],
        params: {},
        closed: 'deleted',
        isListView: false,
      },
      {
        searchParams: '?path=images/deleted/nested',
        opened: ['images'],
        params: { path: 'images' },
        closed: 'deleted',
        isListView: true,
      },
    ])(
      'closes up to the last existing folder of $searchParams (list view: $isListView)',
      async ({ searchParams, opened, params, closed, isListView }) => {
        mockListV2(({ prefix }) => {
          if (prefix === '') return page({ folders: ['images'] })
          if (prefix === 'images/') return page({ objects: [file('a.png')] })
          return page()
        })
        const { lastUrlUpdate } = renderWithProvider({ searchParams, isListView })

        await waitFor(() => expect(state.openedFolders).toEqual(opened))
        await waitFor(() => expect(lastUrlUpdate()).toEqual({ params, history: 'replace' }))
        await listingsSettled()
        expect(state.openedFolders).toEqual(opened)
        expect(await screen.findByText(`Folder "${closed}" doesn't exist`)).toBeInTheDocument()
        expect(screen.getAllByText(/doesn't exist/)).toHaveLength(1)
      }
    )

    it('keeps a folder that only holds its placeholder', async () => {
      mockListV2(() => emptyFolderPage())
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })

      await waitFor(() => expect(state.openedFolders).toEqual(['images']))
      await listingsSettled()

      expect(state.openedFolders).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('does not rely on a cached parent listing from an earlier visit', async () => {
      getQueryClient().setQueryData(getQueryKey(''), { pages: [page()], pageParams: [undefined] })
      mockListV2(() => page({ objects: [file('a.png')] }))
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })

      await waitFor(() => expect(state.openedFolders).toEqual(['images']))
      await listingsSettled()

      expect(state.openedFolders).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('keeps the folder while a search is narrowing its listing', async () => {
      state.itemSearchString = 'logo'
      state.debouncedSearchString = 'logo'
      const requests = mockListV2(() => page())
      const { onUrlUpdate } = renderWithProvider({
        searchParams: '?path=images',
        searchString: 'logo',
      })

      await waitFor(() => expect(requests.length).toBeGreaterThan(0))
      await listingsSettled()

      expect(state.openedFolders).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('keeps the folder when its listing fails', async () => {
      addAPIMock({
        method: 'post',
        path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
        response: () =>
          HttpResponse.json<APIErrorBody>({ message: 'Listing failed' }, { status: 500 }),
      })
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })

      await screen.findByText('Column 1 failed')
      expect(state.openedFolders).toEqual(['images'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })

    it('keeps the folder when refreshing it fails, however empty it looked before', async () => {
      let isFailing = false
      addAPIMock({
        method: 'post',
        path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
        response: () =>
          isFailing
            ? HttpResponse.json<APIErrorBody>({ message: 'Listing failed' }, { status: 500 })
            : HttpResponse.json<StorageObjectsPage>(page()),
      })
      const { result } = renderWithProvider()
      await screen.findByText('Column 0 loaded')
      // A pending row is what holds an empty folder open until the refresh clears it
      act(() => {
        state.addPendingRow('', {
          type: STORAGE_ROW_TYPES.FOLDER,
          name: 'brand-new',
          status: STORAGE_ROW_STATUS.READY,
          metadata: null,
        })
        result.current.openFolderAtIndex(0, makeFolder('brand-new'))
      })
      await screen.findByText('Column 1 loaded')
      await listingsSettled()

      isFailing = true
      await act(() => state.refetchAllOpenedFolders())

      await screen.findByText('Column 1 failed')
      expect(state.pendingRows).toEqual({})
      expect(state.openedFolders).toEqual(['brand-new'])
    })

    it('only closes the folder once its last page is empty too', async () => {
      mockListV2(({ prefix, cursor }) => {
        if (prefix === '') return page({ folders: ['images'] })
        return page(cursor ? {} : { nextCursor: 'page-2' })
      })
      renderWithProvider({ searchParams: '?path=images' })

      const loadMore = await screen.findByRole('button', { name: 'Load more 1' })
      await listingsSettled()
      expect(state.openedFolders).toEqual(['images'])

      await userEvent.click(loadMore)

      await waitFor(() => expect(state.openedFolders).toEqual([]))
    })

    it('closes a folder emptied since it was opened, and re-reads its parent', async () => {
      let isEmptied = false
      mockListV2(({ prefix }) => {
        if (prefix === '') return page({ folders: isEmptied ? [] : ['images'] })
        return isEmptied ? page() : page({ objects: [file('a.png')] })
      })
      const { lastUrlUpdate } = renderWithProvider({ searchParams: '?path=images' })
      await waitFor(() => expect(state.getColumnItems('images')).toHaveLength(1))

      isEmptied = true
      await act(() => state.refetchAllOpenedFolders())

      await waitFor(() => expect(state.openedFolders).toEqual([]))
      await waitFor(() => expect(lastUrlUpdate()).toEqual({ params: {}, history: 'replace' }))
      await waitFor(() => expect(state.getColumnItems('')).toEqual([]))
      expect(getQueryClient().getQueryData(getQueryKey('images'))).toBeUndefined()
    })

    it('drops the row of a missing folder from a parent that no column is showing', async () => {
      let isDeleted = false
      mockListV2(({ prefix }) => {
        if (prefix === '') return page({ folders: isDeleted ? [] : ['images'] })
        return page()
      })
      const { result } = renderWithProvider({ isListView: true })
      await waitFor(() => expect(state.getColumnItems('')).toHaveLength(1))

      isDeleted = true
      act(() => result.current.openFolderAtIndex(0, makeFolder('images')))

      await waitFor(() => expect(state.openedFolders).toEqual([]))
      await waitFor(() => expect(state.getColumnItems('')).toEqual([]))
    })

    it('closes an empty folder that its parent still lists', async () => {
      const orphan = Promise.withResolvers<StorageObjectsPage>()
      mockListV2(({ prefix }) => (prefix === '' ? page({ folders: ['orphan'] }) : orphan.promise))
      const { result, lastUrlUpdate } = renderWithProvider()
      await waitFor(() => expect(state.getColumnItems('')).toHaveLength(1))

      act(() => result.current.openFolderAtIndex(0, makeFolder('orphan')))
      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { path: 'orphan' }, history: 'push' })
      )
      await act(async () => orphan.resolve(page()))

      await waitFor(() => expect(lastUrlUpdate()).toEqual({ params: {}, history: 'replace' }))
      expect(state.openedFolders).toEqual([])
    })

    it('keeps a folder that is still being created', async () => {
      mockListV2(() => page())
      const { result } = renderWithProvider()
      await waitFor(() => expect(getQueryClient().getQueryData(getQueryKey(''))).toBeDefined())

      act(() => {
        state.addPendingRow('', {
          type: STORAGE_ROW_TYPES.FOLDER,
          name: 'brand-new',
          status: STORAGE_ROW_STATUS.READY,
          metadata: null,
        })
        result.current.openFolderAtIndex(0, makeFolder('brand-new'))
      })
      await waitFor(() =>
        expect(getQueryClient().getQueryData(getQueryKey('brand-new'))).toBeDefined()
      )
      await listingsSettled()

      expect(state.openedFolders).toEqual(['brand-new'])

      // Only the pending row was holding it open
      act(() => state.clearOverlay())

      await waitFor(() => expect(state.openedFolders).toEqual([]))
    })
  })

  describe('missing folders with archived files shown', () => {
    const archivedRows = [
      { ...file('docs/old.txt'), version: 'marker', is_delete_marker: true },
      {
        ...file('docs/old.txt'),
        version: 'v1',
        is_delete_marker: false,
        archived_at: '2024-01-02T00:00:00Z',
      },
    ]

    beforeEach(() => {
      const key = LOCAL_STORAGE_KEYS.STORAGE_PREFERENCE(PROJECT_REF)
      const preference = {
        sortBy: STORAGE_SORT_BY.NAME,
        sortByOrder: STORAGE_SORT_BY_ORDER.ASC,
        showArchivedInline: true,
      }
      localStorage.setItem(key, JSON.stringify(preference))
      // Loaded ahead of any listing, as in the browser; a mocked request can otherwise beat it
      getQueryClient().setQueryData(getLocalStorageQueryKey(key), preference)
    })

    it.each(['the listing', 'the archive'])(
      'keeps a folder whose files are all archived when %s arrives first',
      async (first) => {
        const listing = Promise.withResolvers<StorageObjectsPage>()
        const archive = Promise.withResolvers<StorageObjectsPage>()
        mockListV2(({ with_delimiter, prefix }) => {
          if (with_delimiter === false) return archive.promise
          return prefix === 'docs/' ? listing.promise : page({ folders: ['docs'] })
        })
        const { onUrlUpdate } = renderWithProvider({
          searchParams: '?path=docs',
          withArchive: true,
        })
        const resolveListing = () => act(async () => listing.resolve(page()))
        const resolveArchive = () =>
          act(async () => archive.resolve(page({ objects: archivedRows })))

        await (first === 'the listing' ? resolveListing() : resolveArchive())
        await (first === 'the listing' ? resolveArchive() : resolveListing())
        await screen.findByText('Column 1 loaded')
        await listingsSettled()

        expect(state.openedFolders).toEqual(['docs'])
        expect(onUrlUpdate).not.toHaveBeenCalled()
      }
    )

    it('closes a folder with nothing archived in it', async () => {
      mockListV2(({ with_delimiter }) =>
        page(with_delimiter === false ? { objects: archivedRows } : {})
      )
      renderWithProvider({ searchParams: '?path=deleted', withArchive: true })

      await waitFor(() => expect(state.openedFolders).toEqual([]))
    })

    /** Opens an archived-only folder, then returns what a restore or a window focus triggers. */
    const openArchivedFolder = async () => {
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=docs', withArchive: true })
      const archiveKey = storageKeys.archivedObjects(PROJECT_REF, 'bucket-a')
      await screen.findByText('Column 1 loaded')
      await waitFor(() => expect(getQueryClient().getQueryData(archiveKey)).toBeDefined())
      await listingsSettled()
      return {
        onUrlUpdate,
        rereadArchive: () =>
          act(() => getQueryClient().invalidateQueries({ queryKey: archiveKey })),
      }
    }

    it('re-reads the folder when its files leave the archive, rather than closing it', async () => {
      let isRestored = false
      mockListV2(({ with_delimiter }) => {
        if (with_delimiter === false) return page({ objects: isRestored ? [] : archivedRows })
        return page(isRestored ? { objects: [file('old.txt')] } : {})
      })
      const { onUrlUpdate, rereadArchive } = await openArchivedFolder()

      isRestored = true
      await rereadArchive()

      await waitFor(() => expect(state.getColumnItems('docs')).toHaveLength(1))
      expect(state.openedFolders).toEqual(['docs'])
      expect(onUrlUpdate).not.toHaveBeenCalled()
    })
  })

  describe('?preview', () => {
    it('opens the file once the nested column has loaded', async () => {
      const images = Promise.withResolvers<StorageObjectsPage>()
      mockListV2(({ prefix }) => (prefix === '' ? page({ folders: ['images'] }) : images.promise))
      const { onUrlUpdate } = renderWithProvider({ searchParams: '?path=images&preview=a.png' })

      await waitFor(() => expect(state.openedFolders).toEqual(['images']))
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
      await waitFor(() => expect(state.getColumnItems('')).toHaveLength(1))

      act(() =>
        result.current.setPreviewedFile({ ...state.getColumnItems('')![0], columnIndex: 0 })
      )

      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { preview: 'a.png' }, history: 'replace' })
      )
      expect(state.selectedFilePreview?.name).toBe('a.png')
    })

    it('does not revert a freshly previewed file to the one still in the URL', async () => {
      mockListV2(() => page({ objects: [file('a.png'), file('b.png')] }))
      renderWithProvider({ searchParams: '?preview=a.png' })
      await waitFor(() => expect(state.selectedFilePreview?.name).toBe('a.png'))

      // The store moves first; the URL still names the previous file, which is still listed
      await act(async () => {
        state.setSelectedFilePreview({ ...state.getColumnItems('')![1], columnIndex: 0 })
      })

      expect(state.selectedFilePreview?.name).toBe('b.png')
    })

    it('collapses the columns and records the file in a single URL write', async () => {
      mockListV2(({ prefix }) =>
        prefix === '' ? page({ folders: ['images'], objects: [file('a.png')] }) : emptyFolderPage()
      )
      const { result, onUrlUpdate, lastUrlUpdate } = renderWithProvider({
        searchParams: '?path=images',
      })
      await waitFor(() => expect(state.getColumnItems('')).toHaveLength(2))
      await listingsSettled()
      const rootFile = state.getColumnItems('')!.find((item) => item.name === 'a.png')!

      act(() => result.current.setPreviewedFile({ ...rootFile, columnIndex: 0 }))

      // Collapsing columns is a navigation, so Back returns to the deeper folder
      await waitFor(() =>
        expect(lastUrlUpdate()).toEqual({ params: { preview: 'a.png' }, history: 'push' })
      )
      expect(onUrlUpdate).toHaveBeenCalledTimes(1)
      expect(state.openedFolders).toEqual([])
    })
  })
})
