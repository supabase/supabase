import { defineAppHotkeys } from '@tanstack/react-hotkeys'

/**
 * Shortcuts scoped to a single edge function's detail layout — active anywhere
 * under `/project/<ref>/functions/<slug>/*`.
 *
 * The test sheet submit is registered here too, since it conceptually belongs
 * with the test-related actions even though it's only listened to while the
 * sheet is open.
 */
export const functionsDetailHotkeys = defineAppHotkeys({
  'functions-detail.open-test': {
    hotkey: 'Shift+T',
    meta: { name: 'Open test sheet', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-detail.open-download': {
    hotkey: 'Shift+D',
    meta: { name: 'Open download menu', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-detail.copy-url': {
    hotkey: 'Shift+C',
    meta: { name: 'Copy function URL', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'functions-detail.submit-test': {
    hotkey: 'Mod+Enter',
    meta: { name: 'Send test request', showInSettings: false },
  },
})
