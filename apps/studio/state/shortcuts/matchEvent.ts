import {
  getHotkeyManager,
  matchesKeyboardEvent,
  toHotkeyRegistrationView,
} from '@tanstack/react-hotkeys'

/**
 * Whether a key press belongs to a registered shortcut among `hotkeys`, an
 * app hotkey declaration object such as `tableEditorHotkeys`. A shortcut
 * counts while it is mounted and enabled, with the user's custom binding.
 * Every step of a sequence counts, so `G` matches while `G then T` is
 * registered.
 *
 * The table editor uses this to let a shortcut win over the grid's "type to
 * edit" default, and only for shortcuts that would fire.
 */
export function eventMatchesAnyShortcut(
  event: KeyboardEvent,
  hotkeys: Readonly<Record<string, unknown>>
): boolean {
  for (const registration of getHotkeyManager().registrations.state.values()) {
    const id = registration.options.appHotkeyId
    if (id === undefined || !(id in hotkeys)) continue
    if (toHotkeyRegistrationView(registration).status === 'disabled') continue
    const steps = registration.kind === 'chord' ? [registration.hotkey] : registration.hotkey
    const platform = registration.options.platform
    if (steps.some((step) => matchesKeyboardEvent(event, step, platform))) return true
  }
  return false
}
