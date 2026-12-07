import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Authentication sub-pages — `A + <letter>`.
 *
 * Active only while AuthLayout is mounted (i.e. the user is somewhere under
 * `/project/<ref>/auth/*`). Mirrors the database-nav pattern: the leading `A`
 * is layout-scoped so it doesn't burn a global key.
 */
export const authNavHotkeys = defineAppHotkeys({
  'nav.auth-overview': {
    hotkey: ['A', 'O'],
    meta: {
      name: 'Go to Overview',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-users': {
    hotkey: ['A', 'U'],
    meta: {
      name: 'Go to Users',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-oauth-apps': {
    hotkey: ['A', 'A'],
    meta: {
      name: 'Go to OAuth Apps',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-email': {
    hotkey: ['A', 'E'],
    meta: {
      name: 'Go to Email',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-sign-in': {
    hotkey: ['A', 'I'],
    meta: {
      name: 'Go to Sign In / Providers',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-passkeys': {
    hotkey: ['A', 'K'],
    meta: {
      name: 'Go to Passkeys',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-oauth-server': {
    hotkey: ['A', 'V'],
    meta: {
      name: 'Go to OAuth Server',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-sessions': {
    hotkey: ['A', 'S'],
    meta: {
      name: 'Go to Sessions',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-rate-limits': {
    hotkey: ['A', 'R'],
    meta: {
      name: 'Go to Rate Limits',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-mfa': {
    hotkey: ['A', 'M'],
    meta: {
      name: 'Go to Multi-Factor',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-url-configuration': {
    hotkey: ['A', 'L'],
    meta: {
      name: 'Go to URL Configuration',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-protection': {
    hotkey: ['A', 'T'],
    meta: {
      name: 'Go to Attack Protection',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-hooks': {
    hotkey: ['A', 'H'],
    meta: {
      name: 'Go to Auth Hooks',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-audit-logs': {
    hotkey: ['A', 'G'],
    meta: {
      name: 'Go to Audit Logs',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
  'nav.auth-performance': {
    hotkey: ['A', 'F'],
    meta: {
      name: 'Go to Performance',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_AUTH,
      showInSettings: false,
    },
  },
})
