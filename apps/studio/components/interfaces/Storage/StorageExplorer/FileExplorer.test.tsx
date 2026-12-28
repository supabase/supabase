import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  STORAGE_ROW_STATUS,
  STORAGE_ROW_TYPES,
  STORAGE_SORT_BY,
  STORAGE_SORT_BY_ORDER,
  STORAGE_VIEWS,
} from '../Storage.constants'
import type { StorageColumn, StorageItem } from '../Storage.types'
import { FileExplorer } from './FileExplorer'

const {
  mockUseStorageExplorerStateSnapshot,
  mockUseStoragePreference,
  mockUseArchivedFilesContext,
} = vi.hoisted(() => ({
  mockUseStorageExplorerStateSnapshot: vi.fn(),
  mockUseStoragePreference: vi.fn(),
  mockUseArchivedFilesContext: vi.fn(),
}))

vi.mock('@/state/storage-explorer', () => ({
  useStorageExplorerStateSnapshot: () => mockUseStorageExplorerStateSnapshot(),
}))
vi.mock('./useStoragePreference', () => ({
  useStoragePreference: () => mockUseStoragePreference(),
}))
vi.mock('./ArchivedFilesContext', () => ({
  useArchivedFilesContext: () => mockUseArchivedFilesContext(),
}))
// Rows are reduced to their names: only their order and the scroll container matter here.
vi.mock('./FileExplorerColumn', () => ({
  FileExplorerColumn: ({ column }: { column: StorageColumn }) => (
    <ul>
      {column.items.map((item) => (
        <li key={item.name}>{item.name}</li>
      ))}
    </ul>
  ),
}))

const COLUMN_WIDTH = 256
const CONTAINER_WIDTH = 600
const PREVIEW_PANE_WIDTH = 450

function makeColumns(count: number): StorageColumn[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `col-${index}`,
    name: `col-${index}`,
    path: '',
    status: STORAGE_ROW_STATUS.READY,
    items: [],
    cursor: null,
  }))
}

/**
 * jsdom reports every element as zero-sized, so the scroll container's geometry is
 * defined by hand: total width grows with the column count, and the visible width
 * shrinks while the preview pane is open.
 */
function applyLayout(
  container: HTMLElement,
  { columnCount, isPreviewOpen }: { columnCount: number; isPreviewOpen: boolean }
) {
  Object.defineProperty(container, 'scrollWidth', {
    configurable: true,
    get: () => columnCount * COLUMN_WIDTH,
  })
  Object.defineProperty(container, 'clientWidth', {
    configurable: true,
    get: () => CONTAINER_WIDTH - (isPreviewOpen ? PREVIEW_PANE_WIDTH : 0),
  })
}

/** The callbacks have runtime defaults but are required by the prop type. */
const noopProps = {
  selectedItems: [],
  itemSearchString: '',
  onFilesUpload: vi.fn(),
  onSelectAllItemsInColumn: vi.fn(),
  onSelectColumnEmptySpace: vi.fn(),
  onColumnLoadMore: vi.fn(),
}

function getScrollContainer() {
  const container = document.querySelector('.file-explorer')
  if (!(container instanceof HTMLElement)) throw new Error('scroll container not found')
  return container
}

describe('FileExplorer horizontal scroll', () => {
  beforeEach(() => {
    mockUseArchivedFilesContext.mockReturnValue({ isOverlayEnabled: false, archivedObjects: [] })
    mockUseStorageExplorerStateSnapshot.mockReset()
    mockUseStoragePreference.mockReset()
    mockUseStoragePreference.mockReturnValue({ view: STORAGE_VIEWS.COLUMNS })
    mockUseStorageExplorerStateSnapshot.mockReturnValue({
      projectRef: 'test-ref',
      pendingRows: {},
      rowOverrides: {},
      selectedFilePreview: undefined,
    })
  })

  it('scrolls the deepest column into view', () => {
    const columns = makeColumns(4)
    const { rerender } = render(<FileExplorer columns={[]} {...noopProps} />)

    const container = getScrollContainer()
    applyLayout(container, { columnCount: 4, isPreviewOpen: false })
    rerender(<FileExplorer columns={columns} {...noopProps} />)

    expect(container.scrollLeft).toBe(4 * COLUMN_WIDTH - CONTAINER_WIDTH)
  })

  it('re-scrolls when the preview pane opens and takes width off the container', () => {
    const columns = makeColumns(4)
    const { rerender } = render(<FileExplorer columns={columns} {...noopProps} />)

    const container = getScrollContainer()
    applyLayout(container, { columnCount: 4, isPreviewOpen: false })
    rerender(<FileExplorer columns={columns} {...noopProps} />)
    const scrollBeforePreview = container.scrollLeft

    // Deep-link restore opens the preview in a later commit, shrinking the viewport
    act(() => {
      mockUseStorageExplorerStateSnapshot.mockReturnValue({
        projectRef: 'test-ref',
        pendingRows: {},
        rowOverrides: {},
        selectedFilePreview: { id: 'file-1', name: 'app icon-2.svg', columnIndex: 3 },
      })
      applyLayout(container, { columnCount: 4, isPreviewOpen: true })
    })
    rerender(<FileExplorer columns={columns} {...noopProps} />)

    expect(container.scrollLeft).toBe(4 * COLUMN_WIDTH - (CONTAINER_WIDTH - PREVIEW_PANE_WIDTH))
    expect(container.scrollLeft).toBeGreaterThan(scrollBeforePreview)
  })

  it('does not scroll in list view', () => {
    mockUseStoragePreference.mockReturnValue({ view: STORAGE_VIEWS.LIST })
    const columns = makeColumns(4)
    const { rerender } = render(<FileExplorer columns={[]} {...noopProps} />)

    const container = getScrollContainer()
    applyLayout(container, { columnCount: 4, isPreviewOpen: false })
    rerender(<FileExplorer columns={columns} {...noopProps} />)

    expect(container.scrollLeft).toBe(0)
  })
})

describe('FileExplorer archived overlay', () => {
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

  it('keeps the live rows in server order when merging in archived ones', () => {
    mockUseStoragePreference.mockReturnValue({
      view: STORAGE_VIEWS.COLUMNS,
      sortBy: STORAGE_SORT_BY.NAME,
      sortByOrder: STORAGE_SORT_BY_ORDER.ASC,
    })
    mockUseStorageExplorerStateSnapshot.mockReturnValue({
      projectRef: 'test-ref',
      pendingRows: {},
      rowOverrides: {},
      selectedFilePreview: undefined,
    })
    mockUseArchivedFilesContext.mockReturnValue({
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
    })
    const [column] = makeColumns(1)

    render(
      <FileExplorer
        columns={[{ ...column, items: [makeFile('Zebra.txt'), makeFile('apple.txt')] }]}
        {...noopProps}
      />
    )

    expect(screen.getAllByRole('listitem').map((row) => row.textContent)).toEqual([
      'Mango.txt',
      'Zebra.txt',
      'apple.txt',
    ])
  })
})
