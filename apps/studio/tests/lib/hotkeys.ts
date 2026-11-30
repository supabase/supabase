import {
  getHotkeyManager,
  toHotkeyRegistrationView,
  type HotkeyRegistrationView,
} from '@tanstack/react-hotkeys'

/** Every mounted hotkey registration, as `useHotkeyRegistrations()` lists them. */
export function getRegistrations(): HotkeyRegistrationView[] {
  return [...getHotkeyManager().registrations.state.values()].map(toHotkeyRegistrationView)
}

/** The registration of an app hotkey, or `undefined` when nothing registers it. */
export function getAppHotkeyRegistration(id: string): HotkeyRegistrationView | undefined {
  return getRegistrations().find((registration) => registration.options.appHotkeyId === id)
}
