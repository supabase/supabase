import type { ProjectUpgradeEligibilityResponse } from '@/data/config/project-upgrade-eligibility-query'
import { getDatabaseMajorVersion } from '@/lib/helpers'

type UpgradeOptions = Pick<
  ProjectUpgradeEligibilityResponse,
  'current_app_version' | 'eligible' | 'target_upgrade_versions'
>

export function getPreferredMajorUpgrade(eligibility: UpgradeOptions | undefined) {
  if (!eligibility?.eligible) return

  const currentMajor = getDatabaseMajorVersion(eligibility.current_app_version)
  if (!currentMajor) return

  const usesOriole = eligibility.current_app_version.endsWith('-orioledb')
  return eligibility.target_upgrade_versions
    .filter(
      (target) =>
        target.release_channel === 'ga' &&
        target.postgres_version.endsWith('-oriole') === usesOriole &&
        getDatabaseMajorVersion(target.app_version) > currentMajor
    )
    .sort(
      (a, b) => getDatabaseMajorVersion(b.app_version) - getDatabaseMajorVersion(a.app_version)
    )[0]
}
