import { defineAppHotkeys } from '@tanstack/react-hotkeys'

import { SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

/**
 * Contextual chords for jumping between Project Settings pages — `S + <letter>`.
 *
 * Active only while SettingsLayout is mounted. External settings-adjacent routes
 * such as Data API, Vault, Subscription, and Usage intentionally stay out of
 * this group.
 */
export const projectSettingsNavHotkeys = defineAppHotkeys({
  'nav.project-settings-general': {
    hotkey: ['S', 'G'],
    meta: {
      name: 'Go to General',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-infrastructure': {
    hotkey: ['S', 'I'],
    meta: {
      name: 'Go to Infrastructure',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-integrations': {
    hotkey: ['S', 'N'],
    meta: {
      name: 'Go to Integrations',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-webhooks': {
    hotkey: ['S', 'W'],
    meta: {
      name: 'Go to Webhooks',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-api-keys': {
    hotkey: ['S', 'K'],
    meta: {
      name: 'Go to API Keys',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-jwt-keys': {
    hotkey: ['S', 'J'],
    meta: {
      name: 'Go to JWT Keys',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-log-drains': {
    hotkey: ['S', 'L'],
    meta: {
      name: 'Go to Log Drains',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-addons': {
    hotkey: ['S', 'A'],
    meta: {
      name: 'Go to Add-ons',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
  'nav.project-settings-dashboard': {
    hotkey: ['S', 'D'],
    meta: {
      name: 'Go to Dashboard',
      group: SHORTCUT_REFERENCE_GROUPS.NAVIGATION_PROJECT_SETTINGS,
      showInSettings: false,
    },
  },
})
