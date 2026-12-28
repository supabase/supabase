import { noop } from 'lodash'
import { useEffect, useMemo, useRef } from 'react'
import { cn } from 'ui'

import { STORAGE_ROW_STATUS, STORAGE_VIEWS } from '../Storage.constants'
import type { StorageColumn, StorageItem, StorageItemWithColumn } from '../Storage.types'
import { useArchivedFilesContext } from './ArchivedFilesContext'
import { getArchivedOverlayItems } from './archivedOverlay.utils'
import { mergeColumnRows } from './columnOverlay.utils'
import { FileExplorerColumn } from './FileExplorerColumn'
import { compareStorageItems } from './StorageExplorer.utils'
import { useStoragePreference } from './useStoragePreference'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

/** Archived rows have no creation date, so they rank by the archive date instead. */
const withArchiveDate = (item: StorageItem): StorageItem =>
  item.archived ? { ...item, created_at: item.created_at ?? item.updated_at } : item

export interface FileExplorerProps {
  columns: StorageColumn[]
  selectedItems: StorageItemWithColumn[]
  itemSearchString: string
  isLoading?: boolean
  onFilesUpload: (event: any, index: number) => void
  onSelectAllItemsInColumn: (index: number) => void
  onSelectColumnEmptySpace: (index: number) => void
  onColumnLoadMore: (index: number, column: StorageColumn) => void
}

export const FileExplorer = ({
  columns = [],
  selectedItems = [],
  itemSearchString,
  isLoading = false,
  onFilesUpload = noop,
  onSelectAllItemsInColumn = noop,
  onSelectColumnEmptySpace = noop,
  onColumnLoadMore = noop,
}: FileExplorerProps) => {
  const fileExplorerRef = useRef<HTMLDivElement>(null)
  const snap = useStorageExplorerStateSnapshot()
  const { view, sortBy, sortByOrder } = useStoragePreference(snap.projectRef)
  const isPreviewOpen = !!snap.selectedFilePreview
  const { isOverlayEnabled, archivedObjects } = useArchivedFilesContext()

  const { pendingRows, rowOverrides } = snap

  // Browser-only rows go in first, so the archived overlay below treats them like live rows.
  const mergedColumns = useMemo(
    () =>
      columns.map((column) => {
        const items = mergeColumnRows(column.items, {
          pendingRows: pendingRows[column.path],
          rowOverrides: rowOverrides[column.path],
        })
        return items === column.items ? column : { ...column, items }
      }),
    [columns, pendingRows, rowOverrides]
  )

  const overlaidColumns = useMemo(() => {
    if (!isOverlayEnabled || archivedObjects.length === 0) return mergedColumns
    const compare = compareStorageItems({ column: sortBy, order: sortByOrder })

    return mergedColumns.map((column) => {
      const folderSegments = column.path.split('/').filter((segment) => segment !== '')
      const archivedItems = getArchivedOverlayItems({
        folderSegments,
        archivedObjects,
        existingItemNames: new Set(column.items.map((item) => item.name)),
      })
      if (archivedItems.length === 0) return column

      // The server-side sort never saw the archived rows.
      const items = [...column.items, ...archivedItems].sort((a, b) =>
        compare(withArchiveDate(a), withArchiveDate(b))
      )
      return { ...column, items }
    })
  }, [mergedColumns, archivedObjects, isOverlayEnabled, sortBy, sortByOrder])

  // Keep the deepest column in view. Also re-runs when the preview pane opens, since it
  // takes 450px off the container and would otherwise hide the column it belongs to.
  useEffect(() => {
    const container = fileExplorerRef.current
    if (!container || view !== STORAGE_VIEWS.COLUMNS) return
    container.scrollLeft = container.scrollWidth - container.clientWidth
  }, [overlaidColumns.length, view, isPreviewOpen])

  return (
    <div
      ref={fileExplorerRef}
      className={cn(
        'file-explorer flex grow overflow-x-auto justify-between h-full w-full relative',
        view === STORAGE_VIEWS.LIST && 'flex-col'
      )}
    >
      {isLoading ? (
        <FileExplorerColumn
          column={{
            id: '',
            name: '',
            path: '',
            items: [],
            status: STORAGE_ROW_STATUS.LOADING,
            cursor: null,
          }}
        />
      ) : view === STORAGE_VIEWS.COLUMNS ? (
        <div className="flex">
          {overlaidColumns.map((column, index) => (
            <FileExplorerColumn
              key={`column-${index}`}
              index={index}
              column={column}
              selectedItems={selectedItems}
              itemSearchString={itemSearchString}
              onFilesUpload={onFilesUpload}
              onSelectAllItemsInColumn={onSelectAllItemsInColumn}
              onSelectColumnEmptySpace={onSelectColumnEmptySpace}
              onColumnLoadMore={onColumnLoadMore}
            />
          ))}
        </div>
      ) : view === STORAGE_VIEWS.LIST ? (
        <>
          {overlaidColumns.length > 0 && (
            <FileExplorerColumn
              fullWidth
              index={overlaidColumns.length - 1}
              column={overlaidColumns[overlaidColumns.length - 1]}
              selectedItems={selectedItems}
              itemSearchString={itemSearchString}
              onFilesUpload={onFilesUpload}
              onSelectAllItemsInColumn={onSelectAllItemsInColumn}
              onSelectColumnEmptySpace={onSelectColumnEmptySpace}
              onColumnLoadMore={onColumnLoadMore}
            />
          )}
        </>
      ) : (
        <div>Unknown view: {view}</div>
      )}
    </div>
  )
}
