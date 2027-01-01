import { render, screen, waitFor } from '@testing-library/react'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { STORAGE_ROW_STATUS, STORAGE_ROW_TYPES, STORAGE_VIEWS } from '../Storage.constants'
import type { StorageColumn, StorageItem } from '../Storage.types'
import { FileExplorerColumn } from './FileExplorerColumn'

const { mockSnapshot } = vi.hoisted(() => ({
  mockSnapshot: { current: { isSearching: false } as Record<string, unknown> },
}))

vi.mock('@/state/storage-explorer', () => ({
  useStorageExplorerStateSnapshot: () => mockSnapshot.current,
}))
vi.mock('./useStoragePreference', () => ({
  useStoragePreference: () => ({
    view: STORAGE_VIEWS.COLUMNS,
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

function makeColumn(overrides: Partial<StorageColumn> = {}): StorageColumn {
  return {
    id: null,
    name: 'my-bucket',
    path: '',
    status: STORAGE_ROW_STATUS.READY,
    items: [],
    cursor: null,
    ...overrides,
  }
}

const EMPTY_STATE_TEXT = 'Drop your files here'
const NO_SEARCH_RESULTS_TEXT = 'No results found in this folder'

beforeEach(() => {
  mockSnapshot.current = { isSearching: false }
})

describe('FileExplorerColumn', () => {
  it('shows rows instead of the empty state once the column has items', () => {
    render(
      <FileExplorerColumn column={makeColumn({ items: [makeItem('a.png'), makeItem('b.png')] })} />
    )

    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'a.png',
      'b.png',
    ])
    expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
  })

  describe('empty and loading states', () => {
    it('shows the upload prompt for an empty folder', () => {
      render(<FileExplorerColumn column={makeColumn()} />)

      expect(screen.getByText(EMPTY_STATE_TEXT)).toBeInTheDocument()
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })

    it('shows neither the upload prompt nor rows while the first page loads', () => {
      render(<FileExplorerColumn column={makeColumn({ status: STORAGE_ROW_STATUS.LOADING })} />)

      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
      expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
    })

    it('keeps the rows it already has visible while the column reloads', () => {
      render(
        <FileExplorerColumn
          column={makeColumn({ status: STORAGE_ROW_STATUS.LOADING, items: [makeItem('a.png')] })}
        />
      )

      expect(screen.getByText('a.png')).toBeInTheDocument()
    })

    it('shows the search empty state instead of the upload prompt when a search matches nothing', () => {
      mockSnapshot.current = { isSearching: true }
      render(<FileExplorerColumn column={makeColumn()} itemSearchString="cat" />)

      expect(screen.getByText(NO_SEARCH_RESULTS_TEXT)).toBeInTheDocument()
      expect(
        screen.getByText(/Your search for "cat" did not return any results/)
      ).toBeInTheDocument()
      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
    })

    it('does not show the search empty state while the search box is empty', () => {
      mockSnapshot.current = { isSearching: true }
      render(<FileExplorerColumn column={makeColumn()} itemSearchString="" />)

      expect(screen.queryByText(NO_SEARCH_RESULTS_TEXT)).not.toBeInTheDocument()
      expect(screen.getByText(EMPTY_STATE_TEXT)).toBeInTheDocument()
    })

    it('does not show the search empty state while the search results load', () => {
      mockSnapshot.current = { isSearching: true }
      render(
        <FileExplorerColumn
          column={makeColumn({ status: STORAGE_ROW_STATUS.LOADING })}
          itemSearchString="cat"
        />
      )

      expect(screen.queryByText(NO_SEARCH_RESULTS_TEXT)).not.toBeInTheDocument()
    })

    it('treats a column holding only loading rows as a search with no results', () => {
      mockSnapshot.current = { isSearching: true }
      render(
        <FileExplorerColumn
          column={makeColumn({
            items: [makeItem('uploading.png', { id: null, status: STORAGE_ROW_STATUS.LOADING })],
          })}
          itemSearchString="cat"
        />
      )

      expect(screen.getByText(NO_SEARCH_RESULTS_TEXT)).toBeInTheDocument()
    })
  })

  describe('temp rows', () => {
    it.each([STORAGE_ROW_STATUS.LOADING, STORAGE_ROW_STATUS.EDITING])(
      'renders a %s row among the loaded ones',
      (status) => {
        render(
          <FileExplorerColumn
            column={makeColumn({
              items: [
                makeItem('new-folder', { id: null, type: STORAGE_ROW_TYPES.FOLDER, status }),
                makeItem('a.png'),
              ],
            })}
          />
        )

        expect(screen.getByText('new-folder')).toHaveAttribute('data-status', status)
        expect(screen.getByText('a.png')).toHaveAttribute('data-status', STORAGE_ROW_STATUS.READY)
        expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
      }
    )

    it('shows an editing row in an otherwise empty column instead of the upload prompt', () => {
      render(
        <FileExplorerColumn
          column={makeColumn({
            items: [
              makeItem('', {
                id: null,
                type: STORAGE_ROW_TYPES.FOLDER,
                status: STORAGE_ROW_STATUS.EDITING,
              }),
            ],
          })}
        />
      )

      expect(screen.getAllByRole('listitem')).toHaveLength(1)
      expect(screen.queryByText(EMPTY_STATE_TEXT)).not.toBeInTheDocument()
    })
  })

  describe('load more', () => {
    const items = [makeItem('a.png'), makeItem('b.png')]

    it('asks for the next page, with its own index and column, when the last row is reached', async () => {
      const onColumnLoadMore = vi.fn()
      const column = makeColumn({ items, hasMoreItems: true, cursor: 'cursor-1' })

      render(<FileExplorerColumn index={2} column={column} onColumnLoadMore={onColumnLoadMore} />)

      await waitFor(() => expect(onColumnLoadMore).toHaveBeenCalledWith(2, column))
    })

    it.each([
      { reason: 'the column has no more pages', column: { hasMoreItems: false } },
      {
        reason: 'a page is already loading',
        column: { hasMoreItems: true, isLoadingMoreItems: true },
      },
      {
        reason: 'the column itself is loading',
        column: { hasMoreItems: true, status: STORAGE_ROW_STATUS.LOADING },
      },
    ])('does not ask for another page when $reason', async ({ column }) => {
      const onColumnLoadMore = vi.fn()

      render(
        <FileExplorerColumn
          column={makeColumn({ items, ...column })}
          onColumnLoadMore={onColumnLoadMore}
        />
      )

      // Rows are rendered, so the list has had its chance to fire the callback
      expect(await screen.findByText('b.png')).toBeInTheDocument()
      expect(onColumnLoadMore).not.toHaveBeenCalled()
    })
  })
})
