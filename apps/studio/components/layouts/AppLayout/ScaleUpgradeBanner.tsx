import { HeaderBanner } from '@/components/interfaces/Organization/HeaderBanner'
import { SCALE_UPGRADE_DOWNTIME } from '@/components/interfaces/ProjectType/UpgradeProjectDialog.utils'
import { useScaleUpgradeProgress } from '@/components/interfaces/ProjectType/useScaleUpgradeProgress'
import { InlineLink } from '@/components/ui/InlineLink'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { DEDICATED_TYPE } from '@/lib/project-types/project-types'

/**
 * Warns on every project page while the upgrade to Dedicated has the project offline. It can't be
 * dismissed, since nothing in the project works until the upgrade is done. The upgrade's own page
 * already shows this, so it's left out there.
 */
export const ScaleUpgradeBanner = () => {
  const { data: project } = useSelectedProjectQuery()
  const { isOffline } = useScaleUpgradeProgress()
  const routePattern = useRoutePattern()

  if (!isOffline || project === undefined || routePattern === '/project/$ref/upgrade') return null

  return (
    <HeaderBanner
      variant="warning"
      title={`Upgrading to ${DEDICATED_TYPE}`}
      description={
        <>
          {`Your project is offline for ${SCALE_UPGRADE_DOWNTIME}. `}
          <InlineLink href={`/project/${project.ref}/upgrade`}>View progress</InlineLink>
        </>
      }
    />
  )
}
