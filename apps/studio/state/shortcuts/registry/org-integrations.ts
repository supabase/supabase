import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const orgIntegrationsHotkeys = defineAppHotkeys({
  'org.integrations-add-connection': {
    hotkey: 'Shift+N',
    meta: {
      name: 'Add project connection',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_INTEGRATIONS,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
})
