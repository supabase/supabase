// @vitest-environment jsdom
import { LOCAL_STORAGE_KEYS } from 'common'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createStorageExplorerState } from './storage-explorer'
import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
} from '@/components/interfaces/Storage/Storage.constants'
import type { StorageColumn, StorageItem } from '@/components/interfaces/Storage/Storage.types'
import { getQueryClient } from '@/data/query-client'
import type { StorageObjectsPage } from '@/data/storage/bucket-objects-infinite-query'
import type { Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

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

const BUCKET_A_LISTING: StorageObjectsPage = {
  folders: [],
  objects: [
    {
      id: 'file-in-bucket-a',
      name: 'only-in-bucket-a.png',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      last_accessed_at: '2024-01-01T00:00:00Z',
      metadata: { size: 1, mimetype: 'image/png' },
    },
  ],
  hasNext: false,
}

const FOLDER_LISTING: StorageObjectsPage = {
  folders: [{ name: 'shared/' }],
  objects: [],
  hasNext: false,
}

const EMPTY_LISTING: StorageObjectsPage = { folders: [], objects: [], hasNext: false }

function createState(bucket: Bucket, clientEndpoint = '') {
  return createStorageExplorerState({
    projectRef: 'test-ref',
    connectionString: '',
    bucket,
    resumableUploadUrl: '',
    clientEndpoint,
  })
}

describe('fetchFoldersByPath', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('discards a restore that resolves after the bucket changed', async () => {
    let releaseListing: (() => void) | undefined
    const listingReleased = new Promise<void>((resolve) => {
      releaseListing = resolve
    })

    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async () => {
        await listingReleased
        // Belongs to bucket-a, the bucket the request was issued for
        return HttpResponse.json<StorageObjectsPage>(BUCKET_A_LISTING)
      },
    })

    const state = createState(makeBucket('bucket-a'))
    const restore = state.fetchFoldersByPath({ paths: ['shared'], showLoading: true })

    // The user switches buckets while the listing is still in flight. Same `?path`, so
    // nothing about the requested location changes — only the bucket underneath it.
    state.selectedBucket = makeBucket('bucket-b')

    releaseListing?.()
    const { missingPaths } = await restore

    // bucket-a's contents must not be committed, and must not be relabelled as bucket-b
    const allItems = state.columns.flatMap((column) => column.items)
    expect(allItems).toHaveLength(0)
    expect(state.columns[0]?.name).toBe('bucket-a')
    expect(missingPaths).toEqual([])
  })

  it('commits the restore when the bucket is unchanged', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const { prefix } = (await request.json()) as { prefix: string }
        return HttpResponse.json<StorageObjectsPage>(prefix === '' ? FOLDER_LISTING : EMPTY_LISTING)
      },
    })

    const state = createState(makeBucket('bucket-a'))
    const { missingPaths } = await state.fetchFoldersByPath({
      paths: ['shared'],
      showLoading: true,
    })

    expect(missingPaths).toEqual([])
    expect(state.columns[0]?.items.map((item) => item.name)).toEqual(['shared'])
    expect(state.openedFolders.map((folder) => folder.name)).toEqual(['shared'])
  })
})

describe('refetchAllOpenedFolders', () => {
  it('marks the archived list stale, so an archive or restore shows without a refresh', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: BUCKET_A_LISTING,
    })

    const queryClient = getQueryClient()
    const key = storageKeys.archivedObjects('test-ref', 'bucket-a')
    queryClient.setQueryData(key, [])
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(false)

    const state = createState(makeBucket('bucket-a'))
    await state.refetchAllOpenedFolders()

    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true)
  })
})

