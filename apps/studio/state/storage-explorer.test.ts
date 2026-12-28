// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { createElement, type PropsWithChildren } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'

import {
  createStorageExplorerState,
  StorageExplorerStateContextProvider,
  useStorageExplorerState,
} from './storage-explorer'
import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
} from '@/components/interfaces/Storage/Storage.constants'
import type { StorageItem } from '@/components/interfaces/Storage/Storage.types'
import {
  getColumnItems,
  refetchAllOpenedFolders,
  restoreOpenedFolders,
  selectRangeItems,
} from '@/components/interfaces/Storage/StorageExplorer/columnListings.utils'
import {
  getColumnQueryOptions,
  type ColumnSortBy,
} from '@/components/interfaces/Storage/StorageExplorer/columnQuery.utils'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { addAPIMock } from '@/tests/lib/msw'

function makeBucket(id: string): Bucket {
  return {
    id,
    name: id,
    owner: 'owner',
    public: false,
    type: 'STANDARD',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  } as Bucket
}

type ListedObject = StorageObjectsPage['objects'][number]

function makeListedObject(name: string): ListedObject {
  return {
    id: name,
    name,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_accessed_at: '2024-01-01T00:00:00Z',
    metadata: { size: 1, mimetype: 'image/png' },
  }
}

const FOLDER_LISTING: StorageObjectsPage = {
  folders: [{ name: 'shared/' }],
  objects: [],
  hasNext: false,
}

const EMPTY_LISTING: StorageObjectsPage = { folders: [], objects: [], hasNext: false }

const DEFAULT_SORT: ColumnSortBy = {
  column: STORAGE_SORT_BY.NAME,
  order: STORAGE_SORT_BY_ORDER.ASC,
}

function createState(bucket: Bucket) {
  return createStorageExplorerState({ projectRef: 'test-ref', bucketId: bucket.id })
}

type ExplorerState = ReturnType<typeof createState>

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

function getColumnQueryKey(state: ExplorerState, path: string, search?: string) {
  return getColumnQueryOptions({
    projectRef: state.projectRef,
    bucketId: state.bucketId,
    path,
    sortBy: DEFAULT_SORT,
    search,
  }).queryKey
}

/** Puts a listing into the query cache the way the column hook would have loaded it. */
function seedColumn(
  state: ExplorerState,
  path: string,
  page: Partial<StorageObjectsPage> = {},
  search?: string
) {
  getQueryClient().setQueryData(getColumnQueryKey(state, path, search), {
    pages: [{ ...EMPTY_LISTING, ...page }],
    pageParams: [undefined],
  })
}

beforeEach(() => {
  localStorage.clear()
  getQueryClient().clear()
})

describe('restoreOpenedFolders', () => {
  it('keeps the listings and overlay of shared columns and resets the changed ones', () => {
    const state = createState(makeBucket('bucket-a'))
    state.openedFolders = [makeFolder('images'), makeFolder('2024')]
    state.debouncedSearchString = 'logo'
    seedColumn(state, '')
    seedColumn(state, 'images')
    seedColumn(state, 'images/2025', {}, 'logo')
    state.setRowStatus('', { name: 'a.png', status: STORAGE_ROW_STATUS.LOADING })
    state.setRowStatus('images', { name: 'b.png', status: STORAGE_ROW_STATUS.LOADING })
    state.addPendingRow('images', {
      type: STORAGE_ROW_TYPES.FOLDER,
      name: 'new-folder',
      status: STORAGE_ROW_STATUS.EDITING,
      metadata: null,
    })

    restoreOpenedFolders(state, ['images', '2025'])

    const queryClient = getQueryClient()
    expect(queryClient.getQueryData(getColumnQueryKey(state, ''))).toBeDefined()
    expect(queryClient.getQueryData(getColumnQueryKey(state, 'images'))).toBeUndefined()
    expect(
      queryClient.getQueryData(getColumnQueryKey(state, 'images/2025', 'logo'))
    ).toBeUndefined()
    expect(Object.keys(state.rowOverrides)).toEqual([''])
    expect(state.pendingRows).toEqual({})
    expect(state.openedFolders.map((folder) => [folder.name, folder.isUnconfirmed])).toEqual([
      ['images', undefined],
      ['2025', true],
    ])
    expect(state.isRestored).toBe(true)
  })

  it('only truncates when going back up, keeping the listings and overlay still open', () => {
    const state = createState(makeBucket('bucket-a'))
    state.isRestored = true
    state.openedFolders = [makeFolder('images'), makeFolder('2024')]
    for (const path of ['', 'images', 'images/2024']) {
      seedColumn(state, path)
      state.setRowStatus(path, { name: 'a.png', status: STORAGE_ROW_STATUS.LOADING })
    }

    restoreOpenedFolders(state, ['images'])

    const queryClient = getQueryClient()
    expect(queryClient.getQueryData(getColumnQueryKey(state, ''))).toBeDefined()
    expect(queryClient.getQueryData(getColumnQueryKey(state, 'images'))).toBeDefined()
    expect(Object.keys(state.rowOverrides)).toEqual(['', 'images'])
    expect(state.openedFolders).toEqual([makeFolder('images')])
  })
})

