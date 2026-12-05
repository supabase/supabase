interface UseEdgeFunctionOverviewShortcutsParams {
  onSetInterval: (key: string) => void
  onRefresh: () => void
  onOpenLogs: () => void
}

/**
 * Shortcuts scoped to the per-function Overview tab (the new flag-gated UI).
 *
 *   - I+M / I+H / I+T / I+D: select chart interval
 *   - Shift+R: refresh the combined stats query
 *   - O+L: jump to the Logs (or Invocations) sub-page
 *
 * Should be mounted once inside `EdgeFunctionOverview`.
 */
export function useEdgeFunctionOverviewShortcuts({
  onSetInterval,
  onRefresh,
  onOpenLogs,
}: UseEdgeFunctionOverviewShortcutsParams) {
  useHotkey(appHotkeys['functions-overview.interval-15min'], () => onSetInterval('15min'))
  useHotkey(appHotkeys['functions-overview.interval-1hr'], () => onSetInterval('1hr'))
  useHotkey(appHotkeys['functions-overview.interval-3hr'], () => onSetInterval('3hr'))
  useHotkey(appHotkeys['functions-overview.interval-1day'], () => onSetInterval('1day'))
  useHotkey(appHotkeys['functions-overview.refresh'], onRefresh)
  useHotkey(appHotkeys['functions-overview.open-logs'], onOpenLogs)
}
import { useHotkey } from '@tanstack/react-hotkeys'

import { appHotkeys } from '@/state/shortcuts/appHotkeys'
