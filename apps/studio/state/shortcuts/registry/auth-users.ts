import { defineAppHotkeys } from '@tanstack/react-hotkeys'

export const authUsersHotkeys = defineAppHotkeys({
  'auth-users.refresh': {
    hotkey: 'Shift+R',
    meta: { name: 'Refresh users', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'auth-users.clear-sort': {
    hotkey: ['S', 'C'],
    meta: { name: 'Clear sort', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'auth-users.toggle-all-selection': {
    hotkey: 'Mod+A',
    meta: { name: 'Toggle selection on all displayed users', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'auth-users.delete-selected': {
    hotkey: 'Mod+Backspace',
    meta: { name: 'Delete selected users', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'auth-users.exit-selection': {
    hotkey: 'Escape',
    meta: { name: 'Clear user selection', showInSettings: false },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
  'auth-users.close-panel': {
    hotkey: 'Escape',
    meta: { name: 'Close user details panel', showInSettings: false },
    options: { ignoreInputs: true, conflictBehavior: 'allow' },
  },
  'auth-users.start-nav-down': {
    hotkey: 'ArrowDown',
    meta: { name: 'Move focus into users grid', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'auth-users.start-nav-up': {
    hotkey: 'ArrowUp',
    meta: { name: 'Move focus into users grid', showInSettings: false },
    options: { ignoreInputs: true },
  },
  'auth-users.create-user': {
    hotkey: ['I', 'U'],
    meta: { name: 'Create new user', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
  'auth-users.invite-user': {
    hotkey: ['I', 'I'],
    meta: { name: 'Send user invitation', showInSettings: false, commandMenu: true },
    options: { ignoreInputs: true },
  },
})
