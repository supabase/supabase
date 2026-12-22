import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shared shortcuts for "list pages" — the conventional Database/* page shape
 * with a schema selector, a search input, a primary "create new" action, and
 * one or more facet filters.
 *
 * Pages register their handlers with `useHotkey`. Pass `meta: { name }` to make
 * the Cmd+K entry and reference sheet read e.g. "Search tables" instead of the
 * generic "Focus search" declared here.
 */
export const listPageHotkeys = defineAppHotkeys({
  'list-page.focus-schema': {
    hotkey: ['O', 'S'],
    meta: { name: 'Open schema selector', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'list-page.focus-search': {
    hotkey: 'Shift+F',
    meta: { name: 'Focus search', showInSettings: false, commandMenu: true },
  },
  'list-page.new-item': {
    hotkey: 'Shift+N',
    meta: { name: 'Create new item', showInSettings: false, commandMenu: true },
  },
  'list-page.reset-filters': {
    hotkey: ['F', 'C'],
    meta: { name: 'Reset filters', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
