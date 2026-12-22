import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

export const orgTeamHotkeys = defineAppHotkeys({
  'org.team-invite': {
    hotkey: 'Shift+N',
    meta: { name: 'Invite members', group: SHORTCUT_REFERENCE_GROUPS.ORG_TEAM, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'org.team-invite-submit': {
    hotkey: 'Mod+Enter',
    meta: {
      name: 'Send invitation(s)',
      group: SHORTCUT_REFERENCE_GROUPS.ORG_TEAM,
      showInSettings: false,
    },
  },
})
