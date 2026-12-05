import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const explorerHotkeys = defineAppHotkeys({
  'explorer.notebook-save': {
    hotkey: 'Mod+S',
    meta: { name: 'Save notebook', showInSettings: false },
  },
})