describe('fetchFolderContents', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('browses with a trailing-slash prefix and stores hasMoreItems/cursor from the response', async () => {
    let requestBody: any
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        requestBody = await request.json()
        return HttpResponse.json<StorageObjectsPage>({
          folders: [{ name: 'inner/' }],
          objects: [
            {
              id: 'placeholder',
              name: '.emptyFolderPlaceholder',
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              last_accessed_at: '2024-01-01T00:00:00Z',
              metadata: null,
            },
            {
              id: 'f2',
              name: 'file.png',
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              last_accessed_at: '2024-01-01T00:00:00Z',
              metadata: { size: 1, mimetype: 'image/png' },
            },
          ],
          hasNext: true,
          nextCursor: 'cursor-1',
        })
      },
    })

    const state = createState(makeBucket('bucket-a'))
    // index: -1 is the bucket-root convention (see EmptyBucketModal/StorageExplorerNavigation) —
    // pushColumnAtIndex places the result at index + 1, i.e. columns[0]
    await state.fetchFolderContents({
      bucketId: 'bucket-a',
      folderId: null,
      folderName: 'bucket-a',
      index: -1,
    })

    expect(requestBody).toMatchObject({ prefix: '', with_delimiter: true })
    const column = state.columns[0]
    expect(column.hasMoreItems).toBe(true)
    expect(column.cursor).toBe('cursor-1')
    // Bare names, sorted by name (default preference) rather than grouped by folder/file,
    // placeholder dropped
    expect(column.items.map((item) => item.name)).toEqual(['file.png', 'inner'])
  })
})

