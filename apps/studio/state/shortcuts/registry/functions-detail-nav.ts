import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Digit shortcuts (1-5) for jumping between the tabs on a function detail
 * page — Overview, Invocations, Logs, Code, Settings.
 *
 * Active only while EdgeFunctionDetailsLayout is mounted (i.e. the user is
 * on a `/project/<ref>/functions/<slug>/*` route). Digits are scoped to this
 * layout so they don't burn global keys.
 */
export const functionsDetailNavHotkeys = defineAppHotkeys({
  'nav.function-detail-overview': {
    hotkey: '1',
    meta: {
      name: 'Go to Overview',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTION_DETAIL,
      showInSettings: false,
    },
  },
  'nav.function-detail-invocations': {
    hotkey: '2',
    meta: {
      name: 'Go to Invocations',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTION_DETAIL,
      showInSettings: false,
    },
  },
  'nav.function-detail-logs': {
    hotkey: '3',
    meta: {
      name: 'Go to Logs',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTION_DETAIL,
      showInSettings: false,
    },
  },
  'nav.function-detail-code': {
    hotkey: '4',
    meta: {
      name: 'Go to Code',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTION_DETAIL,
      showInSettings: false,
    },
  },
  'nav.function-detail-settings': {
    hotkey: '5',
    meta: {
      name: 'Go to Settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTION_DETAIL,
      showInSettings: false,
    },
  },
})
