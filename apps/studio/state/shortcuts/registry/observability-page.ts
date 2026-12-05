import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to Observability report pages. Reuses the existing
 * conventions from logs-preview (Shift+R refresh, Shift+P toggle date picker)
 * and list-page (Shift+F focus filter/search, F C reset filters,
 * Shift+N create new). Pages register these with `useHotkey` and pass
 * `meta: { name }` where the page's action is more specific than the name here.
 */
export const observabilityPageHotkeys = defineAppHotkeys({
  'observability.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh report', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
  'observability.toggle-date-picker': {
    hotkey: 'Shift+P',
    meta: { name: 'Open time picker', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
  'observability.focus-filter': {
    hotkey: 'Shift+F',
    meta: { name: 'Add filter', showInSettings: false, commandMenu: true },
  },
  'observability.reset-filters': {
    hotkey: ['F', 'C'],
    meta: { name: 'Reset filters', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'observability.new-report': {
    hotkey: 'Shift+N',
    meta: { name: 'New custom report', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'observability.reset-report': {
    hotkey: ['R', 'C'],
    meta: { name: 'Reset report', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'observability.filter-requests': {
    hotkey: 'Shift+S',
    meta: { name: 'Filter requests', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
