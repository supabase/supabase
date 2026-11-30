import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Realtime sub-pages — `R + <letter>`.
 *
 * Active only while RealtimeLayout is mounted (i.e. the user is somewhere
 * under `/project/<ref>/realtime/*`). Mirrors the database-nav / auth-nav /
 * functions-nav pattern: the leading `R` is layout-scoped so it doesn't burn a
 * global key.
 */
export const realtimeNavHotkeys = defineAppHotkeys({
  'nav.realtime-inspector': {
    hotkey: ['R', 'I'],
    meta: {
      name: 'Go to Inspector',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_REALTIME,
      showInSettings: false,
    },
  },
  'nav.realtime-policies': {
    hotkey: ['R', 'P'],
    meta: {
      name: 'Go to Policies',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_REALTIME,
      showInSettings: false,
    },
  },
  'nav.realtime-settings': {
    hotkey: ['R', 'S'],
    meta: {
      name: 'Go to Settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_REALTIME,
      showInSettings: false,
    },
  },
})
