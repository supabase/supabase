import { describe, expect, it } from 'vitest'

import { appHotkeys } from '../appHotkeys'
import { SHORTCUT_REFERENCE_GROUP_ORDER, SHORTCUT_REFERENCE_GROUPS } from '../referenceGroups'

describe('Org settings nav shortcuts', () => {
  const navIds = [
    'nav.org-settings-general',
    'nav.org-settings-security',
    'nav.org-settings-sso',
    'nav.org-settings-apps',
    'nav.org-settings-private-apps',
    'nav.org-settings-webhooks',
    'nav.org-settings-audit',
    'nav.org-settings-audit-log-drains',
    'nav.org-settings-documents',
  ] as const

  it.each(navIds)('%s is registered with NAVIGATION_ORG_SETTINGS group', (id) => {
    expect(appHotkeys[id].meta?.group).toBe(SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS)
  })

  it.each(navIds)('%s sequence starts with S', (id) => {
    const sequence = appHotkeys[id].defaultHotkey
    expect(Array.isArray(sequence) ? sequence[0] : sequence).toBe('S')
  })
})

describe('Reference group ordering', () => {
  it('NAVIGATION_ORG_SETTINGS appears after NAVIGATION_GLOBAL', () => {
    const globalIdx = SHORTCUT_REFERENCE_GROUP_ORDER.indexOf(
      SHORTCUT_REFERENCE_GROUPS.NAVIGATION_GLOBAL
    )
    const orgSettingsIdx = SHORTCUT_REFERENCE_GROUP_ORDER.indexOf(
      SHORTCUT_REFERENCE_GROUPS.NAVIGATION_ORG_SETTINGS
    )
    expect(orgSettingsIdx).toBeGreaterThan(globalIdx)
  })
})
