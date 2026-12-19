import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const orgPrivateAppsHotkeys = defineAppHotkeys({
  'org.private-apps-create': {
    hotkey: 'Shift+N',
    meta: {
      name: 'Create private app',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_PRIVATE_APPS,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
})
