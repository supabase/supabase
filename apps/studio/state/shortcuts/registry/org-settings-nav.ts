import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Organization Settings sub-pages — `S + <letter>`.
 *
 * Active only while OrganizationSettingsLayout is mounted (i.e. the user is somewhere
 * under `/org/<slug>/general|security|sso|apps|...`). Mirrors the project-settings
 * pattern: `S` for Settings, scoped to the layout so it doesn't burn a global key.
 */
export const orgSettingsNavHotkeys = defineAppHotkeys({
  'nav.org-settings-general': {
    hotkey: ['S', 'G'],
    meta: {
      name: 'Go to General',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-security': {
    hotkey: ['S', 'C'],
    meta: {
      name: 'Go to Security',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-sso': {
    hotkey: ['S', 'S'],
    meta: {
      name: 'Go to SSO',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-apps': {
    hotkey: ['S', 'A'],
    meta: {
      name: 'Go to OAuth apps',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-private-apps': {
    hotkey: ['S', 'P'],
    meta: {
      name: 'Go to Private apps',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-webhooks': {
    hotkey: ['S', 'W'],
    meta: {
      name: 'Go to Webhooks',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-audit': {
    hotkey: ['S', 'L'],
    meta: {
      name: 'Go to Audit logs',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-audit-log-drains': {
    hotkey: ['S', 'N'],
    meta: {
      name: 'Go to Audit log drains',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
  'nav.org-settings-documents': {
    hotkey: ['S', 'D'],
    meta: {
      name: 'Go to Legal documents',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS,
      showInSettings: false,
    },
    options: { ignoreInputs: true },
  },
})
