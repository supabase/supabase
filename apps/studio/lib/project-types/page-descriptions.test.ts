import { describe, expect, it } from 'vitest'

import { getPageDescription } from './page-descriptions'
import { getPageUnavailableReason } from './project-types'

// Pages the section menus link to, including the ones only some projects or flags show
const MENU_PAGES = [
  'functions',
  'functions/secrets',
  'compute',
  'realtime/inspector',
  'observability/database',
  'advisors/security',
  'issues',
  'integrations',
  'integrations/vault/overview',
  'branches',
  'branches/merge-requests',
  'database/functions',
  'database/triggers',
  'database/indexes',
  'database/extensions',
  'database/policies',
  'database/roles',
  'database/types',
  'database/publications',
  'database/migrations',
  'database/column-privileges',
  'database/settings',
  'database/pipelines',
  'database/backups/scheduled',
  'database/backups/pitr',
  'auth/overview',
  'auth/audit-logs',
  'auth/hooks',
  'auth/oauth-apps',
  'auth/oauth-server',
  'auth/passkeys',
  'auth/performance',
  'auth/protection',
  'auth/rate-limits',
  'auth/sessions',
  'auth/third-party',
  'storage/analytics',
  'storage/vectors',
  'storage/s3',
  'storage/signing-keys',
  'settings/api',
  'settings/addons',
  'settings/log-drains',
  'settings/code-configuration',
  'settings/dashboard',
  'settings/webhooks',
]

describe('getPageDescription', () => {
  it('describes every page Serverless disables, so the hover card says what an upgrade adds', () => {
    const disabled = MENU_PAGES.map((page) => `/project/ref/${page}`).filter(
      (url) => getPageUnavailableReason('spark', url) !== undefined
    )
    expect(disabled.length).toBeGreaterThan(0)
    for (const url of disabled)
      expect([url, getPageDescription(url)]).toEqual([url, expect.any(String)])
  })

  it('uses the most specific description, so point-in-time recovery reads differently from backups', () => {
    expect(getPageDescription('/project/ref/database/backups/pitr')).toMatch(/any point in time/)
    expect(getPageDescription('/project/ref/database/backups/scheduled')).toMatch(/daily backups/)
  })
})
