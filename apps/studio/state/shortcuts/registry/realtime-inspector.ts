import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to the Realtime Inspector page.
 *
 * Active only while the inspector is mounted. All use `Shift+<letter>` to
 * avoid conflicting with the global `Mod+` shortcuts and the multi-step nav
 * chords.
 */
export const realtimeInspectorHotkeys = defineAppHotkeys({
  'realtime-inspector.join-channel': {
    hotkey: 'Shift+J',
    meta: { name: 'Join a channel', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'realtime-inspector.toggle-listening': {
    hotkey: 'Shift+L',
    meta: { name: 'Start/Stop listening', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'realtime-inspector.toggle-filters': {
    hotkey: 'Shift+F',
    meta: { name: 'Toggle filters', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'realtime-inspector.broadcast': {
    hotkey: 'Shift+B',
    meta: { name: 'Broadcast a message', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'realtime-inspector.copy-message': {
    hotkey: 'Mod+Shift+C',
    meta: { name: 'Copy selected message', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
