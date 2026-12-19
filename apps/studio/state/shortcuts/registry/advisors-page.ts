import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const advisorsPageHotkeys = defineAppHotkeys({
  'advisors-page.tab-errors': {
    hotkey: '1',
    meta: {
      name: 'Switch to Errors',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'advisors-page.tab-warnings': {
    hotkey: '2',
    meta: {
      name: 'Switch to Warnings',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'advisors-page.tab-info': {
    hotkey: '3',
    meta: {
      name: 'Switch to Info',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ADVISORS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'advisors-page.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Rerun checks', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'advisors-page.close-detail': {
    hotkey: 'Escape',
    meta: { name: 'Close lint details panel', showInSettings: false },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
})
