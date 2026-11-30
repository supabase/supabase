import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Storage sub-pages — `S + <letter>`.
 *
 * Active only while StorageLayout is mounted (i.e. the user is somewhere under
 * `/project/<ref>/storage/*`). Mirrors the database-nav / auth-nav pattern: the
 * leading `S` is layout-scoped so it doesn't burn a global key.
 */
export const storageNavHotkeys = defineAppHotkeys({
  'nav.storage-files': {
    hotkey: ['S', 'F'],
    meta: {
      name: 'Go to Files',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_STORAGE,
      showInSettings: false,
    },
  },
  'nav.storage-analytics': {
    hotkey: ['S', 'A'],
    meta: {
      name: 'Go to Analytics buckets',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_STORAGE,
      showInSettings: false,
    },
  },
  'nav.storage-vectors': {
    hotkey: ['S', 'V'],
    meta: {
      name: 'Go to Vector buckets',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_STORAGE,
      showInSettings: false,
    },
  },
  'nav.storage-s3': {
    hotkey: ['S', '3'],
    meta: {
      name: 'Go to S3 settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_STORAGE,
      showInSettings: false,
    },
  },
  'nav.storage-signing-keys': {
    hotkey: ['S', 'K'],
    meta: {
      name: 'Go to URL signing keys',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_STORAGE,
      showInSettings: false,
    },
  },
})
