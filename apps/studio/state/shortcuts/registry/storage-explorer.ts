import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the Storage Explorer (file browser inside a bucket).
 *
 * `Shift+F` (focus search) is provided by the shared `LIST_PAGE_FOCUS_SEARCH`
 * shortcut and reused here via a contextual `label` override.
 */
export const storageExplorerHotkeys = defineAppHotkeys({
  'storage-explorer.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.upload': {
    hotkey: ['I', 'F'],
    meta: { name: 'Upload files', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.new-folder': {
    hotkey: ['I', 'N'],
    meta: { name: 'Create folder', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.view-columns': {
    hotkey: ['V', 'C'],
    meta: { name: 'View as columns', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.view-list': {
    hotkey: ['V', 'L'],
    meta: { name: 'View as list', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.download-selected': {
    hotkey: 'Shift+D',
    meta: { name: 'Download selected items', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.move-selected': {
    hotkey: 'Shift+M',
    meta: { name: 'Move selected items', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.delete-selected': {
    hotkey: 'Mod+Backspace',
    meta: { name: 'Delete selected items', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'storage-explorer.exit-selection': {
    hotkey: 'Escape',
    meta: { name: 'Clear item selection', showInSettings: false },
    options: { conflictBehavior: 'allow' },
  },
  'storage-explorer.close-preview': {
    hotkey: 'Escape',
    meta: { name: 'Close file preview', showInSettings: false },
    options: { conflictBehavior: 'allow' },
  },
  'storage-explorer.close-search': {
    hotkey: 'Escape',
    meta: { name: 'Close search', showInSettings: false },
    options: { conflictBehavior: 'allow' },
  },
})
