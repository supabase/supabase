import type { HeaderBannerProps } from '@/components/interfaces/Organization/HeaderBanner'
import type { Project } from '@/data/projects/project-detail-query'

interface ProjectStateBannerContent {
  variant: HeaderBannerProps['variant']
  title: string
  description: string
}

type ProjectStatus = Project['status']

/**
 * What to tell the user while a project is faulty or cannot be reached. Statuses without
 * an entry, a healthy project among them, show no banner.
 */
const PROJECT_STATE_BANNERS: Partial<Record<ProjectStatus, ProjectStateBannerContent>> = {
  UPGRADING: {
    variant: 'warning',
    title: 'This project is being upgraded',
    description: 'Your database and APIs are unavailable until the upgrade finishes.',
  },
  RESTORING: {
    variant: 'warning',
    title: 'This project is being restored',
    description: 'Your database and APIs are unavailable until the restore finishes.',
  },
  RESTARTING: {
    variant: 'warning',
    title: 'This project is restarting',
    description: 'Your database and APIs will be back in a few minutes.',
  },
  RESIZING: {
    variant: 'warning',
    title: 'This project is being resized',
    description: 'Your database and APIs will be back in a few minutes.',
  },
  COMING_UP: {
    variant: 'note',
    title: 'This project is being set up',
    description: 'Your database and APIs will be ready in a few minutes.',
  },
  PAUSING: {
    variant: 'warning',
    title: 'This project is being paused',
    description: 'Your database and APIs are no longer available.',
  },
  INACTIVE: {
    variant: 'warning',
    title: 'This project is paused',
    description: 'Restore it from the project overview to use your database and APIs again.',
  },
  ACTIVE_UNHEALTHY: {
    variant: 'danger',
    title: 'This project is unhealthy',
    description: 'Some services are not responding. Restart the project from the project overview.',
  },
  INIT_FAILED: {
    variant: 'danger',
    title: 'This project could not be set up',
    description: 'Contact support to get it running.',
  },
  RESTORE_FAILED: {
    variant: 'danger',
    title: 'This project could not be restored',
    description: 'Open the project overview to try again or download your backup.',
  },
  PAUSE_FAILED: {
    variant: 'danger',
    title: 'This project could not be paused',
    description: 'Open the project overview to try again or download your backup.',
  },
}

/**
 * An upgrade that takes the project offline while its data and services move.
 */
const DEDICATED_UPGRADE_BANNER: ProjectStateBannerContent = {
  variant: 'warning',
  title: 'Upgrading to Dedicated',
  description: 'Your project is offline for about 4 minutes.',
}

export function getProjectStateBanner({
  status,
  isUpgradingToDedicated,
}: {
  status: ProjectStatus | undefined
  isUpgradingToDedicated: boolean
}): ProjectStateBannerContent | undefined {
  // The upgrade is the more specific reason the project is unavailable, so it wins.
  if (isUpgradingToDedicated) return DEDICATED_UPGRADE_BANNER
  if (status === undefined) return undefined
  return PROJECT_STATE_BANNERS[status]
}