describe('refetchAllOpenedFolders', () => {
  it('refreshes open columns from page one and invalidates the other listings in the bucket', async () => {
    const state = createState(makeBucket('bucket-a'))
    const otherBucket = createState(makeBucket('bucket-b'))
    state.openedFolders = [makeFolder('shared')]
    const rootKey = getColumnQueryKey(state, '')
    const queryClient = getQueryClient()
    queryClient.setQueryData(rootKey, {
      pages: [
        { ...FOLDER_LISTING, hasNext: true, nextCursor: 'old' },
        { ...EMPTY_LISTING, objects: [makeListedObject('old-page-two.png')] },
      ],
      pageParams: [undefined, 'old'],
    })
    seedColumn(state, 'shared')
    seedColumn(state, 'shared', EMPTY_LISTING, 'search')
    seedColumn(otherBucket, '')

    const started = Promise.withResolvers<void>()
    const finished = Promise.withResolvers<void>()
    const cursors: Array<string | undefined> = []
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const { prefix, cursor } = (await request.json()) as { prefix: string; cursor?: string }
        if (prefix !== '') return HttpResponse.json(EMPTY_LISTING)
        cursors.push(cursor)
        started.resolve()
        await finished.promise
        return HttpResponse.json({ ...FOLDER_LISTING, hasNext: true, nextCursor: 'new' })
      },
    })

    const archivedKey = storageKeys.archivedObjects('test-ref', 'bucket-a')
    queryClient.setQueryData(archivedKey, [])

    const refresh = refetchAllOpenedFolders(state)
    await started.promise
    try {
      expect(getColumnItems(state, '')?.map((item) => item.name)).toContain('old-page-two.png')
    } finally {
      finished.resolve()
      await refresh
    }

    expect(cursors).toEqual([undefined])
    expect(getColumnItems(state, '')?.map((item) => item.name)).toEqual(['shared'])
    expect(queryClient.getQueryData(rootKey)?.pages[0].nextCursor).toBe('new')
    expect(queryClient.getQueryState(archivedKey)?.isInvalidated).toBe(true)
    expect(
      queryClient.getQueryState(getColumnQueryKey(state, 'shared', 'search'))?.isInvalidated
    ).toBe(true)
    expect(queryClient.getQueryState(getColumnQueryKey(otherBucket, ''))?.isInvalidated).toBe(false)
  })

  it('drops overlay rows, since they were layered over the previous listings', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: EMPTY_LISTING,
    })
    const state = createState(makeBucket('bucket-a'))
    seedColumn(state, '', { objects: [makeListedObject('a.png')] })
    state.addNewFolderPlaceholder(0)
    state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING, columnIndex: 0 })

    await refetchAllOpenedFolders(state)

    expect(state.pendingRows).toEqual({})
    expect(state.rowOverrides).toEqual({})
  })
})

