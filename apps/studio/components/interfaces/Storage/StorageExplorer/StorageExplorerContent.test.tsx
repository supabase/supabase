import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES } from '../Storage.constants'
import type { StorageColumn, StorageItem } from '../Storage.types'
import { StorageExplorerContent } from './StorageExplorerContent'

const mocks = vi.hoisted(() => ({
  snapshot: {} as Record<string, unknown>,
  versioningEnabled: { current: false },
  promptForConflicts: vi.fn(),
  uploadFiles: vi.fn(),
  moveFiles: vi.fn(),
  fetchMoreFolderContents: vi.fn(),
  setSelectedItems: vi.fn(),
  setSelectedItemsToMove: vi.fn(),
  truncateToColumn: vi.fn(),
}))

vi.mock('@/state/storage-explorer', () => ({
  useStorageExplorerStateSnapshot: () => mocks.snapshot,
}))
vi.mock('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext', () => ({
  useIsStorageVersioningEnabled: () => mocks.versioningEnabled.current,
}))
vi.mock('./StorageExplorerNavigation', () => ({
  useStorageExplorerNavigation: () => ({ truncateToColumn: mocks.truncateToColumn }),
}))
vi.mock('./ArchivedFilesContext', () => ({
  useArchivedFilesContext: () => ({
    isOverlayEnabled: false,
    isListingTruncated: false,
    selectedArchivedObject: undefined,
  }),
}))
vi.mock('./useStorageExplorerShortcuts', () => ({ useStorageExplorerShortcuts: vi.fn() }))
vi.mock('./useUploadConflictPrompt', () => ({
  useUploadConflictPrompt: () => ({
    conflicts: undefined,
    promptForConflicts: mocks.promptForConflicts,
    resolveConflicts: vi.fn(),
  }),
}))

// Everything below has its own tests; these stand-ins only expose the props the content wires up.
vi.mock('./FileExplorer', () => ({
  FileExplorer: (props: {
    onFilesUpload: (event: unknown, columnIndex?: number) => Promise<void>
    onSelectAllItemsInColumn: (columnIndex: number) => void
    onColumnLoadMore: (index: number, column: StorageColumn) => void
    columns: StorageColumn[]
  }) => (
    <div>
      <button onClick={() => props.onColumnLoadMore(1, props.columns[1])}>load more</button>
      <button onClick={() => props.onSelectAllItemsInColumn(0)}>select all</button>
      <button
        onClick={() =>
          props.onFilesUpload({
            persist: vi.fn(),
            target: {},
            dataTransfer: { items: DROPPED_ITEMS },
          })
        }
      >
        drop files
      </button>
    </div>
  ),
}))
vi.mock('./FileExplorerHeader', () => ({
  FileExplorerHeader: (props: {
    itemSearchString: string
    onFilesUpload: (e: unknown) => void
  }) => (
    <div>
      <span>header search: {props.itemSearchString}</span>
      <button
        onClick={() =>
          props.onFilesUpload({ persist: vi.fn(), target: PICKER_TARGET, dataTransfer: undefined })
        }
      >
        pick files
      </button>
    </div>
  ),
}))
vi.mock('./FileExplorerHeaderSelection', () => ({
  FileExplorerHeaderSelection: () => <div>selection header</div>,
}))
vi.mock('./PreviewPane', () => ({ PreviewPane: () => null }))
vi.mock('./ArchivedFilePreviewPane', () => ({ ArchivedFilePreviewPane: () => null }))
vi.mock('./ConfirmDeleteModal', () => ({ ConfirmDeleteModal: () => null }))
vi.mock('./ConfirmPurgeModal', () => ({ ConfirmPurgeModal: () => null }))
vi.mock('./CustomExpiryModal', () => ({ CustomExpiryModal: () => null }))
vi.mock('./UploadConflictModal', () => ({ UploadConflictModal: () => null }))
vi.mock('./MoveItemsModal', () => ({
  MoveItemsModal: (props: {
    visible: boolean
    onSelectMove: (newPath: string) => void
    onSelectCancel: () => void
  }) =>
    props.visible ? (
      <div>
        <button onClick={() => props.onSelectMove('docs/archive')}>confirm move</button>
        <button onClick={props.onSelectCancel}>cancel move</button>
      </div>
    ) : null,
}))

const DROPPED_ITEMS = [{ kind: 'file' }]
const PICKER_FILES = [new File(['x'], 'photo.png')]
const PICKER_TARGET: { files: File[]; value: string } = {
  files: PICKER_FILES,
  value: 'C:\\photo.png',
}

function makeItem(name: string, overrides: Partial<StorageItem> = {}): StorageItem {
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
    ...overrides,
  }
}

function makeColumn(items: StorageItem[]): StorageColumn {
  return {
    id: null,
    name: 'my-bucket',
    path: '',
    status: STORAGE_ROW_STATUS.READY,
    items,
    cursor: null,
  }
}

