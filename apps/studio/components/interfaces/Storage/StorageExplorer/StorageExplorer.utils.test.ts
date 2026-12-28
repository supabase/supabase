// @vitest-environment jsdom
import { toast } from 'sonner'
import { copyToClipboard } from 'ui'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
} from '@/components/interfaces/Storage/Storage.constants'
import type { StorageItem } from '@/components/interfaces/Storage/Storage.types'
import {
  copyStorageExplorerUrl,
  copyStoragePath,
  describeUploadFailure,
  formatFolderItemsV2,
  getListV2EntryName,
  getPathAlongFoldersToIndex,
  getPathAlongOpenedFolders,
  getReplaceableFileNames,
  getStorageExplorerUrlForItem,
  getStorageItemPath,
  getStoragePathForItem,
  getUploadNameConflicts,
  parseStoragePath,
  sanitizeNameForDuplicateInColumn,
  serializeStoragePath,
  sortStorageItems,
  validateFolderName,
} from '@/components/interfaces/Storage/StorageExplorer/StorageExplorer.utils'

function makeBucket(name: string) {
  return {
    id: name,
    name,
    owner: 'owner',
    public: false,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  }
}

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

describe('validateFolderName', () => {
  it.each([
    'myfolder',
    'MyFolder123',
    'my_folder',
    'my-folder',
    'my.folder',
    'my folder',
    'folder!',
    "folder'",
    'folder(1)',
    'folder*',
    'folder&name',
    'folder$name',
    'folder@name',
    'folder=name',
    'folder;name',
    'folder:name',
    'folder+name',
    'folder,name',
    'folder?name',
    'parent/child',
    '',
  ])('accepts %j', (name) => {
    expect(validateFolderName(name)).toBeNull()
  })

  it.each(['#', '%', '^', '['])('rejects a name containing %s', (char) => {
    expect(validateFolderName(`my${char}folder`)).toBe(
      `Folder name cannot contain the "${char}" character`
    )
  })
})

describe('getPathAlongOpenedFolders', () => {
  const selectedBucket = makeBucket('my-bucket')

  it('returns only the bucket name when there are no opened folders and includeBucket=true', () => {
    expect(getPathAlongOpenedFolders({ openedFolders: [], selectedBucket })).toBe('my-bucket')
  })

  it('returns bucket/folder when one folder is open and includeBucket=true', () => {
    expect(
      getPathAlongOpenedFolders({ openedFolders: [makeFolder('images')], selectedBucket })
    ).toBe('my-bucket/images')
  })

  it('returns the full path when multiple folders are open and includeBucket=true', () => {
    const openedFolders = [makeFolder('images'), makeFolder('2024'), makeFolder('january')]
    expect(getPathAlongOpenedFolders({ openedFolders, selectedBucket })).toBe(
      'my-bucket/images/2024/january'
    )
  })

  it('returns an empty string when there are no opened folders and includeBucket=false', () => {
    expect(getPathAlongOpenedFolders({ openedFolders: [], selectedBucket }, false)).toBe('')
  })

  it('returns the folder path without the bucket when includeBucket=false', () => {
    const openedFolders = [makeFolder('images'), makeFolder('2024')]
    expect(getPathAlongOpenedFolders({ openedFolders, selectedBucket }, false)).toBe('images/2024')
  })
})

describe('getPathAlongFoldersToIndex', () => {
  const openedFolders = [makeFolder('images'), makeFolder('2024'), makeFolder('january')]

  it('returns an empty string for index 0', () => {
    expect(getPathAlongFoldersToIndex({ openedFolders }, 0)).toBe('')
  })

  it('returns folders joined up to (not including) the given index', () => {
    expect(getPathAlongFoldersToIndex({ openedFolders }, 1)).toBe('images')
    expect(getPathAlongFoldersToIndex({ openedFolders }, 2)).toBe('images/2024')
    expect(getPathAlongFoldersToIndex({ openedFolders }, 3)).toBe('images/2024/january')
  })

  it('returns an empty string for an empty openedFolders array', () => {
    expect(getPathAlongFoldersToIndex({ openedFolders: [] }, 5)).toBe('')
  })
})

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))
vi.mock('ui', () => ({ copyToClipboard: vi.fn() }))

