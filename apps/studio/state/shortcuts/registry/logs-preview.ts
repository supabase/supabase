import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the LogsPreviewer component — used by Function Logs,
 * Function Invocations, and the Logs Explorer page. They are page-scoped:
 * each shortcut is only active while LogsPreviewer is mounted.
 *
 * Grid-related bindings (start-nav, toggle-all, toggle-row, escape) mirror the
 * Auth Users / Table Editor patterns so the keyboard model stays consistent
 * across our react-data-grid surfaces.
 */
export const logsPreviewHotkeys = defineAppHotkeys({
  'logs-preview.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh logs', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'logs-preview.toggle-chart': {
    hotkey: 'Shift+H',
    meta: { name: 'Toggle histogram', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'logs-preview.load-older': {
    hotkey: 'Shift+L',
    meta: { name: 'Load older logs', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'logs-preview.toggle-date-picker': {
    hotkey: 'Shift+P',
    meta: { name: 'Open time range picker', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'logs-preview.toggle-all-selection': {
    hotkey: 'Mod+A',
    meta: { name: 'Toggle selection on all displayed logs', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'logs-preview.toggle-row-selection': {
    hotkey: 'Shift+Space',
    meta: { name: 'Toggle selection on current row', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'logs-preview.exit-selection': {
    hotkey: 'Escape',
    meta: { name: 'Clear log selection', showInSettings: false },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
  'logs-preview.close-panel': {
    hotkey: 'Escape',
    meta: { name: 'Close log details panel', showInSettings: false },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
  'logs-preview.start-nav-down': {
    hotkey: 'ArrowDown',
    meta: { name: 'Move focus into logs grid', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'logs-preview.start-nav-up': {
    hotkey: 'ArrowUp',
    meta: { name: 'Move focus into logs grid', showInSettings: false },
    options: { ignoreInputs: true },
  },
})
