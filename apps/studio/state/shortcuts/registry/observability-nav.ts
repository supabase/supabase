import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Observability sub-pages — `U + <letter>`.
 *
 * Active only while ObservabilityLayout is mounted (i.e. the user is somewhere
 * under `/project/<ref>/observability/*`). Mirrors the database-nav pattern:
 * the leading `U` is layout-scoped so it doesn't burn a global key. `U` matches
 * the global `G U` that takes the user into Observability in the first place.
 */
export const observabilityNavHotkeys = defineAppHotkeys({
  'nav.observability-overview': {
    hotkey: ['U', 'O'],
    meta: {
      name: 'Go to Overview',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-query-performance': {
    hotkey: ['U', 'Q'],
    meta: {
      name: 'Go to Query Performance',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-api-gateway': {
    hotkey: ['U', 'G'],
    meta: {
      name: 'Go to API Gateway',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-connections': {
    hotkey: ['U', 'C'],
    meta: {
      name: 'Go to Database Connections',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-database': {
    hotkey: ['U', 'D'],
    meta: {
      name: 'Go to Database',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-data-api': {
    hotkey: ['U', 'P'],
    meta: {
      name: 'Go to Data API',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-auth': {
    hotkey: ['U', 'A'],
    meta: {
      name: 'Go to Auth',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-functions': {
    hotkey: ['U', 'F'],
    meta: {
      name: 'Go to Edge Functions',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-storage': {
    hotkey: ['U', 'S'],
    meta: {
      name: 'Go to Storage',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
  'nav.observability-realtime': {
    hotkey: ['U', 'L'],
    meta: {
      name: 'Go to Realtime',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_OBSERVABILITY,
      showInSettings: false,
    },
  },
})
