import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const jwtKeysHotkeys = defineAppHotkeys({
  'jwt-keys.create-standby': {
    hotkey: 'Shift+N',
    meta: { name: 'Create standby key', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'jwt-keys.submit-standby': {
    hotkey: 'Mod+Enter',
    meta: { name: 'Create standby key', showInSettings: false },
  },
})
