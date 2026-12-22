import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the Edge Functions overview (list) page.
 *
 * The shared list-page shortcuts (focus search, create new item, reset
 * filters) are reused directly from `list-page.ts`. Only functions-specific
 * actions live here.
 */
export const functionsListHotkeys = defineAppHotkeys({
  'functions-list.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh functions', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-list.clear-sort': {
    hotkey: ['S', 'C'],
    meta: { name: 'Clear sort', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