describe('getColumnItems', () => {
  it('has no rows for a path that is not an open column or whose listing has not loaded', () => {
    const state = createState(makeBucket('bucket-a'))
    state.openedFolders = [makeFolder('shared')]
    seedColumn(state, '', FOLDER_LISTING)

    expect(getColumnItems(state, 'elsewhere')).toBeUndefined()
    expect(getColumnItems(state, 'shared')).toBeUndefined()
  })

  it('reads pending rows before the first listing has returned', () => {
    const state = createState(makeBucket('bucket-a'))
    state.addNewFolderPlaceholder(0)

    expect(getColumnItems(state, '')?.map((item) => item.name)).toEqual(['Untitled folder'])
  })

  it('formats every loaded page of the cached listing as one sorted list', () => {
    const state = createState(makeBucket('bucket-a'))
    getQueryClient().setQueryData(getColumnQueryKey(state, ''), {
      pages: [
        { ...EMPTY_LISTING, objects: [makeListedObject('b.png')], hasNext: true },
        {
          ...EMPTY_LISTING,
          folders: [{ name: 'a-folder/' }],
          objects: [makeListedObject('c.png')],
        },
      ],
      pageParams: [undefined, 'cursor-1'],
    })

    expect(getColumnItems(state, '')?.map((item) => item.name)).toEqual([
      'a-folder',
      'b.png',
      'c.png',
    ])
  })

  it('reads the searched listing for the deepest column only', () => {
    const state = createState(makeBucket('bucket-a'))
    state.openedFolders = [makeFolder('shared')]
    state.debouncedSearchString = 'logo'
    seedColumn(state, '', { objects: [makeListedObject('root.png')] })
    seedColumn(state, 'shared', { objects: [makeListedObject('unfiltered.png')] })
    seedColumn(state, 'shared', { objects: [makeListedObject('logo.png')] }, 'logo')

    expect(getColumnItems(state, '')?.map((item) => item.name)).toEqual(['root.png'])
    expect(getColumnItems(state, 'shared')?.map((item) => item.name)).toEqual(['logo.png'])
  })
})

describe('column paths', () => {
  it('derives a column path from the opened folders, and none past the deepest column', () => {
    const state = createState(makeBucket('bucket-a'))
    state.openedFolders = [makeFolder('a'), makeFolder('b')]

    expect([0, 1, 2, 3].map((index) => state.getColumnPathAt(index))).toEqual([
      '',
      'a',
      'a/b',
      undefined,
    ])
    expect(state.getColumnPathAt()).toBe('a/b')
  })
})

describe('selectRangeItems', () => {
  function createStateWithColumn(ids: string[]) {
    const state = createState(makeBucket('bucket-a'))
    seedColumn(state, '', { objects: ids.map((id) => ({ ...makeListedObject(`${id}.png`), id })) })
    return state
  }

  const select = (state: ExplorerState, id: string) =>
    state.setSelectedItems([
      { ...getColumnItems(state, '')!.find((item) => item.id === id)!, columnIndex: 0 },
    ])

  it('resolves the range from the item id, not a rendered row position', () => {
    const state = createStateWithColumn(['a', 'b', 'c'])
    select(state, 'a')

    // The rendered column interleaves archived rows, so 'c' sits at a higher index there
    // than it does here. Addressing it by id is what keeps the two in agreement.
    selectRangeItems(state, 0, 'c')

    expect(state.selectedItems.map((item) => item.id)).toEqual(['a', 'b', 'c'])
  })

  it('ignores an id the column does not hold', () => {
    const state = createStateWithColumn(['a', 'b'])
    select(state, 'a')

    selectRangeItems(state, 0, 'archived-only')

    expect(state.selectedItems.map((item) => item.id)).toEqual(['a'])
  })
})

