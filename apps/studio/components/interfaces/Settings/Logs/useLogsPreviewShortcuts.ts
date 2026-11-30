import { useHotkey } from '@tanstack/react-hotkeys'
import type { RefObject } from 'react'

import { appHotkeys } from '@/state/shortcuts/appHotkeys'

interface UseLogsPreviewShortcutsParams {
  searchInputRef: RefObject<HTMLInputElement | null>
  hasSearch: boolean
  onResetSearch: () => void
  onRefresh: () => void
  onToggleChart: () => void
  onLoadOlder: () => void
  canLoadOlder: boolean
}

/**
 * Toolbar-level shortcuts for the LogsPreviewer (search focus, reset filters,
 * refresh, toggle histogram, load older). Grid-level shortcuts (selection,
 * arrow navigation, escape) live alongside the grid in LogTable.
 *
 * Mounted once inside LogsPreviewer so the shortcuts auto-activate on every
 * consumer of the component (function logs, function invocations, logs
 * explorer).
 */
export function useLogsPreviewShortcuts({
  searchInputRef,
  hasSearch,
  onResetSearch,
  onRefresh,
  onToggleChart,
  onLoadOlder,
  canLoadOlder,
}: UseLogsPreviewShortcutsParams) {
  useHotkey(
    appHotkeys['list-page.focus-search'],
    () => {
      searchInputRef.current?.focus()
      searchInputRef.current?.select()
    },
    { meta: { name: 'Search logs' } }
  )

  useHotkey(appHotkeys['list-page.reset-filters'], onResetSearch, {
    enabled: hasSearch,
  })

  useHotkey(appHotkeys['logs-preview.refresh'], onRefresh)

  useHotkey(appHotkeys['logs-preview.toggle-chart'], onToggleChart)

  useHotkey(appHotkeys['logs-preview.load-older'], onLoadOlder, { enabled: canLoadOlder })
}
