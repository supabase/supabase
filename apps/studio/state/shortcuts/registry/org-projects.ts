import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const orgProjectsHotkeys = defineAppHotkeys({
  'org.projects-new': {
    hotkey: 'Shift+N',
    meta: { name: 'New project', group: SHORTCUT_REFERENCE_GROUPS.ORG_PROJECTS, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'org.projects-search': {
    hotkey: 'Shift+F',
    meta: {
      name: 'Search projects',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_PROJECTS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
})