describe('temp rows', () => {
  /** One column per list of file names: the root, then one per opened folder `col-<n>`. */
  function createStateWithColumns(...columns: string[][]) {
    const state = createState(makeBucket('bucket-a'))
    state.openedFolders = columns.slice(1).map((_, index) => makeFolder(`col-${index}`))
    columns.forEach((names, index) => {
      seedColumn(state, state.getColumnPathAt(index)!, { objects: names.map(makeListedObject) })
    })
    return state
  }

  const rows = (state: ExplorerState, columnIndex: number) =>
    getColumnItems(state, state.getColumnPathAt(columnIndex) ?? '') ?? []

  const names = (state: ExplorerState, columnIndex: number) =>
    rows(state, columnIndex).map((item) => item.name)

  describe('addPendingRow', () => {
    const tempRow = {
      type: STORAGE_ROW_TYPES.FOLDER,
      name: 'new-folder',
      status: STORAGE_ROW_STATUS.EDITING,
      metadata: null,
    }

    it('appends to the targeted column only', () => {
      const state = createStateWithColumns(['a.png'], ['b.png'])
      state.addPendingRow(state.getColumnPathAt(0)!, { ...tempRow })

      expect(names(state, 0)).toEqual(['a.png', 'new-folder'])
      expect(names(state, 1)).toEqual(['b.png'])
    })

    it('puts the row first when prepending', () => {
      const state = createStateWithColumns(['a.png'])
      state.addPendingRow(state.getColumnPathAt(0)!, { ...tempRow, isPrepend: true })

      expect(names(state, 0)).toEqual(['new-folder', 'a.png'])
    })

    it('adds a row without an id, which is what marks it as not yet on the server', () => {
      const state = createStateWithColumns([])
      state.addPendingRow(state.getColumnPathAt(0)!, { ...tempRow })

      expect(rows(state, 0)[0]).not.toHaveProperty('id')
      expect(rows(state, 0)[0]).toMatchObject({
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.EDITING,
      })
    })
  })

  describe('overlay', () => {
    it('leaves the cached listing untouched', () => {
      const state = createStateWithColumns(['a.png'])
      const key = getColumnQueryKey(state, '')
      const cached = getQueryClient().getQueryData(key)

      state.addNewFolderPlaceholder(0)
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING, columnIndex: 0 })

      expect(getQueryClient().getQueryData(key)).toBe(cached)
    })

    it('keeps rows keyed to their folder when the opened folders change underneath', () => {
      const state = createStateWithColumns(['a.png'], ['b.png'])
      state.addPendingRow(state.getColumnPathAt(1)!, {
        type: STORAGE_ROW_TYPES.FILE,
        name: 'up.png',
        status: STORAGE_ROW_STATUS.LOADING,
        metadata: null,
      })
      state.openedFolders = []
      state.pushOpenedFolderAtIndex(makeFolder('col-0'), 0)

      expect(names(state, 1)).toEqual(['b.png', 'up.png'])
    })

    it('drops a row override once the row is ready again', () => {
      const state = createStateWithColumns(['a.png'])
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING, columnIndex: 0 })
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.READY, columnIndex: 0 })

      expect(state.rowOverrides).toEqual({})
    })

    it('shows the optimistic name under the original name and reverts on ready', () => {
      const state = createStateWithColumns(['a.png'])
      state.updateRowStatus({
        name: 'a.png',
        status: STORAGE_ROW_STATUS.LOADING,
        columnIndex: 0,
        updatedName: 'b.png',
      })
      expect(names(state, 0)).toEqual(['b.png'])

      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.READY, columnIndex: 0 })
      expect(names(state, 0)).toEqual(['a.png'])
    })
  })

  describe('addNewFolderPlaceholder', () => {
    it('prepends an editing folder row named "Untitled folder"', () => {
      const state = createStateWithColumns(['a.png'])
      state.addNewFolderPlaceholder(0)

      expect(rows(state, 0)[0]).toMatchObject({
        name: 'Untitled folder',
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.EDITING,
      })
      expect(names(state, 0)).toEqual(['Untitled folder', 'a.png'])
    })

    it('targets the deepest column for index -1', () => {
      const state = createStateWithColumns(['a.png'], ['b.png'])
      state.addNewFolderPlaceholder(-1)

      expect(names(state, 0)).toEqual(['a.png'])
      expect(names(state, 1)).toEqual(['Untitled folder', 'b.png'])
    })
  })

  describe('removeTempRows', () => {
    it('drops rows without an id from the targeted column and keeps saved rows', () => {
      const state = createStateWithColumns(['a.png'], ['b.png'])
      state.addPendingRow(state.getColumnPathAt(0)!, {
        type: STORAGE_ROW_TYPES.FOLDER,
        name: 'draft-0',
        status: STORAGE_ROW_STATUS.EDITING,
        metadata: null,
      })
      state.addPendingRow(state.getColumnPathAt(1)!, {
        type: STORAGE_ROW_TYPES.FILE,
        name: 'draft-1',
        status: STORAGE_ROW_STATUS.LOADING,
        metadata: null,
      })
      state.removeTempRows(0)

      expect(names(state, 0)).toEqual(['a.png'])
      expect(names(state, 1)).toEqual(['b.png', 'draft-1'])
    })

    it('keeps a row whose id is null, since that is a folder that was just created', () => {
      const state = createStateWithColumns([])
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({ folderName: 'docs', columnIndex: 0 })
      state.removeTempRows(0)

      expect(names(state, 0)).toEqual(['docs'])
    })
  })

  describe('updateRowStatus', () => {
    it('changes the status of the row with that name in the targeted column', () => {
      const state = createStateWithColumns(['a.png', 'b.png'], ['a.png'])
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING, columnIndex: 0 })

      expect(rows(state, 0).map((item) => item.status)).toEqual([
        STORAGE_ROW_STATUS.LOADING,
        STORAGE_ROW_STATUS.READY,
      ])
      expect(rows(state, 1)[0]?.status).toBe(STORAGE_ROW_STATUS.READY)
    })

    it('renames the row when given an updatedName', () => {
      const state = createStateWithColumns(['a.png'])
      state.updateRowStatus({
        name: 'a.png',
        status: STORAGE_ROW_STATUS.READY,
        columnIndex: 0,
        updatedName: 'renamed.png',
      })

      expect(names(state, 0)).toEqual(['renamed.png'])
    })

    it('keeps the name when updatedName is empty', () => {
      const state = createStateWithColumns(['a.png'])
      state.updateRowStatus({
        name: 'a.png',
        status: STORAGE_ROW_STATUS.LOADING,
        columnIndex: 0,
        updatedName: '',
      })

      expect(names(state, 0)).toEqual(['a.png'])
    })

    it('targets the deepest column when no column index is given', () => {
      const state = createStateWithColumns(['a.png'], ['a.png'])
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING })

      expect(rows(state, 0)[0]?.status).toBe(STORAGE_ROW_STATUS.READY)
      expect(rows(state, 1)[0]?.status).toBe(STORAGE_ROW_STATUS.LOADING)
    })
  })

  describe('updateFolderAfterEdit', () => {
    it('turns the editing row into a saved folder and leaves other rows alone', () => {
      const state = createStateWithColumns(['a.png'])
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({ folderName: 'docs', columnIndex: 0 })

      const [folder, file] = rows(state, 0)
      expect(folder).toMatchObject({
        name: 'docs',
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.READY,
        id: null,
        metadata: null,
      })
      expect(folder?.created_at).toEqual(expect.any(String))
      expect(folder?.updated_at).toBe(folder?.created_at)
      expect(file).toMatchObject({ name: 'a.png', type: STORAGE_ROW_TYPES.FILE })
    })

    it('applies the status it is given', () => {
      const state = createStateWithColumns([])
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({
        folderName: 'docs',
        columnIndex: 0,
        status: STORAGE_ROW_STATUS.LOADING,
      })

      expect(rows(state, 0)[0]?.status).toBe(STORAGE_ROW_STATUS.LOADING)
    })

    it('targets the deepest column when no column index is given', () => {
      const state = createStateWithColumns([], [])
      state.addNewFolderPlaceholder(0)
      state.addNewFolderPlaceholder(1)
      state.updateFolderAfterEdit({ folderName: 'docs' })

      expect(rows(state, 0)[0]).toMatchObject({
        name: 'Untitled folder',
        status: STORAGE_ROW_STATUS.EDITING,
      })
      expect(rows(state, 1)[0]).toMatchObject({
        name: 'docs',
        status: STORAGE_ROW_STATUS.READY,
      })
    })
  })
})

