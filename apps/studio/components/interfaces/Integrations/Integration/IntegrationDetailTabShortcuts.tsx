import { useHotkeys } from '@tanstack/react-hotkeys'
import { useNavigate } from '@tanstack/react-router'

import type { IntegrationTab } from '@/components/interfaces/Integrations/Landing/useIntegrationDetail'
import { navigateToUrl } from '@/lib/navigation'
import { SHORTCUT_REFERENCE_GROUPS } from '@/state/shortcuts/referenceGroups'

const TAB_DIGIT_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

/**
 * Binds digit keys 1-9 to whichever tabs the active integration declares in
 * its `navigation` array. Render this once per integration detail page,
 * driven off the `tabs` shape from `useIntegrationDetail`.
 *
 * Each tab's name goes in `meta`, so the reference sheet and Cmd+K show
 * "Go to Jobs", "Go to Wrappers", and so on without declaring every tab.
 */
export interface IntegrationDetailTabShortcutsProps {
  tabs: IntegrationTab[]
  enabled?: boolean
}

export const IntegrationDetailTabShortcuts = ({
  tabs,
  enabled = true,
}: IntegrationDetailTabShortcutsProps) => {
  const navigate = useNavigate()

  useHotkeys(
    tabs.slice(0, TAB_DIGIT_KEYS.length).map((tab, index) => ({
      hotkey: TAB_DIGIT_KEYS[index],
      callback: () => void navigateToUrl(navigate, tab.href),
      options: {
        enabled: enabled && !tab.active,
        meta: {
          name: `Go to ${tab.label}`,
          group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_INTEGRATIONS_DETAIL,
          commandMenu: true,
        },
      },
    }))
  )

  return null
}
