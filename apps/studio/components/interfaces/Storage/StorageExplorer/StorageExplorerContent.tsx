import { compact, get, isEmpty, uniqBy } from 'lodash'
import { useCallback, useMemo } from 'react'
import { Admonition } from 'ui-patterns/Admonition'

import { STORAGE_ROW_TYPES } from '../Storage.constants'
import { ArchivedFilePreviewPane } from './ArchivedFilePreviewPane'
import { useArchivedFilesContext } from './ArchivedFilesContext'
import { ConfirmDeleteModal } from './ConfirmDeleteModal'
import { ConfirmPurgeModal } from './ConfirmPurgeModal'
import { CustomExpiryModal } from './CustomExpiryModal'
import { FileExplorer } from './FileExplorer'
import { FileExplorerHeader } from './FileExplorerHeader'
import { FileExplorerHeaderSelection } from './FileExplorerHeaderSelection'
import { MoveItemsModal } from './MoveItemsModal'
import { PreviewPane } from './PreviewPane'
import { getStorageColumns } from './StorageExplorer.utils'
import { useStorageExplorerNavigation } from './StorageExplorerNavigation'
import { UploadConflictModal } from './UploadConflictModal'
import { useStorageExplorerActions } from './useStorageExplorerActions'
import { useStorageExplorerShortcuts } from './useStorageExplorerShortcuts'
import { useUploadConflictPrompt } from './useUploadConflictPrompt'
import { useIsStorageVersioningEnabled } from '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext'
import { useSelectedBucket } from '@/components/interfaces/Storage/FilesBuckets/useSelectedBucket'
import { useStorageExplorerListings } from '@/components/interfaces/Storage/StorageExplorer/useStorageExplorerListings'
import { useStorageExplorerUploads } from '@/components/interfaces/Storage/StorageExplorer/useStorageExplorerUploads'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

interface StorageExplorerContentProps {
  itemSearchString: string
  setItemSearchString: (value: string) => void
  isLoading: boolean
}

export const StorageExplorerContent = ({
  itemSearchString,
  setItemSearchString,
  isLoading,
}: StorageExplorerContentProps) => {
  const {
    projectRef,
    openedFolders,
    selectedItems,
    selectedItemsToMove,
    getColumnPathAt,
    setSelectedItems,
    setSelectedItemsToMove,
    setIsSearching,
  } = useStorageExplorerStateSnapshot()
  const { data: selectedBucket } = useSelectedBucket()
  const { getColumnItems } = useStorageExplorerListings()
  const { uploadFiles } = useStorageExplorerUploads()
  const { moveFiles } = useStorageExplorerActions()
  const columns = useMemo(
    () => getStorageColumns({ bucketName: selectedBucket?.name ?? '', openedFolders }),
    [selectedBucket?.name, openedFolders]
  )
  const { truncateToColumn } = useStorageExplorerNavigation()
  const { isOverlayEnabled, isListingTruncated, selectedArchivedObject } = useArchivedFilesContext()
  const isStorageVersioningEnabled = useIsStorageVersioningEnabled()
  const { conflicts, promptForConflicts, resolveConflicts } = useUploadConflictPrompt()

  const handleClearSearch = useCallback(() => {
    setIsSearching(false)
    setItemSearchString('')
  }, [setIsSearching, setItemSearchString])

  useStorageExplorerShortcuts({ onClearSearch: handleClearSearch })

  /** Checkbox selection methods */
  /** [Joshen] We'll only support checkbox selection for files ONLY */

  const onSelectAllItemsInColumn = (columnIndex: number) => {
    const columnPath = getColumnPathAt(columnIndex)
    const columnFiles = ((columnPath === undefined ? undefined : getColumnItems(columnPath)) ?? [])
      // An archived row has no live object, so the bulk actions have nothing to act on.
      .filter((item) => item.type === STORAGE_ROW_TYPES.FILE && item.id && !item.archived)
      .map((item) => {
        return { ...item, columnIndex }
      })
    const columnFilesId = compact(columnFiles.map((item) => item.id))
    const selectedItemsFromColumn = selectedItems.filter(
      (item) => item.id && columnFilesId.includes(item.id)
    )

    if (selectedItemsFromColumn.length === columnFiles.length) {
      // Deselect all items from column
      const updatedSelectedItems = selectedItems.filter(
        (item) => item.id && !columnFilesId.includes(item.id)
      )
      setSelectedItems(updatedSelectedItems)
    } else {
      // Select all items from column
      const updatedSelectedItems = uniqBy(selectedItems.concat(columnFiles), 'id')
      setSelectedItems(updatedSelectedItems)
    }
  }

  /** File manipulation methods */

  const onFilesUpload = async (event: any, columnIndex: number = -1) => {
    event.persist()
    const items = event.target.files || event.dataTransfer.items
    const isDrop = !isEmpty(get(event, ['dataTransfer', 'items'], []))
    await uploadFiles({
      files: items,
      columnIndex,
      isDrop,
      // Whether a clash is worth asking about depends on the bucket's versioning state,
      // which `uploadFiles` reads for itself. The preview gate is the part only a hook knows.
      onConflict: isStorageVersioningEnabled ? promptForConflicts : undefined,
    })
    event.target.value = ''
  }

  const onMoveSelectedFiles = async (newPath: string) => {
    await moveFiles(newPath)
  }

  return (
    <>
      {selectedItems.length === 0 ? (
        <FileExplorerHeader
          itemSearchString={itemSearchString}
          setItemSearchString={setItemSearchString}
          onFilesUpload={onFilesUpload}
        />
      ) : (
        <FileExplorerHeaderSelection />
      )}
      {isOverlayEnabled && isListingTruncated && (
        <Admonition
          type="warning"
          className="mb-0 rounded-none border-x-0 border-t-0"
          title="Showing only some of this bucket's archived files"
          description="The bucket holds more rows than one listing can carry. Archived files past that point aren't shown here and can't be restored or deleted from this view."
        />
      )}
      <div className="flex flex-1 min-h-0">
        <FileExplorer
          columns={columns}
          selectedItems={selectedItems}
          itemSearchString={itemSearchString}
          isLoading={isLoading}
          onFilesUpload={onFilesUpload}
          onSelectAllItemsInColumn={onSelectAllItemsInColumn}
          onSelectColumnEmptySpace={truncateToColumn}
        />
        {selectedArchivedObject !== undefined ? <ArchivedFilePreviewPane /> : <PreviewPane />}
      </div>

      <UploadConflictModal
        conflicts={conflicts}
        onCancel={() => resolveConflicts('cancel')}
        onConfirm={(choice) => resolveConflicts(choice)}
      />

      <ConfirmDeleteModal />

      <ConfirmPurgeModal />

      {selectedBucket && (
        <MoveItemsModal
          visible={selectedItemsToMove.length > 0}
          projectRef={projectRef}
          bucketId={selectedBucket.id}
          bucketName={selectedBucket.name}
          selectedItemsToMove={selectedItemsToMove}
          openedFolders={openedFolders}
          onSelectCancel={() => setSelectedItemsToMove([])}
          onSelectMove={onMoveSelectedFiles}
        />
      )}

      <CustomExpiryModal />
    </>
  )
}