describe('sanitizeNameForDuplicateInColumn', () => {
  // Reset mock call counts between tests
  beforeEach(() => vi.mocked(toast.error).mockClear())

  // Build a state with one column per array of item overrides.
  // e.g. makeState([['a.txt'], ['b.txt', 'c.txt']]) → two columns
  function makeState(columns: Array<Array<Partial<StorageItem>>>) {
    const itemsByPath = new Map<string, StorageItem[]>(
      columns.map((columnItems, i) => [
        `col-${i}`,
        columnItems.map((overrides) => ({
          id: 'file-id',
          name: 'file.txt',
          type: STORAGE_ROW_TYPES.FILE,
          status: STORAGE_ROW_STATUS.READY,
          metadata: null,
          isCorrupted: false,
          created_at: null,
          updated_at: null,
          last_accessed_at: null,
          ...overrides,
        })),
      ])
    )
    return {
      getColumnPathAt: (columnIndex?: number) => {
        const index = columnIndex ?? columns.length - 1
        return index >= 0 && index < columns.length ? `col-${index}` : undefined
      },
      getColumnItems: (path: string) => itemsByPath.get(path),
    }
  }

  it('returns the original name when there is no conflict', () => {
    const state = makeState([[{ name: 'other.txt' }]])
    expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt' })).toBe('file.txt')
  })

  it('treats names that differ only by case as distinct', () => {
    const state = makeState([[{ name: 'FILE.TXT' }]])
    expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt' })).toBe('file.txt')
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('skips items that are currently being edited', () => {
    const state = makeState([[{ name: 'file.txt', status: STORAGE_ROW_STATUS.EDITING }]])
    expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt' })).toBe('file.txt')
  })

  describe('reservedNames', () => {
    it('treats a reserved name as taken even though no column holds it', () => {
      const state = makeState([[{ name: 'other.txt' }]])
      expect(
        sanitizeNameForDuplicateInColumn(state, {
          name: 'file.txt',
          autofix: true,
          reservedNames: ['file.txt'],
        })
      ).toBe('file (1).txt')
    })

    it('matches a reserved name case-sensitively, like a column name', () => {
      const state = makeState([[{ name: 'other.txt' }]])
      expect(
        sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', reservedNames: ['FILE.TXT'] })
      ).toBe('file.txt')
    })
  })

  describe('columnIndex', () => {
    // Two-column state: col 0 has 'file.txt', col 1 has 'other.txt'
    const state = makeState([[{ name: 'file.txt' }], [{ name: 'other.txt' }]])

    it('defaults to the last column when columnIndex is omitted', () => {
      // col 1 has 'other.txt', not 'file.txt' → no conflict
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt' })).toBe('file.txt')
    })

    it('uses the explicitly provided columnIndex', () => {
      // col 0 has 'file.txt' → conflict
      expect(
        sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', columnIndex: 0 })
      ).toBeNull()
      expect(toast.error).toHaveBeenCalled()
    })

    it('only checks the specified column, ignoring conflicts in other columns', () => {
      // col 1 has 'other.txt' but not 'file.txt' → no conflict at columnIndex 1
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', columnIndex: 1 })).toBe(
        'file.txt'
      )
    })
  })

  describe('autofix: false (default)', () => {
    it('shows an error toast and returns null on conflict', () => {
      const state = makeState([[{ name: 'file.txt' }]])
      const result = sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', autofix: false })
      expect(result).toBeNull()
      expect(toast.error).toHaveBeenCalledWith(
        'The name file.txt already exists in the current directory. Please use a different name.'
      )
    })
  })

  describe('autofix: true', () => {
    it('appends (1) to a file name with no prior duplicates', () => {
      const state = makeState([[{ name: 'file.txt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', autofix: true })).toBe(
        'file (1).txt'
      )
    })

    it('appends (2) when one auto-named duplicate already exists', () => {
      const state = makeState([[{ name: 'file.txt' }, { name: 'file (1).txt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', autofix: true })).toBe(
        'file (2).txt'
      )
    })

    it('chooses an unused name when a numbered duplicate has been deleted', () => {
      const existingNames = ['file.txt', 'file (2).txt']
      const state = makeState([existingNames.map((name) => ({ name }))])

      const result = sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', autofix: true })

      expect(result).toBe('file (3).txt')
      expect(existingNames).not.toContain(result)
    })

    it('counts suffixes case-sensitively, matching the clash check', () => {
      const state = makeState([[{ name: 'File.txt' }, { name: 'file (1).txt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'File.txt', autofix: true })).toBe(
        'File (1).txt'
      )
    })

    it('ignores names that only end with the duplicate pattern', () => {
      const state = makeState([[{ name: 'file.txt' }, { name: 'myfile (99).txt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', autofix: true })).toBe(
        'file (1).txt'
      )
    })

    it('counts a reserved duplicate, so the suffix skips a name an archived file holds', () => {
      // Without this the upload lands on `file (1).txt` and restores the archived file,
      // which is exactly what picking "keep both" declined.
      const state = makeState([[{ name: 'file.txt' }]])
      expect(
        sanitizeNameForDuplicateInColumn(state, {
          name: 'file.txt',
          autofix: true,
          reservedNames: ['file (1).txt'],
        })
      ).toBe('file (2).txt')
    })

    it('treats regex metacharacters in the name literally', () => {
      const state = makeState([[{ name: 'a+b.txt' }, { name: 'a+b (1).txt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'a+b.txt', autofix: true })).toBe(
        'a+b (2).txt'
      )
    })

    it('ignores unrelated names that only match when the name is read as a regex', () => {
      // `a+b` as a pattern would match `aab (7).txt` and push the suffix to 8.
      const state = makeState([[{ name: 'a+b.txt' }, { name: 'aab (7).txt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'a+b.txt', autofix: true })).toBe(
        'a+b (1).txt'
      )
    })

    it('matches the extension dot literally', () => {
      const state = makeState([[{ name: 'file.txt' }, { name: 'file (5)xtxt' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'file.txt', autofix: true })).toBe(
        'file (1).txt'
      )
    })

    it('treats the whole name as the extension when there is no dot (existing behaviour)', () => {
      // NOTE: the function splits on '.' and always treats the last segment as the
      // extension, so a dotless name produces " (1).myfile" rather than "myfile (1)".
      // This is a known quirk of the implementation — not a regression.
      const state = makeState([[{ name: 'myfile' }]])
      expect(sanitizeNameForDuplicateInColumn(state, { name: 'myfile', autofix: true })).toBe(
        ' (1).myfile'
      )
    })
  })
})

describe('parseStoragePath', () => {
  it('returns an empty array for an absent or empty param', () => {
    expect(parseStoragePath(null)).toEqual([])
    expect(parseStoragePath(undefined)).toEqual([])
    expect(parseStoragePath('')).toEqual([])
  })

  it('splits a slash-joined path into segments', () => {
    expect(parseStoragePath('a/b/c')).toEqual(['a', 'b', 'c'])
  })

  it('tolerates leading, trailing and repeated slashes', () => {
    expect(parseStoragePath('/a//b/')).toEqual(['a', 'b'])
    expect(parseStoragePath('///')).toEqual([])
  })

  it('preserves spaces and unicode within a segment', () => {
    expect(parseStoragePath('my folder/ünïcode 📁/x')).toEqual(['my folder', 'ünïcode 📁', 'x'])
  })
})

describe('serializeStoragePath', () => {
  it('returns an empty string for the bucket root so clearOnDefault strips the param', () => {
    expect(serializeStoragePath([])).toBe('')
  })

  it('joins segments with a slash', () => {
    expect(serializeStoragePath(['a', 'b', 'c'])).toBe('a/b/c')
  })

  it('drops empty segments', () => {
    expect(serializeStoragePath(['a', '', 'b'])).toBe('a/b')
  })

  it('round-trips with parseStoragePath', () => {
    const segments = ['images', 'my folder', '2024']
    expect(parseStoragePath(serializeStoragePath(segments))).toEqual(segments)
  })
})

function makeFile(name: string): StorageItem {
  return { ...makeFolder(name), id: name, type: STORAGE_ROW_TYPES.FILE }
}

describe('getStoragePathForItem', () => {
  it('returns just the name at the bucket root', () => {
    expect(getStoragePathForItem([], { ...makeFile('photo.png'), columnIndex: 0 })).toBe(
      'photo.png'
    )
  })

  it('joins the opened folder chain above the item', () => {
    const openedFolders = [makeFolder('avatars'), makeFolder('2024')]
    expect(getStoragePathForItem(openedFolders, { ...makeFile('photo.png'), columnIndex: 2 })).toBe(
      'avatars/2024/photo.png'
    )
  })

  it('uses the same shape for folders', () => {
    const openedFolders = [makeFolder('avatars')]
    expect(getStoragePathForItem(openedFolders, { ...makeFolder('2024'), columnIndex: 1 })).toBe(
      'avatars/2024'
    )
  })
})

describe('getStorageExplorerUrlForItem', () => {
  const projectRef = 'abcdef'
  const bucketId = 'my-bucket'

  it('points a folder link at the folder itself', () => {
    const url = new URL(
      getStorageExplorerUrlForItem({
        openedFolders: [makeFolder('avatars')],
        item: { ...makeFolder('2024'), columnIndex: 1 },
        projectRef,
        bucketId,
      })
    )

    expect(url.pathname).toContain(`/project/${projectRef}/storage/files/buckets/${bucketId}`)
    expect(url.searchParams.get('path')).toBe('avatars/2024')
    expect(url.searchParams.get('preview')).toBeNull()
  })

  it('points a file link at its parent folder plus the file', () => {
    const url = new URL(
      getStorageExplorerUrlForItem({
        openedFolders: [makeFolder('avatars'), makeFolder('2024')],
        item: { ...makeFile('photo.png'), columnIndex: 2 },
        projectRef,
        bucketId,
      })
    )

    expect(url.searchParams.get('path')).toBe('avatars/2024')
    expect(url.searchParams.get('preview')).toBe('photo.png')
  })

  it('omits path at the bucket root', () => {
    const url = new URL(
      getStorageExplorerUrlForItem({
        openedFolders: [],
        item: { ...makeFile('photo.png'), columnIndex: 0 },
        projectRef,
        bucketId,
      })
    )

    expect(url.searchParams.get('path')).toBeNull()
    expect(url.searchParams.get('preview')).toBe('photo.png')
  })

  it('escapes a bucket id that needs encoding', () => {
    const url = new URL(
      getStorageExplorerUrlForItem({
        openedFolders: [],
        item: { ...makeFolder('a'), columnIndex: 0 },
        projectRef,
        bucketId: 'a b/c',
      })
    )

    expect(url.pathname).toContain('a%20b%2Fc')
  })
})

describe('clipboard helpers', () => {
  beforeEach(() => {
    vi.mocked(copyToClipboard).mockClear()
    vi.mocked(toast.success).mockClear()
  })

  it('announces a copied relative path only once the write has landed', () => {
    copyStoragePath([makeFolder('images')], { ...makeFile('photo.png'), columnIndex: 1 })

    const [text, onCopied] = vi.mocked(copyToClipboard).mock.calls[0]
    expect(text).toBe('images/photo.png')
    // The write is async and reports its own failure, so nothing is claimed up front
    expect(toast.success).not.toHaveBeenCalled()

    onCopied?.()
    expect(toast.success).toHaveBeenCalledWith('Copied relative path for "photo.png"')
  })

  it('announces a copied URL only once the write has landed', () => {
    copyStorageExplorerUrl({
      openedFolders: [],
      item: { ...makeFile('photo.png'), columnIndex: 0 },
      projectRef: 'abcdefghijklmnopqrst',
      bucketId: 'my-bucket',
    })

    const [text, onCopied] = vi.mocked(copyToClipboard).mock.calls[0]
    expect(text).toContain('preview=photo.png')
    expect(toast.success).not.toHaveBeenCalled()

    onCopied?.()
    expect(toast.success).toHaveBeenCalledWith('Copied URL for "photo.png"')
  })
})

describe('getStorageItemPath', () => {
  const openedFolders = [makeFolder('images'), makeFolder('2024'), makeFolder('january')]

  it('returns the bare name for an item at the bucket root', () => {
    expect(getStorageItemPath({ openedFolders }, { name: 'avatar.png', columnIndex: 0 })).toBe(
      'avatar.png'
    )
  })

  it('prefixes the folders opened above the item', () => {
    expect(getStorageItemPath({ openedFolders }, { name: 'avatar.png', columnIndex: 2 })).toBe(
      'images/2024/avatar.png'
    )
  })

  it('ignores folders opened below the item', () => {
    // The user drilled into january, but the item sits in the 2024 column.
    expect(getStorageItemPath({ openedFolders }, { name: 'notes.txt', columnIndex: 1 })).toBe(
      'images/notes.txt'
    )
  })
})

describe('describeUploadFailure', () => {
  it('names the allowed types when the bucket rejects the mime type', () => {
    expect(
      describeUploadFailure({
        status: 415,
        fallback: 'tus: unexpected response',
        allowedMimeTypes: ['image/png', 'image/jpeg'],
      })
    ).toBe(
      'that file type is not allowed in this bucket. Allowed MIME types: image/png, image/jpeg.'
    )
  })

  it('omits the list when the bucket allows everything', () => {
    expect(describeUploadFailure({ status: 415, fallback: 'tus: unexpected response' })).toBe(
      'that file type is not allowed in this bucket.'
    )
  })

  it('explains a size rejection', () => {
    expect(describeUploadFailure({ status: 413, fallback: 'tus: unexpected response' })).toBe(
      'the file exceeds the bucket file size limit.'
    )
  })

  it('falls back to the raw message for anything else', () => {
    expect(describeUploadFailure({ status: 500, fallback: 'network down' })).toBe('network down')
    expect(describeUploadFailure({ fallback: 'network down' })).toBe('network down')
  })
})

describe('getUploadNameConflicts', () => {
  it('returns the names already taken in the destination', () => {
    expect(
      getUploadNameConflicts({
        fileNames: ['photo.png', 'notes.txt'],
        existingNames: ['photo.png', 'archive.zip'],
      })
    ).toEqual(['photo.png'])
  })

  it('does not treat a name differing only by case as a conflict', () => {
    expect(
      getUploadNameConflicts({ fileNames: ['Photo.PNG'], existingNames: ['photo.png'] })
    ).toEqual([])
  })

  it('returns nothing when every name is free', () => {
    expect(
      getUploadNameConflicts({ fileNames: ['photo.png'], existingNames: ['notes.txt'] })
    ).toEqual([])
    expect(getUploadNameConflicts({ fileNames: [], existingNames: ['photo.png'] })).toEqual([])
  })

  it('reports a name once even when it is uploaded twice', () => {
    expect(
      getUploadNameConflicts({
        fileNames: ['photo.png', 'photo.png'],
        existingNames: ['photo.png'],
      })
    ).toEqual(['photo.png'])
  })
})

describe('getReplaceableFileNames', () => {
  const file = (overrides: Partial<StorageItem>): StorageItem => ({
    id: 'file-id',
    name: 'file.txt',
    type: STORAGE_ROW_TYPES.FILE,
    status: STORAGE_ROW_STATUS.READY,
    metadata: null,
    isCorrupted: false,
    created_at: null,
    updated_at: null,
    last_accessed_at: null,
    ...overrides,
  })

  it('offers every file on an enabled bucket, where any replace keeps what it lands on', () => {
    expect(
      getReplaceableFileNames({
        items: [file({ name: 'a.txt', is_versioned: true }), file({ name: 'b.txt' })],
        versioningState: 'enabled',
      })
    ).toEqual(['a.txt', 'b.txt'])
  })

  it('offers only a pre-suspension file once the bucket is suspended', () => {
    // Its replacement is unversioned, so the write after it retains nothing — which is why
    // `b.txt`, written while suspended, is not worth asking about.
    expect(
      getReplaceableFileNames({
        items: [
          file({ name: 'a.txt', is_versioned: true }),
          file({ name: 'b.txt', is_versioned: false }),
        ],
        versioningState: 'suspended',
      })
    ).toEqual(['a.txt'])
  })

  it('offers nothing on a suspended bucket when the flag is absent', () => {
    // Nothing is promised that the write might not deliver; the upload renames instead.
    expect(
      getReplaceableFileNames({
        items: [file({ name: 'a.txt' }), file({ name: 'b.txt', is_versioned: null })],
        versioningState: 'suspended',
      })
    ).toEqual([])
  })

  it('offers nothing on a disabled bucket', () => {
    expect(
      getReplaceableFileNames({
        items: [file({ name: 'a.txt', is_versioned: true })],
        versioningState: 'disabled',
      })
    ).toEqual([])
  })

  it('skips folders and rows being renamed', () => {
    expect(
      getReplaceableFileNames({
        items: [
          file({ name: 'folder', type: STORAGE_ROW_TYPES.FOLDER, id: null }),
          file({ name: 'editing.txt', status: STORAGE_ROW_STATUS.EDITING }),
          file({ name: 'a.txt' }),
        ],
        versioningState: 'enabled',
      })
    ).toEqual(['a.txt'])
  })
})

describe('getListV2EntryName', () => {
  it('returns a bare file name unchanged', () => {
    expect(getListV2EntryName('file.png')).toBe('file.png')
  })

  it('strips the trailing slash off a folder and takes the last segment', () => {
    expect(getListV2EntryName('outer/inner/')).toBe('inner')
  })

  it('takes the last segment of a full-path file name', () => {
    expect(getListV2EntryName('a/b/file.png')).toBe('file.png')
  })
})

describe('sortStorageItems', () => {
  function makeSortable(
    name: string,
    date: string | null = null,
    type: STORAGE_ROW_TYPES = STORAGE_ROW_TYPES.FILE
  ) {
    return { name, type, created_at: date, updated_at: date, last_accessed_at: date }
  }

  function sortNames(
    items: ReturnType<typeof makeSortable>[],
    column: STORAGE_SORT_BY,
    order = STORAGE_SORT_BY_ORDER.ASC
  ) {
    return sortStorageItems(items, { column, order }).map((item) => item.name)
  }

  it('sorts by name ascending by default direction', () => {
    const items = [makeSortable('zebra'), makeSortable('apple')]
    expect(
      sortStorageItems(items, {
        column: STORAGE_SORT_BY.NAME,
        order: STORAGE_SORT_BY_ORDER.ASC,
      }).map((i) => i.name)
    ).toEqual(['apple', 'zebra'])
  })

  it('sorts descending when requested', () => {
    const items = [makeSortable('apple'), makeSortable('zebra')]
    expect(
      sortStorageItems(items, {
        column: STORAGE_SORT_BY.NAME,
        order: STORAGE_SORT_BY_ORDER.DESC,
      }).map((i) => i.name)
    ).toEqual(['zebra', 'apple'])
  })

  it('sorts by created_at, treating a null value as empty', () => {
    const items = [makeSortable('has-date', '2024-01-01T00:00:00Z'), makeSortable('no-date', null)]
    expect(
      sortStorageItems(items, {
        column: STORAGE_SORT_BY.CREATED_AT,
        order: STORAGE_SORT_BY_ORDER.ASC,
      }).map((i) => i.name)
    ).toEqual(['no-date', 'has-date'])
  })

  it('orders names by code point, like the server, rather than by locale or UTF-16 unit', () => {
    // U+FF21 is below U+1F600, although the latter's surrogate pair compares lower with `<`
    const items = ['\u{1F600}', 'apple', '\uFF21', 'Zebra'].map((name) => makeSortable(name))

    expect(sortNames(items, STORAGE_SORT_BY.NAME)).toEqual([
      'Zebra',
      'apple',
      '\uFF21',
      '\u{1F600}',
    ])
  })

  it('compares a folder as its key, which ends in a slash', () => {
    const items = [
      makeSortable('a0'),
      makeSortable('a', null, STORAGE_ROW_TYPES.FOLDER),
      makeSortable('a.txt'),
    ]

    expect(sortNames(items, STORAGE_SORT_BY.NAME)).toEqual(['a.txt', 'a', 'a0'])
  })

  it('breaks a time tie by name, in the same direction', () => {
    // The same instant to the millisecond, written two ways
    const items = [
      makeSortable('b', '2024-01-01T00:00:00.000+00:00'),
      makeSortable('a', '2024-01-01T00:00:00Z'),
    ]

    expect(sortNames(items, STORAGE_SORT_BY.UPDATED_AT)).toEqual(['a', 'b'])
    expect(sortNames(items, STORAGE_SORT_BY.UPDATED_AT, STORAGE_SORT_BY_ORDER.DESC)).toEqual([
      'b',
      'a',
    ])
  })

  it('compares timestamps as instants rather than as strings', () => {
    const items = [
      makeSortable('later', '2024-01-01T00:00:00Z'),
      makeSortable('earlier', '2024-01-01T01:00:00+02:00'),
    ]

    expect(sortNames(items, STORAGE_SORT_BY.CREATED_AT)).toEqual(['earlier', 'later'])
  })

  it('does not mutate the input array', () => {
    const items = [makeSortable('zebra'), makeSortable('apple')]
    sortStorageItems(items, { column: STORAGE_SORT_BY.NAME, order: STORAGE_SORT_BY_ORDER.ASC })
    expect(items.map((i) => i.name)).toEqual(['zebra', 'apple'])
  })
})

describe('formatFolderItemsV2', () => {
  const NAME_ASC = { column: STORAGE_SORT_BY.NAME, order: STORAGE_SORT_BY_ORDER.ASC }

  it('tags folders with id: null', () => {
    const items = formatFolderItemsV2({ folders: [{ name: 'a/inner/' }], objects: [] }, NAME_ASC)

    expect(items).toEqual([
      expect.objectContaining({ name: 'inner', type: STORAGE_ROW_TYPES.FOLDER, id: null }),
    ])
  })

  it('sorts folders and files together by the given column, interleaving rather than grouping folders first', () => {
    const items = formatFolderItemsV2(
      {
        folders: [{ name: 'banana/' }],
        objects: [
          {
            id: 'apple-id',
            name: 'apple.png',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
            last_accessed_at: '2024-01-01T00:00:00Z',
            metadata: null,
          },
          {
            id: 'cherry-id',
            name: 'cherry.png',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
            last_accessed_at: '2024-01-01T00:00:00Z',
            metadata: null,
          },
        ],
      },
      NAME_ASC
    )

    expect(items.map((item) => ({ name: item.name, type: item.type }))).toEqual([
      { name: 'apple.png', type: STORAGE_ROW_TYPES.FILE },
      { name: 'banana', type: STORAGE_ROW_TYPES.FOLDER },
      { name: 'cherry.png', type: STORAGE_ROW_TYPES.FILE },
    ])
  })

  it('sorts descending when requested', () => {
    const items = formatFolderItemsV2(
      {
        folders: [{ name: 'apple/' }],
        objects: [
          {
            id: 'banana-id',
            name: 'banana.png',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
            last_accessed_at: '2024-01-01T00:00:00Z',
            metadata: null,
          },
        ],
      },
      { column: STORAGE_SORT_BY.NAME, order: STORAGE_SORT_BY_ORDER.DESC }
    )

    expect(items.map((item) => item.name)).toEqual(['banana.png', 'apple'])
  })

  it('places a folder by its own timestamp in a date sort', () => {
    const makeObject = (name: string, date: string) => ({
      id: `id-${name}`,
      name,
      created_at: date,
      updated_at: date,
      last_accessed_at: date,
      metadata: null,
    })
    // Not declared on the API's folder type, but returned by the server for time sorts
    const folder = {
      name: 'folder/',
      created_at: '2024-02-01T00:00:00Z',
      updated_at: '2024-02-01T00:00:00Z',
    }

    const items = formatFolderItemsV2(
      {
        folders: [folder],
        objects: [
          makeObject('old.png', '2024-01-01T00:00:00Z'),
          makeObject('new.png', '2024-03-01T00:00:00Z'),
        ],
      },
      { column: STORAGE_SORT_BY.CREATED_AT, order: STORAGE_SORT_BY_ORDER.ASC }
    )

    expect(items.map((item) => item.name)).toEqual(['old.png', 'folder', 'new.png'])
    expect(items[1]).toMatchObject({
      created_at: folder.created_at,
      updated_at: folder.updated_at,
      last_accessed_at: null,
    })
  })

  it('drops the empty-folder placeholder and builds path from the given prefix', () => {
    const items = formatFolderItemsV2(
      {
        folders: [],
        objects: [
          {
            id: 'placeholder-id',
            name: 'a/b/.emptyFolderPlaceholder',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
            last_accessed_at: '2024-01-01T00:00:00Z',
            metadata: null,
          },
          {
            id: 'file-id',
            name: 'a/b/file.png',
            created_at: '2024-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
            last_accessed_at: '2024-01-01T00:00:00Z',
            metadata: { size: 1, mimetype: 'image/png' },
          },
        ],
      },
      NAME_ASC,
      'a/b'
    )

    expect(items.map((item) => ({ name: item.name, path: item.path }))).toEqual([
      { name: 'file.png', path: 'a/b/file.png' },
    ])
  })
})
