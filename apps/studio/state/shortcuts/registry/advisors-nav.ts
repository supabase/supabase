import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const advisorsNavHotkeys = defineAppHotkeys({
  'nav.advisors-health': {
    hotkey: ['V', 'H'],
    meta: {
      name: 'Go to health issues',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
    },
  },
  'nav.advisors-security': {
    hotkey: ['V', 'S'],
    meta: {
      name: 'Go to security issues',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
    },
  },
  'nav.advisors-performance': {
    hotkey: ['V', 'P'],
    meta: {
      name: 'Go to performance issues',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
    },
  },
  'nav.advisors-rules': {
    hotkey: ['V', 'R'],
    meta: {
      name: 'Go to check settings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
    },
  },
})
