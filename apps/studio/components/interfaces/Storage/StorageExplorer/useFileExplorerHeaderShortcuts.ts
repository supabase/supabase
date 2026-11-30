import { useHotkey } from '@tanstack/react-hotkeys'
import { RefObject } from 'react'

import { STORAGE_VIEWS } from '../Storage.constants'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

interface UseFileExplorerHeaderShortcutsParams {
  uploadButtonRef: RefObject<HTMLInputElement | null>
  searchInputRef: RefObject<HTMLInputElement | null>
  canUpdateStorage: boolean
  hasBreadcrumbs: boolean
  isSearching: boolean
  setIsSearching: (value: boolean) => void
  addNewFolderPlaceholder: (columnIndex: number) => void
  setView: (view: STORAGE_VIEWS) => void
}

export function useFileExplorerHeaderShortcuts({
  uploadButtonRef,
  searchInputRef,
  canUpdateStorage,
  hasBreadcrumbs,
  isSearching,
  setIsSearching,
  addNewFolderPlaceholder,
  setView,
}: UseFileExplorerHeaderShortcutsParams) {
  useHotkey(
    appHotkeys['list-page.focus-search'],
    () => {
      if (!isSearching) setIsSearching(true)
      requestAnimationFrame(() => {
        searchInputRef.current?.focus()
        searchInputRef.current?.select()
      })
    },
    { meta: { name: 'Search files' } }
  )

  useHotkey(appHotkeys['storage-explorer.upload'], () => uploadButtonRef.current?.click(), {
    enabled: canUpdateStorage && hasBreadcrumbs,
  })

  useHotkey(appHotkeys['storage-explorer.new-folder'], () => addNewFolderPlaceholder(-1), {
    enabled: canUpdateStorage && hasBreadcrumbs,
  })

  useHotkey(appHotkeys['storage-explorer.view-columns'], () => setView(STORAGE_VIEWS.COLUMNS))
  useHotkey(appHotkeys['storage-explorer.view-list'], () => setView(STORAGE_VIEWS.LIST))
}
