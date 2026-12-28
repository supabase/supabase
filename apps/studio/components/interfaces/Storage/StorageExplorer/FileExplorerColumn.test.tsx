import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
  STORAGE_VIEWS,
} from '../Storage.constants'
import type { StorageItem } from '../Storage.types'
import { FileExplorerColumn } from './FileExplorerColumn'

const { mockSnapshot, mockColumn, mockArchivedContext } = vi.hoisted(() => ({
  mockSnapshot: { current: {} as Record<string, unknown> },
  mockColumn: { current: {} as Record<string, unknown> },
  mockArchivedContext: { current: {} as Record<string, unknown> },
}))

vi.mock('@/components/interfaces/Storage/FilesBuckets/useSelectedBucket', () => ({
  useSelectedBucket: () => ({ data: { id: 'my-bucket', name: 'my-bucket' } }),
}))
vi.mock('@/state/storage-explorer', () => ({
  useStorageExplorerStateSnapshot: () => mockSnapshot.current,
}))
vi.mock('./useStorageExplorerColumn', () => ({
  useStorageExplorerColumn: () => mockColumn.current,
}))
vi.mock('./ArchivedFilesContext', () => ({
  useArchivedFilesContext: () => mockArchivedContext.current,
}))
vi.mock('./useStoragePreference', () => ({
  useStoragePreference: () => ({
    view: STORAGE_VIEWS.COLUMNS,
    sortBy: STORAGE_SORT_BY.NAME,
    sortByOrder: STORAGE_SORT_BY_ORDER.ASC,
    setSortBy: vi.fn(),
    setSortByOrder: vi.fn(),
    setView: vi.fn(),
  }),
}))
vi.mock('@/hooks/misc/useCheckPermissionsV2', () => ({
  useAsyncCheckPermissionsV2: () => ({ can: true }),
  FGA_PERMISSIONS: { PROJECT: { STORAGE_WRITE: 'storage_write' } },
}))
// Rows have their own tests; here only which rows the column hands over, and in what state.
vi.mock('./FileExplorerRow', () => ({
  FileExplorerRow: ({ item }: { item: StorageItem }) => (
    <li data-status={item.status}>{item.name}</li>
  ),
}))

// jsdom reports every element as zero-sized, which leaves the virtualizer with nothing to render.
const originalOffsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')
const originalOffsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
    configurable: true,
    get: () => 400,
  })
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => 256,
  })
})
afterAll(() => {
  if (originalOffsetHeight) {
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', originalOffsetHeight)
  }
  if (originalOffsetWidth) {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', originalOffsetWidth)
  }
})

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

const EMPTY_STATE_TEXT = 'Drop your files here'
const NO_SEARCH_RESULTS_TEXT = 'No results found in this folder'

const fetchNextPage = vi.fn()
const setSelectedItems = vi.fn()

/** A settled, single-page column; tests override only what they exercise. */
function setColumn(overrides: Record<string, unknown> = {}) {
  mockColumn.current = {
    path: '',
    items: [],
    isPending: false,
    isError: false,
    error: null,
    hasMoreItems: false,
    isLoadingMoreItems: false,
    fetchNextPage,
    ...overrides,
  }
}

beforeEach(() => {
  mockSnapshot.current = { isSearching: false, projectRef: 'test-ref', setSelectedItems }
  mockArchivedContext.current = { isOverlayEnabled: false, archivedObjects: [] }
  fetchNextPage.mockReset()
  setSelectedItems.mockReset()
  setColumn()
})