describe('fetchMoreFolderContents', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  const PAGE_SIZE = 200
  const EMPTY_PLACEHOLDER = '.emptyFolderPlaceholder'

  type ListedObject = StorageObjectsPage['objects'][number]

  function makeObject(name: string): ListedObject {
    return {
      id: `id-${name}`,
      name,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      last_accessed_at: '2024-01-01T00:00:00Z',
      metadata: { size: 1, mimetype: 'text/plain' },
    }
  }

  /**
   * Serves `listing` for `listedPath` the way list-v2 does: the entries sorting after the
   * cursor, up to the limit. Entries with a trailing slash are folders. Other paths list as
   * empty and are not recorded.
   */
  function mockPaginatedListing(listing: ListedObject[], listedPath = '') {
    const requestedCursors: (string | undefined)[] = []
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const { prefix, cursor, limit } = (await request.json()) as {
          prefix: string
          cursor?: string
          limit: number
        }
        if (prefix !== (listedPath ? `${listedPath}/` : '')) {
          return HttpResponse.json<StorageObjectsPage>(EMPTY_LISTING)
        }
        requestedCursors.push(cursor)
        // Byte order, as the server's `COLLATE "C"`. The names used here are all ASCII.
        const remaining = [...listing]
          .sort((a, b) => Number(a.name > b.name) - Number(a.name < b.name))
          .filter((entry) => cursor === undefined || entry.name > cursor)
        const page = remaining.slice(0, limit)
        const hasNext = remaining.length > limit
        return HttpResponse.json<StorageObjectsPage>({
          folders: page.filter((entry) => entry.name.endsWith('/')),
          objects: page.filter((entry) => !entry.name.endsWith('/')),
          hasNext,
          nextCursor: hasNext ? page[page.length - 1].name : undefined,
        })
      },
    })
    return requestedCursors
  }

  /** Opens `docs` from the bucket root, then scrolls until the listing is exhausted. */
  async function loadAllPages(state: ReturnType<typeof createState>) {
    state.columns = [
      {
        id: null,
        name: 'bucket-a',
        path: '',
        status: STORAGE_ROW_STATUS.READY,
        items: [],
        cursor: null,
      },
    ]
    await state.fetchFolderContents({
      bucketId: 'bucket-a',
      folderId: null,
      folderName: 'docs',
      index: 0,
    })
    while (state.columns[1]?.hasMoreItems) {
      await state.fetchMoreFolderContents({ index: 1, column: state.columns[1] })
    }
    return state.columns[1]?.items.map((item) => item.name)
  }

  it('does not repeat a file at the page boundary when the folder holds a hidden placeholder', async () => {
    const files = Array.from({ length: 300 }, (_, i) =>
      makeObject(`file-${String(i).padStart(3, '0')}.txt`)
    )
    // The placeholder sorts first, so it occupies a slot in the first page but is never shown
    const requestedCursors = mockPaginatedListing([makeObject(EMPTY_PLACEHOLDER), ...files])

    const state = createState(makeBucket('bucket-a'))
    const names = await loadAllPages(state)

    expect(names).toEqual(files.map((file) => file.name))
    expect(requestedCursors).toEqual([undefined, files[PAGE_SIZE - 2].name])
  })

  it('stays in step with the server after a folder is created in a partly loaded column', async () => {
    const files = Array.from({ length: 300 }, (_, i) =>
      makeObject(`file-${String(i).padStart(3, '0')}.txt`)
    )
    const listing = [makeObject(EMPTY_PLACEHOLDER), ...files]
    const requestedCursors = mockPaginatedListing(listing)

    const state = createState(makeBucket('bucket-a'))
    state.columns = [
      {
        id: null,
        name: 'bucket-a',
        path: '',
        status: STORAGE_ROW_STATUS.READY,
        items: [],
        cursor: null,
      },
    ]
    await state.fetchFolderContents({
      bucketId: 'bucket-a',
      folderId: null,
      folderName: 'docs',
      index: 0,
    })

    // The user creates a folder that sorts into the loaded part of the listing: the row
    // appears locally and the server listing gains an entry ahead of the page boundary.
    state.addNewFolderPlaceholder(1)
    state.updateFolderAfterEdit({ folderName: 'aaa', columnIndex: 1 })
    listing.push(makeObject('aaa/'))

    await state.fetchMoreFolderContents({ index: 1, column: state.columns[1]! })

    const names = state.columns[1]?.items.map((item) => item.name)
    expect(names).toEqual(['aaa', ...files.map((file) => file.name)])
    expect(requestedCursors).toEqual([undefined, files[PAGE_SIZE - 2].name])
  })

  it.each(['created_at', 'updated_at'])(
    'keeps a new folder on top after the next page loads, sorted by newest %s',
    async (sortBy) => {
      localStorage.setItem(
        LOCAL_STORAGE_KEYS.STORAGE_PREFERENCE('test-ref'),
        JSON.stringify({ sortBy, sortByOrder: 'desc' })
      )
      addAPIMock({
        method: 'post',
        path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
        response: async ({ request }) => {
          const { cursor } = (await request.json()) as { cursor?: string }
          return HttpResponse.json<StorageObjectsPage>({
            folders: [],
            objects: [makeObject(cursor ? 'page-2.txt' : 'page-1.txt')],
            hasNext: !cursor,
            nextCursor: cursor ? undefined : 'cursor-1',
          })
        },
      })

      const state = createState(makeBucket('bucket-a'))
      await state.fetchFolderContents({
        bucketId: 'bucket-a',
        folderId: null,
        folderName: 'bucket-a',
        index: -1,
      })
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({ folderName: 'new-folder', columnIndex: 0 })
      await state.fetchMoreFolderContents({ index: 0, column: state.columns[0]! })

      expect(state.columns[0]?.items.map((item) => item.name)).toEqual([
        'new-folder',
        'page-2.txt',
        'page-1.txt',
      ])
    }
  )

  it('counts from the live column when archived rows are overlaid on the rendered one', async () => {
    const files = Array.from({ length: 300 }, (_, i) =>
      makeObject(`file-${String(i).padStart(3, '0')}.txt`)
    )
    const requestedCursors = mockPaginatedListing([makeObject(EMPTY_PLACEHOLDER), ...files])

    const state = createState(makeBucket('bucket-a'))
    state.columns = [
      {
        id: null,
        name: 'bucket-a',
        path: '',
        status: STORAGE_ROW_STATUS.READY,
        items: [],
        cursor: null,
      },
    ]
    await state.fetchFolderContents({
      bucketId: 'bucket-a',
      folderId: null,
      folderName: 'docs',
      index: 0,
    })

    // FileExplorer hands over a copy with archived rows merged in; the live listing has no such row
    const liveColumn = state.columns[1]!
    const archivedRow: StorageItem = {
      ...liveColumn.items[0],
      id: 'archived',
      name: 'archived.txt',
    }
    await state.fetchMoreFolderContents({
      index: 1,
      column: { ...liveColumn, items: [...liveColumn.items, archivedRow] },
    })

    expect(requestedCursors).toEqual([undefined, files[PAGE_SIZE - 2].name])
    expect(state.columns[1]?.items.map((item) => item.name)).toEqual(files.map((file) => file.name))
  })

  it("stays in step when creating a folder deletes the parent's hidden placeholder", async () => {
    const clientEndpoint = 'http://storage.test'
    const files = Array.from({ length: 250 }, (_, i) =>
      makeObject(`file-${String(i).padStart(3, '0')}.txt`)
    )
    const listing = [
      makeObject(`docs/${EMPTY_PLACEHOLDER}`),
      ...files.map((file) => ({ ...file, name: `docs/${file.name}` })),
    ]
    const requestedCursors = mockPaginatedListing(listing, 'docs')

    addAPIMock({
      method: 'post',
      path: '/platform/projects/:ref/api-keys/temporary',
      response: { api_key: 'sb_temp_nonce1234567890ab_payload1' },
    })
    // Creating the folder uploads its own placeholder, which lists as a folder in `docs`
    mswServer.use(
      http.post(`${clientEndpoint}/storage/v1/object/*`, () => {
        listing.push(makeObject('docs/aaa-new/'))
        return HttpResponse.json({ Key: 'bucket-a/docs/aaa-new/.emptyFolderPlaceholder' })
      })
    )
    addAPIMock({
      method: 'delete',
      path: '/platform/storage/:ref/buckets/:id/objects',
      response: () => {
        listing.splice(
          listing.findIndex((entry) => entry.name === `docs/${EMPTY_PLACEHOLDER}`),
          1
        )
        return HttpResponse.json([])
      },
    })

    const state = createState(makeBucket('bucket-a'), clientEndpoint)
    state.columns = [
      {
        id: null,
        name: 'bucket-a',
        path: '',
        status: STORAGE_ROW_STATUS.READY,
        items: [],
        cursor: null,
      },
    ]
    state.openedFolders = [
      {
        id: null,
        name: 'docs',
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.READY,
        metadata: null,
        created_at: null,
        updated_at: null,
        last_accessed_at: null,
        isCorrupted: false,
      },
    ]
    await state.fetchFolderContents({
      bucketId: 'bucket-a',
      folderId: null,
      folderName: 'docs',
      index: 0,
    })

    state.addNewFolderPlaceholder(1)
    await state.addNewFolder({ folderName: 'aaa-new', columnIndex: 1 })
    await state.fetchMoreFolderContents({ index: 1, column: state.columns[1]! })

    expect(state.columns[1]?.items.map((item) => item.name)).toEqual([
      'aaa-new',
      ...files.map((file) => file.name),
    ])
    expect(requestedCursors).toEqual([undefined, `docs/${files[PAGE_SIZE - 2].name}`])
  })

  it('appends the next page below the loaded one when names differ in case', async () => {
    // Uppercase sorts first on the server, so a locale sort would pull the second page's
    // lowercase files up among the first page's rows
    const uppercase = Array.from({ length: PAGE_SIZE }, (_, i) =>
      makeObject(`File-${String(i).padStart(3, '0')}.txt`)
    )
    const lowercase = Array.from({ length: 50 }, (_, i) =>
      makeObject(`file-${String(i).padStart(3, '0')}.txt`)
    )
    mockPaginatedListing([...lowercase, ...uppercase])

    const state = createState(makeBucket('bucket-a'))
    const names = await loadAllPages(state)

    expect(names).toEqual([...uppercase, ...lowercase].map((file) => file.name))
  })

  it('follows the cursor until the listing is exhausted', async () => {
    const files = Array.from({ length: 450 }, (_, i) =>
      makeObject(`file-${String(i).padStart(3, '0')}.txt`)
    )
    const requestedCursors = mockPaginatedListing(files)

    const state = createState(makeBucket('bucket-a'))
    const names = await loadAllPages(state)

    expect(names).toEqual(files.map((f) => f.name))
    expect(requestedCursors).toEqual([
      undefined,
      files[PAGE_SIZE - 1].name,
      files[PAGE_SIZE * 2 - 1].name,
    ])
  })

  function makeReadyColumn(overrides: Partial<StorageColumn> = {}): StorageColumn {
    return {
      id: 'bucket-a',
      name: 'bucket-a',
      path: '',
      status: STORAGE_ROW_STATUS.READY,
      items: [],
      hasMoreItems: true,
      cursor: 'cursor-1',
      ...overrides,
    }
  }

  function makeItem(name: string): StorageItem {
    return {
      id: name,
      name,
      type: STORAGE_ROW_TYPES.FILE,
      status: STORAGE_ROW_STATUS.READY,
      metadata: null,
      isCorrupted: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z',
      last_accessed_at: '2024-01-01T00:00:00Z',
    }
  }

  it('sends the column cursor, re-sorts, and appends the next page', async () => {
    let requestBody: any
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        requestBody = await request.json()
        return HttpResponse.json<StorageObjectsPage>({
          folders: [],
          objects: [
            {
              id: 'f2',
              name: 'aaa-page2.png',
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              last_accessed_at: '2024-01-01T00:00:00Z',
              metadata: null,
            },
          ],
          hasNext: false,
        })
      },
    })

    const state = createState(makeBucket('bucket-a'))
    // Existing item sorts after the new page's item by name — a naive concat would leave it
    // first anyway, so this only passes if the combined list is actually re-sorted.
    const column = makeReadyColumn({ items: [makeItem('zzz-page1.png')] })
    state.columns = [column]

    await state.fetchMoreFolderContents({ index: 0, column })

    expect(requestBody.cursor).toBe('cursor-1')
    expect(state.columns[0].items.map((item) => item.name)).toEqual([
      'aaa-page2.png',
      'zzz-page1.png',
    ])
    expect(state.columns[0].hasMoreItems).toBe(false)
    expect(state.columns[0].cursor).toBeNull()
  })

  it('drops a page that resolves after the column was replaced', async () => {
    let releaseListing: (() => void) | undefined
    const listingReleased = new Promise<void>((resolve) => {
      releaseListing = resolve
    })
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async () => {
        await listingReleased
        return HttpResponse.json<StorageObjectsPage>({
          folders: [],
          objects: [
            {
              id: 'stale',
              name: 'stale.png',
              created_at: '2024-01-01T00:00:00Z',
              updated_at: '2024-01-01T00:00:00Z',
              last_accessed_at: '2024-01-01T00:00:00Z',
              metadata: null,
            },
          ],
          hasNext: false,
        })
      },
    })

    const state = createState(makeBucket('bucket-a'))
    const originalColumn = makeReadyColumn()
    state.columns = [originalColumn]

    const loadMore = state.fetchMoreFolderContents({ index: 0, column: originalColumn })

    // A refresh replaces the column (new cursor) while the load-more request is in flight
    state.columns = [makeReadyColumn({ cursor: 'cursor-2', hasMoreItems: false })]

    releaseListing?.()
    await loadMore

    expect(state.columns[0].items).toHaveLength(0)
    expect(state.columns[0].isLoadingMoreItems).toBe(false)
    expect(state.columns[0].cursor).toBe('cursor-2')
  })
})

