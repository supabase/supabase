import { AnimatePresence } from 'motion/react'

import { getProjectStateBanner } from './ProjectStateBanner.utils'
import { useDemoProjectUpgrade } from './useDemoProjectUpgrade'
import { HeaderBanner } from '@/components/interfaces/Organization/HeaderBanner'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

/**
 * The only banner the dashboard shows: the open project is degraded or cannot be reached,
 * for example while it is being upgraded. It stays for as long as that is true, so it
 * cannot be dismissed. Everything else the user should hear about is a notification in
 * the inbox.
 */
export const ProjectStateBanner = () => {
  const { data: project } = useSelectedProjectQuery()
  const { isUpgrading: isUpgradingToDedicated } = useDemoProjectUpgrade()
  const banner = getProjectStateBanner({ status: project?.status, isUpgradingToDedicated })

  return (
    <AnimatePresence initial={false}>
      {banner && (
        <HeaderBanner
          key={banner.title}
          variant={banner.variant}
          title={banner.title}
          description={banner.description}
        />
      )}
    </AnimatePresence>
  )
}
