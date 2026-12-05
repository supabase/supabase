import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const apiKeysHotkeys = defineAppHotkeys({
  'api-keys.new-publishable': {
    hotkey: 'Shift+P',
    meta: { name: 'New publishable key', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'api-keys.new-secret': {
    hotkey: 'Shift+S',
    meta: { name: 'New secret key', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'api-keys.create-publishable': {
    hotkey: 'Mod+Enter',
    meta: { name: 'Create publishable key', showInSettings: false },
  },
  'api-keys.create-secret': {
    hotkey: 'Mod+Enter',
    meta: { name: 'Create secret key', showInSettings: false },
  },
})
