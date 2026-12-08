import { act, renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import {
  StorageExplorerNavigationProvider,
  useStorageExplorerNavigation,
} from './StorageExplorerNavigation'
import { parseSearch } from '@/lib/router-search-params'
import { Route as BucketRoute } from '@/routes/project/$ref/storage/files/buckets/$bucketId'
import { createTestRouter, CustomWrapper } from '@/tests/lib/custom-render'

const { mockUseStorageExplorerStateSnapshot } = vi.hoisted(() => ({
  mockUseStorageExplorerStateSnapshot: vi.fn(),
}))

vi.mock('@/state/storage-explorer', () => ({
  useStorageExplorerStateSnapshot: () => mockUseStorageExplorerStateSnapshot(),
}))

function makeFolder(name: string): StorageItem {
  return {
    id: null,
    name,
    type: STORAGE_ROW_TYPES.FOLDER,
    status: STORAGE_ROW_STATUS.READY,
    metadata: null,
    isCorrupted: false,
    created_at: null,
    updated_at: null,
    last_accessed_at: null,
  }
}

function makeFile(name: string): StorageItem {
  return { ...makeFolder(name), id: name, type: STORAGE_ROW_TYPES.FILE }
}

function makeColumn(name: string, items: StorageItem[] = [], hasMoreItems = false) {
  return { id: name, name, path: '', status: STORAGE_ROW_STATUS.READY, items, hasMoreItems }
}

/**
 * `openedFolders` excludes the bucket root, so a store at `images/2024` has three
 * columns and two opened folders.
 */
function createSnapshot({
  openedFolders = [] as StorageItem[],
  columns = [makeColumn('my-bucket')],
  selectedFilePreview = undefined as any,
} = {}) {
  return {
    selectedBucket: { id: 'bucket-id', name: 'my-bucket' },
    columns,
    openedFolders,
    selectedFilePreview,
    fetchFoldersByPath: vi.fn().mockResolvedValue({ missingPaths: [] }),
    fetchFolderContents: vi.fn().mockResolvedValue(undefined),
    openFolder: vi.fn().mockResolvedValue(undefined),
    popColumn: vi.fn(),
    popColumnAtIndex: vi.fn(),
    popOpenedFolders: vi.fn(),
    popOpenedFoldersAtIndex: vi.fn(),
    clearSelectedItems: vi.fn(),
    setSelectedFilePreview: vi.fn(),
  }
}

const BUCKET_PATH = '/project/default/storage/files/buckets/my-bucket'

function renderWithProvider({
  searchParams = '',
  searchString = '',
  isBucketReady = true,
}: {
  searchParams?: string
  searchString?: string
  isBucketReady?: boolean
} = {}) {
  const router = createTestRouter(`${BUCKET_PATH}${searchParams}`, undefined, {
    routeId: '/project/$ref/storage/files/buckets/$bucketId',
    validateSearch: BucketRoute.options.validateSearch,
  })
  const pushSpy = vi.spyOn(router.history, 'push')
  const replaceSpy = vi.spyOn(router.history, 'replace')

  const utils = renderHook(() => useStorageExplorerNavigation(), {
    wrapper: ({ children }: PropsWithChildren) => (
      <CustomWrapper router={router}>
        <StorageExplorerNavigationProvider
          isBucketReady={isBucketReady}
          searchString={searchString}
        >
          {children}
        </StorageExplorerNavigationProvider>
      </CustomWrapper>
    ),
  })

  return {
    ...utils,
    router,
    pushSpy,
    replaceSpy,
    getTotalHistoryWrites: () => pushSpy.mock.calls.length + replaceSpy.mock.calls.length,
    getSearchParams: () => new URLSearchParams(router.state.location.searchStr),
    setSearchParams: (next: string) =>
      router.navigate({
        search: parseSearch(next) as never,
        replace: true,
      }),
  }
}

describe('StorageExplorerNavigation', () => {
  beforeEach(() => {
    mockUseStorageExplorerStateSnapshot.mockReset()
  })

  it('restores the column stack from ?path on mount', async () => {
    const snapshot = createSnapshot({ columns: [] })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    renderWithProvider({ searchParams: '?path=images/2024' })

    await waitFor(() => {
      expect(snapshot.fetchFoldersByPath).toHaveBeenCalledWith({
        paths: ['images', '2024'],
        searchString: '',
        showLoading: true,
      })
    })
    expect(snapshot.fetchFoldersByPath).toHaveBeenCalledTimes(1)
  })

  it('fetches the bucket root when there is no ?path', async () => {
    const snapshot = createSnapshot({ columns: [] })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    renderWithProvider()

    await waitFor(() => {
      expect(snapshot.fetchFoldersByPath).toHaveBeenCalledWith({
        paths: [],
        searchString: '',
        showLoading: true,
      })
    })
  })

  it('does not fetch until the bucket is ready', async () => {
    const snapshot = createSnapshot({ columns: [] })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    renderWithProvider({ searchParams: '?path=images', isBucketReady: false })

    await Promise.resolve()
    expect(snapshot.fetchFoldersByPath).not.toHaveBeenCalled()
  })

  it('drills down through the store without re-fetching the whole path', async () => {
    // Store and URL already agree on `images`; opening a child must not trigger a restore.
    const snapshot = createSnapshot({
      openedFolders: [makeFolder('images')],
      columns: [makeColumn('my-bucket'), makeColumn('images')],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { result } = renderWithProvider({ searchParams: '?path=images' })

    await act(async () => {
      await result.current.openFolderAtIndex(1, makeFolder('2024'))
    })

    expect(snapshot.openFolder).toHaveBeenCalledTimes(1)
    expect(snapshot.openFolder).toHaveBeenCalledWith(1, expect.objectContaining({ name: '2024' }))
    expect(snapshot.fetchFoldersByPath).not.toHaveBeenCalled()
  })

  it('writes the URL with push history when jumping to a path and lets the restore effect fetch it', async () => {
    const snapshot = createSnapshot({
      openedFolders: [makeFolder('images')],
      columns: [makeColumn('my-bucket'), makeColumn('images')],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { result, pushSpy, replaceSpy, getSearchParams } = renderWithProvider({
      searchParams: '?path=images',
    })

    await act(async () => {
      result.current.navigateToPath(['archive', '2025'])
    })

    await waitFor(() => expect(getSearchParams().get('path')).toBe('archive/2025'))
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(replaceSpy).not.toHaveBeenCalled()
  })

  it('pushes folder navigation, replaces file preview, and clears ?path on Back navigation', async () => {
    // Guards the E2E Back-navigation invariant (`storage.spec.ts`): opening a folder pushes
    // history, previewing a file replaces that entry, and Back walks up to bucket root.
    const folder = makeFolder('images')
    const file = makeFile('photo.png')
    const snapshot = createSnapshot({
      columns: [makeColumn('my-bucket', [folder])],
    })
    snapshot.openFolder.mockImplementation(async () => {
      snapshot.openedFolders = [folder]
      snapshot.columns = [makeColumn('my-bucket', [folder]), makeColumn('images', [file])]
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { result, router, rerender, pushSpy, replaceSpy, getSearchParams } = renderWithProvider()
    const initialHistoryLength = router.history.length

    await act(async () => {
      await result.current.openFolderAtIndex(0, folder)
    })
    act(() => {
      rerender()
    })

    await waitFor(() => expect(getSearchParams().get('path')).toBe('images'))
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(router.history.length).toBe(initialHistoryLength + 1)

    await act(async () => {
      result.current.setPreviewedFile({ ...file, columnIndex: 1 })
    })

    await waitFor(() => {
      expect(getSearchParams().get('path')).toBe('images')
      expect(getSearchParams().get('preview')).toBe('photo.png')
    })
    expect(replaceSpy).toHaveBeenCalledTimes(1)
    expect(router.history.length).toBe(initialHistoryLength + 1)

    await act(async () => {
      router.history.back()
    })

    await waitFor(() => {
      expect(getSearchParams().get('path')).toBeNull()
      expect(getSearchParams().get('preview')).toBeNull()
      expect(snapshot.fetchFoldersByPath).toHaveBeenLastCalledWith({
        paths: [],
        searchString: '',
        showLoading: true,
      })
    })
  })

  it('falls back to the bucket root when a path segment no longer exists', async () => {
    const snapshot = createSnapshot({ columns: [] })
    snapshot.fetchFoldersByPath
      .mockResolvedValueOnce({ missingPaths: ['2024'] })
      .mockResolvedValue({ missingPaths: [] })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { pushSpy, replaceSpy, getSearchParams } = renderWithProvider({
      searchParams: '?path=images/2024',
    })

    // Re-fetches the root rather than leaving the store on the dead path
    await waitFor(() => {
      expect(snapshot.fetchFoldersByPath).toHaveBeenCalledWith({
        paths: [],
        searchString: '',
        showLoading: true,
      })
    })
    // ...and corrects the URL to match, without a history entry
    await waitFor(() => expect(getSearchParams().get('path')).toBeNull())
    expect(replaceSpy).toHaveBeenCalledTimes(1)
    expect(pushSpy).not.toHaveBeenCalled()
  })

  it('keeps ?preview while the listing is incomplete, and resolves it once a later page brings the file in', async () => {
    // The file sits beyond the first LIMIT-sized page, so it is absent from the initial
    // listing. Dropping the param would lose the deep link; instead it is kept, and the
    // preview opens when pagination loads it.
    const snapshot = createSnapshot({
      columns: [makeColumn('my-bucket', [makeFile('other.png')], true)],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { rerender, getTotalHistoryWrites } = renderWithProvider({
      searchParams: '?preview=a.png',
    })
    await Promise.resolve()
    expect(getTotalHistoryWrites()).toBe(0)
    expect(snapshot.setSelectedFilePreview).not.toHaveBeenCalled()

    mockUseStorageExplorerStateSnapshot.mockReturnValue({
      ...snapshot,
      columns: [makeColumn('my-bucket', [makeFile('other.png'), makeFile('a.png')], false)],
    })
    await act(async () => {
      rerender()
    })

    expect(snapshot.setSelectedFilePreview).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'a.png' })
    )
  })

  it('drops ?preview when the file is gone from a complete listing', async () => {
    const snapshot = createSnapshot({
      columns: [makeColumn('my-bucket', [makeFile('other.png')])],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { replaceSpy, pushSpy, getSearchParams } = renderWithProvider({
      searchParams: '?preview=a.png',
    })

    await waitFor(() => expect(getSearchParams().get('preview')).toBeNull())
    expect(replaceSpy).toHaveBeenCalledTimes(1)
    expect(pushSpy).not.toHaveBeenCalled()
  })

  it('records an opened preview in ?preview without adding a history entry', async () => {
    const snapshot = createSnapshot({
      columns: [makeColumn('my-bucket', [makeFile('a.png')])],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { result, pushSpy, replaceSpy, getSearchParams } = renderWithProvider()

    await act(async () => {
      result.current.setPreviewedFile({ ...makeFile('a.png'), columnIndex: 0 })
    })

    expect(snapshot.setSelectedFilePreview).toHaveBeenCalled()
    await waitFor(() => expect(getSearchParams().get('preview')).toBe('a.png'))
    expect(replaceSpy).toHaveBeenCalledTimes(1)
    expect(pushSpy).not.toHaveBeenCalled()
  })

  it('restores a previewed file from ?preview once its column has loaded', async () => {
    const snapshot = createSnapshot({
      columns: [makeColumn('my-bucket', [makeFile('a.png')])],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    renderWithProvider({ searchParams: '?preview=a.png' })

    await waitFor(() => {
      expect(snapshot.setSelectedFilePreview).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'a.png', columnIndex: 0 })
      )
    })
  })

  it('does not let a stale ?preview revert a freshly previewed file', async () => {
    // Clicking a file mutates the store synchronously; the URL is written a render later.
    // On that in-between render `?preview` still names the *previous* file, which is very
    // much still in the column — so without a "which side moved" guard this effect finds
    // it and pushes the preview back, undoing the click.
    const columns = [makeColumn('my-bucket', [makeFile('a.png'), makeFile('b.png')])]
    const snapshot = createSnapshot({
      columns,
      selectedFilePreview: { ...makeFile('a.png'), columnIndex: 0 },
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { rerender } = renderWithProvider({ searchParams: '?preview=a.png' })
    snapshot.setSelectedFilePreview.mockClear()

    // Store now previews b.png while the URL still says a.png
    mockUseStorageExplorerStateSnapshot.mockReturnValue({
      ...snapshot,
      selectedFilePreview: { ...makeFile('b.png'), columnIndex: 0 },
    })
    await act(async () => {
      rerender()
    })

    expect(snapshot.setSelectedFilePreview).not.toHaveBeenCalled()
  })

  it('collapses the stack and records the file in a single URL write', async () => {
    // The file sits in the bucket root while the store is a level deeper, so selecting it
    // has to drop `path` and add `preview` at once — two writes would leave `images`
    // paired with a root-level file in history.
    const snapshot = createSnapshot({
      openedFolders: [makeFolder('images')],
      columns: [makeColumn('my-bucket', [makeFile('a.png')]), makeColumn('images')],
    })
    snapshot.popColumnAtIndex.mockImplementation((index: number) => {
      snapshot.columns = snapshot.columns.slice(0, index + 1)
    })
    snapshot.popOpenedFoldersAtIndex.mockImplementation((index: number) => {
      snapshot.openedFolders = snapshot.openedFolders.slice(0, index + 1)
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { result, pushSpy, replaceSpy, getSearchParams } = renderWithProvider({
      searchParams: '?path=images',
    })

    await act(async () => {
      result.current.setPreviewedFile({ ...makeFile('a.png'), columnIndex: 0 })
    })

    await waitFor(() => expect(getSearchParams().get('preview')).toBe('a.png'))
    expect(getSearchParams().get('path')).toBeNull()
    // Collapsing columns is a navigation, so Back returns to the deeper folder in one push
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(replaceSpy).not.toHaveBeenCalled()
    expect(snapshot.popColumnAtIndex).toHaveBeenCalledWith(0)
  })

  it('applies a ?path change that lands mid-restore instead of overwriting it', async () => {
    const releases: (() => void)[] = []
    const snapshot = createSnapshot({ columns: [] })
    snapshot.fetchFoldersByPath.mockImplementation(async ({ paths }: { paths: string[] }) => {
      await new Promise<void>((resolve) => releases.push(resolve))
      // A restore always lands the store on the path it was started for
      snapshot.openedFolders = paths.map(makeFolder)
      snapshot.columns = [makeColumn('my-bucket'), ...paths.map((path) => makeColumn(path))]
      return { missingPaths: [] }
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { pushSpy, replaceSpy, rerender, setSearchParams } = renderWithProvider({
      searchParams: '?path=images/2024',
    })
    await waitFor(() => expect(snapshot.fetchFoldersByPath).toHaveBeenCalledTimes(1))

    // Back, while the first restore is still in flight
    await act(async () => {
      await setSearchParams('?path=images')
    })
    pushSpy.mockClear()
    replaceSpy.mockClear()

    await act(async () => {
      releases.shift()!()
    })
    act(() => rerender())

    // Finishing the first restore must not write `images/2024` back over the newer URL
    expect(pushSpy).not.toHaveBeenCalled()
    expect(replaceSpy).not.toHaveBeenCalled()
    await waitFor(() => expect(snapshot.fetchFoldersByPath).toHaveBeenCalledTimes(2))
    expect(snapshot.fetchFoldersByPath).toHaveBeenLastCalledWith({
      paths: ['images'],
      searchString: '',
      showLoading: true,
    })
  })

  it('swaps the preview when ?preview names a same-named file in another folder', async () => {
    const snapshot = createSnapshot({
      openedFolders: [makeFolder('archive')],
      columns: [
        makeColumn('my-bucket'),
        makeColumn('archive', [{ ...makeFile('photo.png'), id: 'archive/photo.png' }]),
      ],
      selectedFilePreview: { ...makeFile('photo.png'), id: 'images/photo.png', columnIndex: 1 },
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    renderWithProvider({ searchParams: '?path=archive&preview=photo.png' })

    await waitFor(() => {
      expect(snapshot.setSelectedFilePreview).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'archive/photo.png', columnIndex: 1 })
      )
    })
  })

  it('leaves ?preview alone while a search is narrowing the folder listing', async () => {
    const snapshot = createSnapshot({
      columns: [makeColumn('my-bucket', [makeFile('other.png')])],
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    const { getTotalHistoryWrites } = renderWithProvider({
      searchParams: '?preview=a.png',
      searchString: 'other',
    })

    await act(async () => {})
    expect(getTotalHistoryWrites()).toBe(0)
    expect(snapshot.setSelectedFilePreview).not.toHaveBeenCalled()
  })

  it('refetches the bucket root when switching buckets without a path', async () => {
    // The provider is keyed per project, not per bucket, so the store can still hold
    // the previous bucket's columns.
    const snapshot = createSnapshot({ columns: [makeColumn('another-bucket')] })
    mockUseStorageExplorerStateSnapshot.mockReturnValue(snapshot)

    renderWithProvider()

    await waitFor(() => expect(snapshot.fetchFoldersByPath).toHaveBeenCalled())
  })
})
