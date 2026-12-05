import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Shortcuts scoped to the Unified Logs page (`components/interfaces/UnifiedLogs`).
 * They are page-scoped: each is only active while the relevant Unified Logs
 * component is mounted.
 *
 * Grid/detail-panel bindings (prev/next, close) mirror the Logs Explorer
 * (`logs-preview`) and Table Editor patterns so the keyboard model stays
 * consistent across our data-grid surfaces. Copying selected logs reuses the
 * shared `results.copy-*` shortcuts (see `LogSelectionActions`).
 */
export const unifiedLogsHotkeys = defineAppHotkeys({
  'unified-logs.reset-focus': {
    hotkey: 'Mod+.',
    meta: { name: 'Reset focus in logs', showInSettings: false },
  },
  'unified-logs.refresh': {
    hotkey: 'Shift+R',
    meta: {
      name: 'Refresh logs',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.download': {
    hotkey: 'Shift+E',
    meta: {
      name: 'Download logs',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.focus-filter': {
    hotkey: 'Shift+F',
    meta: {
      name: 'Focus filter bar',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.clear-filters': {
    hotkey: ['F', 'C'],
    meta: {
      name: 'Clear filters',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.prev-row': {
    hotkey: 'ArrowUp',
    meta: {
      name: 'Previous log',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.next-row': {
    hotkey: 'ArrowDown',
    meta: {
      name: 'Next log',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.extend-prev-row': {
    hotkey: 'Shift+ArrowUp',
    meta: {
      name: 'Extend log selection upward',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.extend-next-row': {
    hotkey: 'Shift+ArrowDown',
    meta: {
      name: 'Extend log selection downward',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'unified-logs.close-panel': {
    hotkey: 'Escape',
    meta: {
      name: 'Close log details panel',
      group: SHORTCUT_REFERENCE_GROUPS.UNIFIED_LOGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
})