function renderContent(itemSearchString = '') {
  return render(
    <StorageExplorerContent
      itemSearchString={itemSearchString}
      setItemSearchString={vi.fn()}
      isLoading={false}
    />
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.versioningEnabled.current = false
  PICKER_TARGET.value = 'C:\\photo.png'
  mocks.snapshot = {
    projectRef: 'abcdef',
    columns: [makeColumn([]), makeColumn([])],
    openedFolders: [],
    selectedItems: [],
    selectedItemsToMove: [],
    selectedBucket: { id: 'my-bucket', name: 'my-bucket' },
    fetchMoreFolderContents: mocks.fetchMoreFolderContents,
    uploadFiles: mocks.uploadFiles,
    moveFiles: mocks.moveFiles,
    setSelectedItems: mocks.setSelectedItems,
    setSelectedItemsToMove: mocks.setSelectedItemsToMove,
    setIsSearching: vi.fn(),
  }
})

describe('StorageExplorerContent', () => {
  it('swaps the header for the selection header while items are selected', () => {
    const { unmount } = renderContent()
    expect(screen.getByText(/header search/)).toBeInTheDocument()
    expect(screen.queryByText('selection header')).not.toBeInTheDocument()
    unmount()

    mocks.snapshot.selectedItems = [{ ...makeItem('a.png'), columnIndex: 0 }]
    renderContent()
    expect(screen.getByText('selection header')).toBeInTheDocument()
    expect(screen.queryByText(/header search/)).not.toBeInTheDocument()
  })

  it('loads the next page of a column together with the current search string', async () => {
    renderContent('cat')
    await userEvent.click(screen.getByRole('button', { name: 'load more' }))

    expect(mocks.fetchMoreFolderContents).toHaveBeenCalledWith({
      index: 1,
      column: (mocks.snapshot.columns as StorageColumn[])[1],
      searchString: 'cat',
    })
  })

  describe('upload', () => {
    it('uploads dropped items as a drop', async () => {
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'drop files' }))

      expect(mocks.uploadFiles).toHaveBeenCalledTimes(1)
      expect(mocks.uploadFiles).toHaveBeenCalledWith({
        files: DROPPED_ITEMS,
        columnIndex: -1,
        isDrop: true,
        onConflict: undefined,
      })
    })

    it('uploads files picked in the header as a non-drop and resets the picker', async () => {
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'pick files' }))

      expect(mocks.uploadFiles).toHaveBeenCalledWith({
        files: PICKER_FILES,
        columnIndex: -1,
        isDrop: false,
        onConflict: undefined,
      })
      // Resetting the input is what lets the same file be picked twice in a row
      await vi.waitFor(() => expect(PICKER_TARGET.value).toBe(''))
    })

    it('only asks about name conflicts while versioning is enabled', async () => {
      mocks.versioningEnabled.current = true
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'drop files' }))

      expect(mocks.uploadFiles).toHaveBeenCalledWith(
        expect.objectContaining({ onConflict: mocks.promptForConflicts })
      )
    })
  })

  describe('move', () => {
    const itemToMove = { ...makeItem('a.png'), columnIndex: 0 }

    it('does not offer the move dialog until something is queued to move', () => {
      renderContent()
      expect(screen.queryByRole('button', { name: 'confirm move' })).not.toBeInTheDocument()
    })

    it('moves the queued items to the chosen path', async () => {
      mocks.snapshot.selectedItemsToMove = [itemToMove]
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'confirm move' }))

      expect(mocks.moveFiles).toHaveBeenCalledWith('docs/archive')
    })

    it('clears the queue when the move is cancelled', async () => {
      mocks.snapshot.selectedItemsToMove = [itemToMove]
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'cancel move' }))

      expect(mocks.setSelectedItemsToMove).toHaveBeenCalledWith([])
      expect(mocks.moveFiles).not.toHaveBeenCalled()
    })
  })

  describe('select all in column', () => {
    it('selects the files of the column, leaving out folders and archived rows', async () => {
      mocks.snapshot.columns = [
        makeColumn([
          makeItem('a.png'),
          makeItem('docs', { type: STORAGE_ROW_TYPES.FOLDER }),
          makeItem('old.png', { archived: { archivedObjectId: 'x' } }),
        ]),
      ]
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'select all' }))

      expect(mocks.setSelectedItems).toHaveBeenCalledWith([
        expect.objectContaining({ id: 'a.png', columnIndex: 0 }),
      ])
    })

    it('deselects them again when they are all selected already', async () => {
      const other = { ...makeItem('other.png'), columnIndex: 1 }
      mocks.snapshot.columns = [makeColumn([makeItem('a.png')])]
      mocks.snapshot.selectedItems = [{ ...makeItem('a.png'), columnIndex: 0 }, other]
      renderContent()
      await userEvent.click(screen.getByRole('button', { name: 'select all' }))

      expect(mocks.setSelectedItems).toHaveBeenCalledWith([other])
    })
  })
})
