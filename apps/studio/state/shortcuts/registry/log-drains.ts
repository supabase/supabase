import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const logDrainsHotkeys = defineAppHotkeys({
  'log-drains.add-destination': {
    hotkey: 'Shift+N',
    meta: { name: 'Add destination', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'log-drains.save-destination': {
    hotkey: 'Mod+Enter',
    meta: { name: 'Save destination', showInSettings: false },
  },
})
