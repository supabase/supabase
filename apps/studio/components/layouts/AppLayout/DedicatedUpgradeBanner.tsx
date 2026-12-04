import { HeaderBanner } from '@/components/interfaces/Organization/HeaderBanner'
import { DEDICATED_UPGRADE_DOWNTIME } from '@/components/interfaces/ProjectType/UpgradeProjectDialog.utils'
import { useDedicatedUpgradeProgress } from '@/components/interfaces/ProjectType/useDedicatedUpgradeProgress'
import { InlineLink } from '@/components/ui/InlineLink'
import { useRoutePattern } from '@/hooks/misc/useRoutePattern'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

/**
 * Warns on every project page while an upgrade to Dedicated has the project offline. It can't be
 * dismissed, since nothing in the project works until the upgrade is done. The upgrade's own page
 * already shows this, so it's left out there.
 */
export const DedicatedUpgradeBanner = () => {
  const { data: project } = useSelectedProjectQuery()
  const { isOffline } = useDedicatedUpgradeProgress()
  const routePattern = useRoutePattern()

  if (!isOffline || project === undefined || routePattern === '/project/$ref/upgrade') return null

  return (
    <HeaderBanner
      variant="warning"
      title="Upgrading to Dedicated"
      description={
        <>
          {`Your project is offline for ${DEDICATED_UPGRADE_DOWNTIME}. `}
          <InlineLink href={`/project/${project.ref}/upgrade`}>View progress</InlineLink>
        </>
      }
    />
  )
}
