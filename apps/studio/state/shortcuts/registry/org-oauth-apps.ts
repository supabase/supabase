import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const orgOAuthAppsHotkeys = defineAppHotkeys({
  'org.oauth-apps-publish': {
    hotkey: 'Shift+N',
    meta: {
      name: 'Publish OAuth app',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_OAUTH_APPS,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'org.oauth-apps-submit': {
    hotkey: 'Mod+Enter',
    meta: {
      name: 'Confirm OAuth app',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_OAUTH_APPS,
      showInSettings: false,
    },
  },
})