describe('selectRangeItems', () => {
  function makeFile(id: string): StorageItem {
    return {
      id,
      name: `${id}.png`,
      type: STORAGE_ROW_TYPES.FILE,
      status: STORAGE_ROW_STATUS.READY,
      metadata: null,
      created_at: null,
      updated_at: null,
      last_accessed_at: null,
      isCorrupted: false,
    }
  }

  function createStateWithColumn(items: StorageItem[]) {
    const state = createState(makeBucket('bucket-a'))
    state.columns = [
      {
        id: null,
        name: 'bucket-a',
        path: '',
        status: STORAGE_ROW_STATUS.READY,
        items,
        cursor: null,
      },
    ]
    return state
  }

  it('resolves the range from the item id, not a rendered row position', () => {
    const items = [makeFile('a'), makeFile('b'), makeFile('c')]
    const state = createStateWithColumn(items)
    state.setSelectedItems([{ ...items[0], columnIndex: 0 }])

    // The rendered column interleaves archived rows, so 'c' sits at a higher index there
    // than it does here. Addressing it by id is what keeps the two in agreement.
    state.selectRangeItems(0, 'c')

    expect(state.selectedItems.map((item) => item.id)).toEqual(['a', 'b', 'c'])
  })

  it('ignores an id the column does not hold', () => {
    const items = [makeFile('a'), makeFile('b')]
    const state = createStateWithColumn(items)
    state.setSelectedItems([{ ...items[0], columnIndex: 0 }])

    state.selectRangeItems(0, 'archived-only')

    expect(state.selectedItems.map((item) => item.id)).toEqual(['a'])
  })
})

