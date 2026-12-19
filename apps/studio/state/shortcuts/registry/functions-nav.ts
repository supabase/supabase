import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Edge Functions sub-pages — `F + <letter>`.
 *
 * Active only while EdgeFunctionsLayout is mounted (i.e. the user is somewhere
 * under `/project/<ref>/functions/*`). Mirrors the database-nav / auth-nav /
 * storage-nav pattern: the leading `F` is layout-scoped so it doesn't burn a
 * global key.
 */
export const functionsNavHotkeys = defineAppHotkeys({
  'nav.functions-overview': {
    hotkey: ['F', 'O'],
    meta: {
      name: 'Go to Functions',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTIONS,
      showInSettings: false,
    },
  },
  'nav.functions-secrets': {
    hotkey: ['F', 'K'],
    meta: {
      name: 'Go to Secrets',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_FUNCTIONS,
      showInSettings: false,
    },
  },
})