describe('FileExplorerColumn', () => {
  it('shows rows instead of the empty state once the column has items', () => {
    setColumn({ items: [makeItem('a.png'), makeItem('b.png')] })
    render(<FileExplorerColumn />)

    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'a.png',
      'b.png',
    ])
    expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
  })

  describe('empty, loading and error states', () => {
    it('shows the upload prompt for an empty folder', () => {
      render(<FileExplorerColumn />)

      expect(screen.getByText(EMPTY_STATE_TEXT)).toBeInTheDocument()
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })

    it('shows neither the upload prompt nor rows while the first page loads', () => {
      setColumn({ isPending: true })
      render(<FileExplorerColumn />)

      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })

    it('shows neither the upload prompt nor rows while the bucket is still resolving', () => {
      render(<FileExplorerColumn isLoading />)

      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })

    it('keeps the loading state and shows a toast when the initial listing fails', () => {
      const toastError = vi.spyOn(toast, 'error').mockImplementation(() => 'listing-error')
      setColumn({ isPending: true })
      const { rerender } = render(<FileExplorerColumn />)

      setColumn({ isLoadingError: true, error: { message: 'bucket listing failed' } })
      rerender(<FileExplorerColumn />)

      expect(toastError).toHaveBeenCalledWith(
        'Failed to retrieve folder contents from "my-bucket": bucket listing failed'
      )
      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
      toastError.mockRestore()
    })

    it('shows the search empty state instead of the upload prompt when a search matches nothing', () => {
      mockSnapshot.current = { isSearching: true }
      render(<FileExplorerColumn itemSearchString="cat" />)

      expect(screen.getByText(NO_SEARCH_RESULTS_TEXT)).toBeInTheDocument()
      expect(
        screen.getByText(/Your search for "cat" did not return any results/)
      ).toBeInTheDocument()
      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
    })

    it('does not show the search empty state while the search box is empty', () => {
      mockSnapshot.current = { isSearching: true }
      render(<FileExplorerColumn itemSearchString="" />)

      expect(screen.queryByText(NO_SEARCH_RESULTS_TEXT)).not.toBeInTheDocument()
      expect(screen.getByText(EMPTY_STATE_TEXT)).toBeInTheDocument()
    })

    it('does not show the search empty state while the search results load', () => {
      mockSnapshot.current = { isSearching: true }
      setColumn({ isPending: true })
      render(<FileExplorerColumn itemSearchString="cat" />)

      expect(screen.queryByText(NO_SEARCH_RESULTS_TEXT)).not.toBeInTheDocument()
    })

    it('treats a column holding only loading rows as a search with no results', () => {
      mockSnapshot.current = { isSearching: true }
      setColumn({
        items: [makeItem('uploading.png', { id: null, status: STORAGE_ROW_STATUS.LOADING })],
      })
      render(<FileExplorerColumn itemSearchString="cat" />)

      expect(screen.getByText(NO_SEARCH_RESULTS_TEXT)).toBeInTheDocument()
    })
  })

  describe('temp rows', () => {
    it('shows the spinner on the folder whose column is loading', () => {
      setColumn({
        loadingFolderName: 'docs',
        items: [
          makeItem('docs', { type: STORAGE_ROW_TYPES.FOLDER }),
          makeItem('other', { type: STORAGE_ROW_TYPES.FOLDER }),
        ],
      })
      render(<FileExplorerColumn />)

      expect(screen.getByText('docs')).toHaveAttribute('data-status', STORAGE_ROW_STATUS.LOADING)
      expect(screen.getByText('other')).toHaveAttribute('data-status', STORAGE_ROW_STATUS.READY)
    })

    it.each([STORAGE_ROW_STATUS.LOADING, STORAGE_ROW_STATUS.EDITING])(
      'renders a %s row among the loaded ones',
      (status) => {
        setColumn({
          items: [
            makeItem('new-folder', { id: null, type: STORAGE_ROW_TYPES.FOLDER, status }),
            makeItem('a.png'),
          ],
        })
        render(<FileExplorerColumn />)

        expect(screen.getByText('new-folder')).toHaveAttribute('data-status', status)
        expect(screen.getByText('a.png')).toHaveAttribute('data-status', STORAGE_ROW_STATUS.READY)
        expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
      }
    )

    it('shows an editing row in an otherwise empty column instead of the upload prompt', () => {
      setColumn({
        items: [
          makeItem('', {
            id: null,
            type: STORAGE_ROW_TYPES.FOLDER,
            status: STORAGE_ROW_STATUS.EDITING,
          }),
        ],
      })
      render(<FileExplorerColumn />)

      expect(screen.getAllByRole('listitem')).toHaveLength(1)
      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
    })
  })

  describe('load more', () => {
    const items = [makeItem('a.png'), makeItem('b.png')]

    it('fetches the next page when the last row is reached', async () => {
      setColumn({ items, hasMoreItems: true })
      render(<FileExplorerColumn />)

      await waitFor(() => expect(fetchNextPage).toHaveBeenCalled())
    })

    it.each([
      { reason: 'the column has no more pages', column: { hasMoreItems: false } },
      {
        reason: 'a page is already loading',
        column: { hasMoreItems: true, isLoadingMoreItems: true },
      },
    ])('does not fetch another page when $reason', async ({ column }) => {
      setColumn({ items, ...column })
      render(<FileExplorerColumn />)

      // Rows are rendered, so the list has had its chance to fire the callback
      expect(await screen.findByText('b.png')).toBeInTheDocument()
      expect(fetchNextPage).not.toHaveBeenCalled()
    })
  })

  describe('archived overlay', () => {
    it('merges archived rows in among the live ones using the active sort', () => {
      mockArchivedContext.current = {
        isOverlayEnabled: true,
        archivedObjects: [
          {
            id: 'archived',
            path: 'Mango.txt',
            archivedAt: '2024-01-01T00:00:00Z',
            currentVersion: { size: 1 },
            noncurrentVersions: [],
          },
        ],
      }
      setColumn({ items: [makeItem('Zebra.txt'), makeItem('apple.txt')] })
      render(<FileExplorerColumn />)

      expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
        'Mango.txt',
        'Zebra.txt',
        'apple.txt',
      ])
    })
  })

  describe('select all items', () => {
    it('selects only the files of this column, tagged with its index', async () => {
      setColumn({
        items: [makeItem('a.png'), makeItem('docs', { type: STORAGE_ROW_TYPES.FOLDER })],
      })
      render(<FileExplorerColumn index={2} />)

      fireEvent.contextMenu(screen.getByText('a.png'))
      fireEvent.click(await screen.findByRole('menuitem', { name: 'Select all items' }))

      expect(setSelectedItems).toHaveBeenCalledWith([
        expect.objectContaining({ name: 'a.png', columnIndex: 2 }),
      ])
    })
  })
})
