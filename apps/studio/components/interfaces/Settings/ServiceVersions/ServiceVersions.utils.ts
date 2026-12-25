import { IS_PLATFORM } from 'common'

import type { ProjectUpgradeEligibilityData } from '@/data/config/project-upgrade-eligibility-query'
import { DOCS_URL } from '@/lib/constants'

export const getServiceVersionsPath = (projectRef?: string) =>
  IS_PLATFORM
    ? `/project/${projectRef ?? '_'}/settings/service-versions`
    : `${DOCS_URL}/guides/self-hosting/updating`

export function hasNewerProjectImage(eligibility: ProjectUpgradeEligibilityData) {
  const { current_app_version, latest_app_version } = eligibility ?? {}
  return Boolean(
    current_app_version && latest_app_version && current_app_version !== latest_app_version
  )
}