describe('StorageExplorerStateContextProvider', () => {
  it('starts a new store for another bucket and marks the previous one replaced', () => {
    let bucketId = 'bucket-a'
    const { result, rerender } = renderHook(() => useStorageExplorerState(), {
      wrapper: ({ children }: PropsWithChildren) =>
        createElement(
          StorageExplorerStateContextProvider,
          { projectRef: 'test-ref', bucketId },
          children
        ),
    })
    const first = result.current
    first.openedFolders = [makeFolder('images')]

    rerender()
    expect(result.current).toBe(first)
    expect(first.isReplaced).toBe(false)

    bucketId = 'bucket-b'
    rerender()

    expect(result.current.bucketId).toBe('bucket-b')
    expect(result.current.openedFolders).toEqual([])
    expect(first.isReplaced).toBe(true)
  })
})

describe('dropListedPendingRows', () => {
  const listed = (name: string, type = STORAGE_ROW_TYPES.FOLDER) =>
    ({ name, type, status: STORAGE_ROW_STATUS.READY }) as StorageItem

  it('keeps the unnamed placeholder, unlisted rows and same-named rows of another type', () => {
    const state = createStorageExplorerState({ projectRef: 'test-ref', bucketId: 'bucket-a' })
    state.addNewFolderPlaceholder(0)
    for (const name of ['created', 'unlisted', 'mixed']) {
      state.addPendingRow('', {
        type: STORAGE_ROW_TYPES.FOLDER,
        name,
        status: STORAGE_ROW_STATUS.READY,
        metadata: null,
      })
    }

    state.dropListedPendingRows('', [
      listed('Untitled folder'),
      listed('created'),
      listed('mixed', STORAGE_ROW_TYPES.FILE),
    ])

    expect(state.pendingRows[''].map((row) => row.item.name)).toEqual([
      'Untitled folder',
      'unlisted',
      'mixed',
    ])
  })
})

