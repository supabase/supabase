import { useHotkey } from '@tanstack/react-hotkeys'

import { useStorageExplorerNavigation } from './StorageExplorerNavigation'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'
import { useStorageExplorerStateSnapshot } from '@/state/storage-explorer'

interface UseStorageExplorerShortcutsParams {
  onClearSearch: () => void
}

/**
 * Shortcuts mounted in the stable StorageExplorer parent — they remain active
 * regardless of whether the default header or the selection header is rendered.
 *
 * Handles refresh, multi-select actions (download, move, delete), and the
 * Escape ladder (selection → preview → search).
 */
export function useStorageExplorerShortcuts({ onClearSearch }: UseStorageExplorerShortcutsParams) {
  const {
    selectedItems,
    selectedFilePreview,
    isSearching,
    clearSelectedItems,
    setSelectedItemsToDelete,
    setSelectedItemsToMove,
    downloadFile,
    downloadSelectedFiles,
    refreshAll,
  } = useStorageExplorerStateSnapshot()

  const { clearPreviewedFile } = useStorageExplorerNavigation()

  const { can: canUpdateFiles } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.STORAGE_WRITE)

  useHotkey(appHotkeys['storage-explorer.refresh'], () => {
    refreshAll()
  })

  useHotkey(
    appHotkeys['storage-explorer.download-selected'],
    () => {
      if (selectedItems.length === 1) {
        downloadFile(selectedItems[0])
      } else {
        downloadSelectedFiles(selectedItems)
      }
    },
    { enabled: selectedItems.length > 0 }
  )

  useHotkey(
    appHotkeys['storage-explorer.move-selected'],
    () => setSelectedItemsToMove(selectedItems),
    { enabled: selectedItems.length > 0 && canUpdateFiles }
  )

  useHotkey(
    appHotkeys['storage-explorer.delete-selected'],
    () => setSelectedItemsToDelete(selectedItems),
    { enabled: selectedItems.length > 0 && canUpdateFiles }
  )

  useHotkey(appHotkeys['storage-explorer.exit-selection'], () => clearSelectedItems(), {
    enabled: selectedItems.length > 0,
  })

  useHotkey(appHotkeys['storage-explorer.close-preview'], clearPreviewedFile, {
    enabled: selectedItems.length === 0 && !!selectedFilePreview,
  })

  useHotkey(appHotkeys['storage-explorer.close-search'], onClearSearch, {
    enabled: selectedItems.length === 0 && !selectedFilePreview && isSearching,
  })
}
