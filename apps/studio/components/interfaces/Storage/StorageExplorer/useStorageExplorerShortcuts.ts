import { useStorageExplorerNavigation } from './StorageExplorerNavigation'
import { useStorageExplorerDownloads } from '@/components/interfaces/Storage/StorageExplorer/useStorageExplorerDownloads'
import { useStorageExplorerListings } from '@/components/interfaces/Storage/StorageExplorer/useStorageExplorerListings'
import { FGA_PERMISSIONS, useAsyncCheckPermissionsV2 } from '@/hooks/misc/useCheckPermissionsV2'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'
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
  } = useStorageExplorerStateSnapshot()
  const { refetchAllOpenedFolders } = useStorageExplorerListings()
  const { downloadFile, downloadSelectedFiles } = useStorageExplorerDownloads()

  const { clearPreviewedFile } = useStorageExplorerNavigation()

  const { can: canUpdateFiles } = useAsyncCheckPermissionsV2(FGA_PERMISSIONS.PROJECT.STORAGE_WRITE)

  useShortcut(SHORTCUT_IDS.STORAGE_EXPLORER_REFRESH, () => {
    refetchAllOpenedFolders()
  })

  useShortcut(
    SHORTCUT_IDS.STORAGE_EXPLORER_DOWNLOAD_SELECTED,
    () => {
      if (selectedItems.length === 1) {
        downloadFile(selectedItems[0])
      } else {
        downloadSelectedFiles(selectedItems)
      }
    },
    { enabled: selectedItems.length > 0 }
  )

  useShortcut(
    SHORTCUT_IDS.STORAGE_EXPLORER_MOVE_SELECTED,
    () => setSelectedItemsToMove(selectedItems),
    { enabled: selectedItems.length > 0 && canUpdateFiles }
  )

  useShortcut(
    SHORTCUT_IDS.STORAGE_EXPLORER_DELETE_SELECTED,
    () => setSelectedItemsToDelete(selectedItems),
    { enabled: selectedItems.length > 0 && canUpdateFiles }
  )

  useShortcut(SHORTCUT_IDS.STORAGE_EXPLORER_EXIT_SELECTION, () => clearSelectedItems(), {
    enabled: selectedItems.length > 0,
  })

  useShortcut(SHORTCUT_IDS.STORAGE_EXPLORER_CLOSE_PREVIEW, clearPreviewedFile, {
    enabled: selectedItems.length === 0 && !!selectedFilePreview,
  })

  useShortcut(SHORTCUT_IDS.STORAGE_EXPLORER_CLOSE_SEARCH, onClearSearch, {
    enabled: selectedItems.length === 0 && !selectedFilePreview && isSearching,
  })
}