describe('settleOpenedFolder', () => {
  const folder = (name: string) => ({ name, type: STORAGE_ROW_TYPES.FOLDER }) as StorageItem
  const item = (name: string, columnIndex: number) => ({ name, columnIndex }) as never

  const openState = () => {
    const state = createStorageExplorerState({ projectRef: 'test-ref', bucketId: 'bucket-a' })
    state.openedFolders = ['a', 'docs', '2024'].map(folder)
    state.setSelectedFilePreview(item('pic.png', 3))
    state.setSelectedItems([item('parent.png', 1), item('inside.png', 2)])
    return state
  }
  const opened = (state: ReturnType<typeof openState>) => state.openedFolders.map((f) => f.name)

  it('closes a deleted folder and everything opened inside it', () => {
    const state = openState()

    state.settleOpenedFolder('a/docs')

    expect(opened(state)).toEqual(['a'])
    expect(state.selectedFilePreview).toBeUndefined()
    expect(state.selectedItems.map((i) => i.name)).toEqual(['parent.png'])
  })

  it('follows a renamed folder, keeping the folders inside it open', () => {
    const state = openState()

    state.settleOpenedFolder('a/docs', 'files')

    expect(opened(state)).toEqual(['a', 'files', '2024'])
    expect(state.selectedFilePreview).toBeUndefined()
  })

  it('leaves everything alone for a same-named folder at another path', () => {
    const state = openState()

    state.settleOpenedFolder('b/docs')

    expect(opened(state)).toEqual(['a', 'docs', '2024'])
    expect(state.selectedFilePreview).toBeDefined()
    expect(state.selectedItems).toHaveLength(2)
  })
})
