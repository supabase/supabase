import { useHotkey } from '@tanstack/react-hotkeys'
import { useNavigate } from '@tanstack/react-router'

import { navigateToUrl } from '@/lib/navigation'
import { appHotkeys } from '@/state/shortcuts/appHotkeys'

interface UseFunctionsDetailShortcutsParams {
  projectRef: string | undefined
  functionSlug: string | undefined
  canReadFunctions: boolean
  isPlatform: boolean
  hasInvocationsTab: boolean
  onOpenTest: () => void
  onOpenDownload: () => void
  onCopyUrl: () => void
}

/**
 * Registers shortcuts that apply across every tab of a single edge function:
 *   - 1..5: jump between Overview / Invocations / Logs / Code / Settings
 *   - Shift+T: open the test sheet
 *   - Shift+D: open the download popover
 *   - Shift+C: copy the function URL
 *
 * Should be mounted once at the EdgeFunctionDetailsLayout level.
 */
export function useFunctionsDetailShortcuts({
  projectRef,
  functionSlug,
  canReadFunctions,
  isPlatform,
  hasInvocationsTab,
  onOpenTest,
  onOpenDownload,
  onCopyUrl,
}: UseFunctionsDetailShortcutsParams) {
  const navigate = useNavigate()

  const ready = Boolean(projectRef && functionSlug)
  const shortcutsEnabled = ready && canReadFunctions
  const base = `/project/${projectRef}/functions/${functionSlug}`
  const goTo = (path: string) => () => void navigateToUrl(navigate, `${base}${path}`)

  useHotkey(appHotkeys['nav.function-detail-overview'], goTo(''), {
    enabled: shortcutsEnabled && isPlatform,
  })

  useHotkey(appHotkeys['nav.function-detail-invocations'], goTo('/invocations'), {
    enabled: shortcutsEnabled && isPlatform && hasInvocationsTab,
  })

  useHotkey(appHotkeys['nav.function-detail-logs'], goTo('/logs'), {
    enabled: shortcutsEnabled && isPlatform,
  })

  useHotkey(appHotkeys['nav.function-detail-code'], goTo('/code'), {
    enabled: shortcutsEnabled,
  })

  useHotkey(appHotkeys['nav.function-detail-settings'], goTo('/details'), {
    enabled: shortcutsEnabled,
  })

  useHotkey(appHotkeys['functions-detail.open-test'], onOpenTest, {
    enabled: shortcutsEnabled,
  })

  useHotkey(appHotkeys['functions-detail.open-download'], onOpenDownload, {
    enabled: shortcutsEnabled,
  })

  useHotkey(appHotkeys['functions-detail.copy-url'], onCopyUrl, {
    enabled: shortcutsEnabled,
  })
}
