import { Link } from '@tanstack/react-router'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'

import { hasNewerProjectImage } from '@/components/interfaces/Settings/ServiceVersions/ServiceVersions.utils'
import { useProjectUpgradeEligibilityQuery } from '@/data/config/project-upgrade-eligibility-query'
import { useIsFeatureEnabled } from '@/hooks/misc/useIsFeatureEnabled'

export const ProjectUpgradeAdmonition = ({ projectRef }: { projectRef: string }) => {
  const { projectSettingsDatabaseUpgrades } = useIsFeatureEnabled([
    'project_settings:database_upgrades',
  ])
  const { data, isSuccess } = useProjectUpgradeEligibilityQuery(
    { projectRef },
    { enabled: projectSettingsDatabaseUpgrades }
  )
  if (!projectSettingsDatabaseUpgrades || !isSuccess || !hasNewerProjectImage(data)) return null

  return (
    <Admonition
      type="note"
      layout="responsive"
      title="A newer version of Postgres is available"
      description="Extension updates are bundled with Postgres upgrades. Review the upgrade requirements before you start."
      actions={
        <Button asChild variant="primary">
          <Link to="/project/$ref/settings/service-versions" params={{ ref: projectRef }}>
            View upgrade
          </Link>
        </Button>
      }
    />
  )
}
