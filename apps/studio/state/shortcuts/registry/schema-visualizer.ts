import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const schemaVisualizerHotkeys = defineAppHotkeys({
  'schema-visualizer.copy-sql': {
    hotkey: 'Mod+Shift+C',
    meta: { name: 'Copy schema as SQL', showInSettings: false, commandMenu: true },
  },
  'schema-visualizer.copy-markdown': {
    hotkey: 'Mod+Shift+M',
    meta: { name: 'Copy schema as Markdown', showInSettings: false, commandMenu: true },
  },
  'schema-visualizer.download-png': {
    hotkey: ['D', 'P'],
    meta: { name: 'Download schema as PNG', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'schema-visualizer.download-svg': {
    hotkey: ['D', 'S'],
    meta: { name: 'Download schema as SVG', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'schema-visualizer.auto-layout': {
    hotkey: ['O', 'A'],
    meta: { name: 'Open auto-layout dialog', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'schema-visualizer.focus-schema': {
    hotkey: ['O', 'S'],
    meta: { name: 'Open schema selector', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'schema-visualizer.find-table': {
    hotkey: ['O', 'T'],
    meta: { name: 'Find table in schema', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
