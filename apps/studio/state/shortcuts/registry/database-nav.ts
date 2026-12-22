import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Database sub-pages — `D + <letter>`.
 *
 * Active only while DatabaseLayout is mounted (i.e. the user is somewhere
 * under `/project/<ref>/database/*`). The chord intentionally lives on the
 * page rather than globally so the leading `D` doesn't burn a global key for
 * a destination most users only care about while already in the section.
 *
 */
export const databaseNavHotkeys = defineAppHotkeys({
  'nav.database-tables': {
    hotkey: ['D', 'T'],
    meta: {
      name: 'Go to Tables',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-functions': {
    hotkey: ['D', 'F'],
    meta: {
      name: 'Go to Functions',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-triggers': {
    hotkey: ['D', 'R'],
    meta: {
      name: 'Go to Triggers',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-indexes': {
    hotkey: ['D', 'I'],
    meta: {
      name: 'Go to Indexes',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-extensions': {
    hotkey: ['D', 'X'],
    meta: {
      name: 'Go to Extensions',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-schema-visualizer': {
    hotkey: ['D', 'V'],
    meta: {
      name: 'Go to Schema Visualizer',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-roles': {
    hotkey: ['D', 'O'],
    meta: {
      name: 'Go to Roles',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-backups': {
    hotkey: ['D', 'B'],
    meta: {
      name: 'Go to Backups',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-migrations': {
    hotkey: ['D', 'M'],
    meta: {
      name: 'Go to Migrations',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-types': {
    hotkey: ['D', 'E'],
    meta: {
      name: 'Go to Enumerated Types',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-publications': {
    hotkey: ['D', 'U'],
    meta: {
      name: 'Go to Publications',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-column-privileges': {
    hotkey: ['D', 'C'],
    meta: {
      name: 'Go to Column Privileges',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-settings': {
    hotkey: ['D', ','],
    meta: {
      name: 'Go to Database Settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-replication': {
    hotkey: ['D', 'L'],
    meta: {
      name: 'Go to Pipelines',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
  'nav.database-policies': {
    hotkey: ['D', 'A'],
    meta: {
      name: 'Go to Policies',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_DATABASE,
      showInSettings: false,
    },
  },
})