describe('getAllItemsAlongFolder', () => {
  beforeEach(() => {
    localStorage.clear()
  })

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

    const state = createState(makeBucket('bucket-a'))
    const items = await state.getAllItemsAlongFolder({ name: 'root', columnIndex: 0 })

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

    const state = createState(makeBucket('bucket-a'))

    await expect(state.getAllItemsAlongFolder({ name: 'root', columnIndex: 0 })).rejects.toThrow(
      'Failed to retrieve all files within folder'
    )
  })
})

describe('renameFolder', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('reloads the listing when the rename fails, so the row does not stay loading', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/storage/:ref/buckets/:id/objects/list-v2',
      response: async ({ request }) => {
        const { prefix } = (await request.json()) as { prefix: string }
        // Fails the walk of the folder's files, while the listing that holds the folder works
        if (prefix === 'shared/') {
          return HttpResponse.json({ message: 'Listing failed' }, { status: 400 })
        }
        return HttpResponse.json<StorageObjectsPage>(FOLDER_LISTING)
      },
    })

    const state = createState(makeBucket('bucket-a'))
    await state.fetchFoldersByPath({ paths: [] })

    await state.renameFolder({
      folder: { ...state.columns[0].items[0], columnIndex: 0 },
      newName: 'renamed',
      columnIndex: 0,
    })

    expect(state.columns[0].items.map(({ name, status }) => ({ name, status }))).toEqual([
      { name: 'shared', status: STORAGE_ROW_STATUS.READY },
    ])
  })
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

    const state = createState({ ...makeBucket('bucket-a'), versioning_status: 'ENABLED' })
    await state.fetchFolderContents({
      bucketId: 'bucket-a',
      folderId: null,
      folderName: 'bucket-a',
      // With no columns yet, -1 makes this the only (root) column
      index: -1,
    })

    const onConflict = vi.fn().mockResolvedValue('replace')
    await state.uploadFiles({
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

describe('temp rows', () => {
  function makeFile(name: string): StorageItem {
    return {
      id: name,
      name,
      type: STORAGE_ROW_TYPES.FILE,
      status: STORAGE_ROW_STATUS.READY,
      metadata: null,
      isCorrupted: false,
      created_at: null,
      updated_at: null,
      last_accessed_at: null,
    }
  }

  function makeColumn(items: StorageItem[]): StorageColumn {
    return {
      id: null,
      name: 'bucket-a',
      path: '',
      status: STORAGE_ROW_STATUS.READY,
      items,
      cursor: null,
    }
  }

  function createStateWithColumns(...columns: StorageItem[][]) {
    const state = createState(makeBucket('bucket-a'))
    state.columns = columns.map(makeColumn)
    return state
  }

  const names = (state: ReturnType<typeof createState>, columnIndex: number) =>
    state.columns[columnIndex]?.items.map((item) => item.name)

  describe('addTempRow', () => {
    const tempRow = {
      type: STORAGE_ROW_TYPES.FOLDER,
      name: 'new-folder',
      status: STORAGE_ROW_STATUS.EDITING,
      metadata: null,
    }

    it('appends to the targeted column only', () => {
      const state = createStateWithColumns([makeFile('a.png')], [makeFile('b.png')])
      state.addTempRow({ ...tempRow, columnIndex: 0 })

      expect(names(state, 0)).toEqual(['a.png', 'new-folder'])
      expect(names(state, 1)).toEqual(['b.png'])
    })

    it('puts the row first when prepending', () => {
      const state = createStateWithColumns([makeFile('a.png')])
      state.addTempRow({ ...tempRow, columnIndex: 0, isPrepend: true })

      expect(names(state, 0)).toEqual(['new-folder', 'a.png'])
    })

    it('adds a row without an id, which is what marks it as not yet on the server', () => {
      const state = createStateWithColumns([])
      state.addTempRow({ ...tempRow, columnIndex: 0 })

      expect(state.columns[0]?.items[0]).not.toHaveProperty('id')
      expect(state.columns[0]?.items[0]).toMatchObject({
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.EDITING,
      })
    })
  })

  describe('addNewFolderPlaceholder', () => {
    it('prepends an editing folder row named "Untitled folder"', () => {
      const state = createStateWithColumns([makeFile('a.png')])
      state.addNewFolderPlaceholder(0)

      expect(state.columns[0]?.items[0]).toMatchObject({
        name: 'Untitled folder',
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.EDITING,
      })
      expect(names(state, 0)).toEqual(['Untitled folder', 'a.png'])
    })

    it('targets the deepest column for index -1', () => {
      const state = createStateWithColumns([makeFile('a.png')], [makeFile('b.png')])
      state.addNewFolderPlaceholder(-1)

      expect(names(state, 0)).toEqual(['a.png'])
      expect(names(state, 1)).toEqual(['Untitled folder', 'b.png'])
    })
  })

  describe('removeTempRows', () => {
    it('drops rows without an id from the targeted column and keeps saved rows', () => {
      const state = createStateWithColumns([makeFile('a.png')], [makeFile('b.png')])
      state.addTempRow({
        type: STORAGE_ROW_TYPES.FOLDER,
        name: 'draft-0',
        status: STORAGE_ROW_STATUS.EDITING,
        columnIndex: 0,
        metadata: null,
      })
      state.addTempRow({
        type: STORAGE_ROW_TYPES.FILE,
        name: 'draft-1',
        status: STORAGE_ROW_STATUS.LOADING,
        columnIndex: 1,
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
      const state = createStateWithColumns(
        [makeFile('a.png'), makeFile('b.png')],
        [makeFile('a.png')]
      )
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING, columnIndex: 0 })

      expect(state.columns[0]?.items.map((item) => item.status)).toEqual([
        STORAGE_ROW_STATUS.LOADING,
        STORAGE_ROW_STATUS.READY,
      ])
      expect(state.columns[1]?.items[0]?.status).toBe(STORAGE_ROW_STATUS.READY)
    })

    it('renames the row when given an updatedName', () => {
      const state = createStateWithColumns([makeFile('a.png')])
      state.updateRowStatus({
        name: 'a.png',
        status: STORAGE_ROW_STATUS.READY,
        columnIndex: 0,
        updatedName: 'renamed.png',
      })

      expect(names(state, 0)).toEqual(['renamed.png'])
    })

    it('keeps the name when updatedName is empty', () => {
      const state = createStateWithColumns([makeFile('a.png')])
      state.updateRowStatus({
        name: 'a.png',
        status: STORAGE_ROW_STATUS.LOADING,
        columnIndex: 0,
        updatedName: '',
      })

      expect(names(state, 0)).toEqual(['a.png'])
    })

    it('targets the deepest column when no column index is given', () => {
      const state = createStateWithColumns([makeFile('a.png')], [makeFile('a.png')])
      state.updateRowStatus({ name: 'a.png', status: STORAGE_ROW_STATUS.LOADING })

      expect(state.columns[0]?.items[0]?.status).toBe(STORAGE_ROW_STATUS.READY)
      expect(state.columns[1]?.items[0]?.status).toBe(STORAGE_ROW_STATUS.LOADING)
    })
  })

  describe('updateFolderAfterEdit', () => {
    it('turns the editing row into a saved folder and leaves other rows alone', () => {
      const state = createStateWithColumns([makeFile('a.png')])
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({ folderName: 'docs', columnIndex: 0 })

      const [folder, file] = state.columns[0]!.items
      expect(folder).toMatchObject({
        name: 'docs',
        type: STORAGE_ROW_TYPES.FOLDER,
        status: STORAGE_ROW_STATUS.READY,
        id: null,
        metadata: null,
      })
      expect(folder?.created_at).toEqual(expect.any(String))
      expect(folder?.updated_at).toBe(folder?.created_at)
      expect(file).toEqual(makeFile('a.png'))
    })

    it('applies the status it is given', () => {
      const state = createStateWithColumns([])
      state.addNewFolderPlaceholder(0)
      state.updateFolderAfterEdit({
        folderName: 'docs',
        columnIndex: 0,
        status: STORAGE_ROW_STATUS.LOADING,
      })

      expect(state.columns[0]?.items[0]?.status).toBe(STORAGE_ROW_STATUS.LOADING)
    })

    it('targets the deepest column when no column index is given', () => {
      const state = createStateWithColumns([], [])
      state.addNewFolderPlaceholder(0)
      state.addNewFolderPlaceholder(1)
      state.updateFolderAfterEdit({ folderName: 'docs' })

      expect(state.columns[0]?.items[0]).toMatchObject({
        name: 'Untitled folder',
        status: STORAGE_ROW_STATUS.EDITING,
      })
      expect(state.columns[1]?.items[0]).toMatchObject({
        name: 'docs',
        status: STORAGE_ROW_STATUS.READY,
      })
    })
  })
})
