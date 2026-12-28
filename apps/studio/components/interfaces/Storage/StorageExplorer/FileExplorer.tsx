import { noop } from 'lodash'
import { useEffect, useRef } from 'react'
import { cn } from 'ui'

import { STORAGE_VIEWS } from '../Storage.constants'
import type { StorageItemWithColumn } from '../Storage.types'
import { FileExplorerColumn } from './FileExplorerColumn'
import type { StorageColumnRef } from './StorageExplorer.utils'
import { useStoragePreference } from './useStoragePreference'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

export interface FileExplorerProps {
  columns: StorageColumnRef[]
  selectedItems: StorageItemWithColumn[]
  itemSearchString: string
  isLoading?: boolean
  onFilesUpload: (event: any, index: number) => void
  onSelectAllItemsInColumn: (index: number) => void
  onSelectColumnEmptySpace: (index: number) => void
}

export const FileExplorer = ({
  columns = [],
  selectedItems = [],
  itemSearchString,
  isLoading = false,
  onFilesUpload = noop,
  onSelectAllItemsInColumn = noop,
  onSelectColumnEmptySpace = noop,
}: FileExplorerProps) => {
  const fileExplorerRef = useRef<HTMLDivElement>(null)
  const snap = useStorageExplorerStateSnapshot()
  const { view } = useStoragePreference(snap.projectRef)
  const isPreviewOpen = !!snap.selectedFilePreview

  // Keep the deepest column in view. Also re-runs when the preview pane opens, since it
  // takes 450px off the container and would otherwise hide the column it belongs to.
  useEffect(() => {
    const container = fileExplorerRef.current
    if (!container || view !== STORAGE_VIEWS.COLUMNS) return
    container.scrollLeft = container.scrollWidth - container.clientWidth
  }, [columns.length, view, isPreviewOpen])

  return (
    <div
      ref={fileExplorerRef}
      className={cn(
        'file-explorer flex grow overflow-x-auto justify-between h-full w-full relative',
        view === STORAGE_VIEWS.LIST && 'flex-col'
      )}
    >
      {isLoading ? (
        <FileExplorerColumn isLoading />
      ) : view === STORAGE_VIEWS.COLUMNS ? (
        <div className="flex">
          {columns.map((_column, index) => (
            <FileExplorerColumn
              key={`column-${index}`}
              index={index}
              selectedItems={selectedItems}
              itemSearchString={itemSearchString}
              onFilesUpload={onFilesUpload}
              onSelectAllItemsInColumn={onSelectAllItemsInColumn}
              onSelectColumnEmptySpace={onSelectColumnEmptySpace}
            />
          ))}
        </div>
      ) : view === STORAGE_VIEWS.LIST ? (
        <>
          {columns.length > 0 && (
            <FileExplorerColumn
              fullWidth
              index={columns.length - 1}
              selectedItems={selectedItems}
              itemSearchString={itemSearchString}
              onFilesUpload={onFilesUpload}
              onSelectAllItemsInColumn={onSelectAllItemsInColumn}
              onSelectColumnEmptySpace={onSelectColumnEmptySpace}
            />
          )}
        </>
      ) : (
        <div>Unknown view: {view}</div>
      )}
    </div>
  )
}
