import { expect, it } from 'vitest'

import { getPreferredMajorUpgrade } from './major-upgrade'
import type { ProjectUpgradeEligibilityResponse } from '@/data/config/project-upgrade-eligibility-query'

type Target = ProjectUpgradeEligibilityResponse['target_upgrade_versions'][number]

const minor: Target = {
  postgres_version: '15',
  app_version: 'supabase-postgres-arm64-15.12.0.002',
  release_channel: 'ga',
}
const major: Target = {
  postgres_version: '17',
  app_version: 'supabase-postgres-arm64-17.12.0.002',
  release_channel: 'ga',
}
const oriole: Target = {
  ...major,
  postgres_version: '17-oriole',
  app_version: 'supabase-postgres-17.12.0.002-orioledb',
}
const eligibility = { current_app_version: 'supabase-postgres-arm64-15.10.0.001', eligible: true }

it('prefers the latest stable major for the current engine when the default target is minor', () => {
  expect(
    getPreferredMajorUpgrade({
      ...eligibility,
      target_upgrade_versions: [minor, oriole, { ...major, release_channel: 'beta' }, major],
    })
  ).toEqual(major)
})

it('leaves maintenance primary when the only major targets change engine or use a preview', () => {
  expect(
    getPreferredMajorUpgrade({
      ...eligibility,
      target_upgrade_versions: [minor, oriole, { ...major, release_channel: 'preview' }],
    })
  ).toBeUndefined()
})

it('requires a known current major to identify an upgrade', () => {
  expect(
    getPreferredMajorUpgrade({
      ...eligibility,
      current_app_version: 'unknown',
      target_upgrade_versions: [major],
    })
  ).toBeUndefined()
})
