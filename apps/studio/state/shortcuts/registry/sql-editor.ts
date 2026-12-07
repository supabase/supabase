import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const sqlEditorHotkeys = defineAppHotkeys({
  'sql-editor.blur-editor': {
    hotkey: 'Escape',
    meta: { name: 'Blur SQL editor', showInSettings: false },
  },
  'sql-editor.focus-editor': {
    hotkey: 'Shift+E',
    meta: { name: 'Focus SQL editor', showInSettings: false, commandMenu: true },
  },
  'sql-editor.format': {
    hotkey: 'Alt+Shift+F',
    meta: { name: 'Prettify SQL', showInSettings: false, commandMenu: true },
  },
  'sql-editor.new-snippet': {
    hotkey: 'Shift+N',
    meta: { name: 'New SQL snippet', showInSettings: false, commandMenu: true },
  },
})
