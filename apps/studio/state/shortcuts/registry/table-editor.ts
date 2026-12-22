import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const tableEditorHotkeys = defineAppHotkeys({
  'table-editor.jump-first-row': {
    hotkey: 'Mod+ArrowUp',
    meta: { name: 'Jump to first row', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.jump-last-row': {
    hotkey: 'Mod+ArrowDown',
    meta: { name: 'Jump to last row', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.jump-first-col': {
    hotkey: 'Mod+ArrowLeft',
    meta: { name: 'Jump to first column', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.jump-last-col': {
    hotkey: 'Mod+ArrowRight',
    meta: { name: 'Jump to last column', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.toggle-row-selection': {
    hotkey: 'Shift+Space',
    meta: { name: 'Toggle selection on current row', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.toggle-all-row-selection': {
    hotkey: 'Mod+A',
    meta: {
      name: 'Toggle selection on all displayed rows',
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'table-editor.select-all-in-table': {
    hotkey: 'Mod+Shift+A',
    meta: {
      name: 'Toggle selection on all rows in table',
      showInSettings: false,
      commandMenu: true,
    },
    options: { ignoreInputs: true },
  },
  'table-editor.delete-selected-rows': {
    hotkey: 'Mod+Backspace',
    meta: { name: 'Delete selected rows', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.start-navigation-down': {
    hotkey: 'ArrowDown',
    meta: { name: 'Start grid navigation (down)', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.start-navigation-up': {
    hotkey: 'ArrowUp',
    meta: { name: 'Start grid navigation (up)', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.exit-selection': {
    hotkey: 'Escape',
    meta: { name: 'Exit grid selection', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'table-editor.insert-row': {
    hotkey: ['I', 'R'],
    meta: { name: 'Insert row', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.insert-column': {
    hotkey: ['I', 'C'],
    meta: { name: 'Insert column', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.import-csv': {
    hotkey: ['I', 'U'],
    meta: { name: 'Import data from CSV', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.focus-filters': {
    hotkey: 'Shift+F',
    meta: { name: 'Focus filters', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.clear-filters': {
    hotkey: ['F', 'C'],
    meta: { name: 'Clear filters', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.clear-sort': {
    hotkey: ['S', 'C'],
    meta: { name: 'Clear sort', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh table', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'table-editor.focus-schema': {
    hotkey: ['S', 'S'],
    meta: { name: 'Focus schema selector', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'operation-queue.save': {
    hotkey: 'Mod+S',
    meta: { name: 'Save pending table edits', showInSettings: false },
  },
  'operation-queue.toggle': {
    hotkey: 'Mod+.',
    meta: { name: 'Toggle operation queue panel', showInSettings: false },
  },
  'operation-queue.undo': {
    hotkey: 'Mod+Z',
    meta: { name: 'Undo latest table edit', showInSettings: false },
  },
})
