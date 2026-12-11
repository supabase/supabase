import type { ReactNode } from 'react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from 'ui'

import { getUpgradeToUnlockTitle, UpgradeProjectButton } from './UnsupportedCapabilityNotice'
import { useSelectedProjectType } from '@/hooks/misc/useProjectType'
import { getPageDescription } from '@/lib/project-types/page-descriptions'
import { getPageUnavailableReason } from '@/lib/project-types/project-types'

/** Why none of the page at `url` works for the selected project's type, if so */
export function usePageUnavailableReason(url: string | undefined) {
  const { projectType } = useSelectedProjectType()
  return url === undefined ? undefined : getPageUnavailableReason(projectType.id, url)
}

interface UnavailableNavHoverCardProps {
  label: string
  /** The page's link, which names what it's for so people learn what an upgrade adds */
  url: string
  /** The nav item, already drawn disabled */
  children: ReactNode
  side?: 'right' | 'bottom'
}

/**
 * Wraps a nav item for a page the project's type doesn't include. The item stays visible but
 * disabled, and hovering or focusing it says what the page is for and offers the upgrade, without
 * opening the page.
 */
export function UnavailableNavHoverCard({
  label,
  url,
  children,
  side = 'right',
}: UnavailableNavHoverCardProps) {
  const description = getPageDescription(url)
  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        {/* The disabled item ignores the pointer, so this wrapper takes the hover and focus */}
        <div tabIndex={0} aria-label={`${label}, unavailable`} className="rounded-md focus-ring">
          {children}
        </div>
      </HoverCardTrigger>
      <HoverCardContent side={side} align="start" className="w-72">
        <div className="flex flex-col items-start gap-y-3">
          <div className="flex flex-col gap-y-1">
            <p className="text-sm text-foreground">{getUpgradeToUnlockTitle(label)}</p>
            {description && <p className="text-sm text-foreground-light">{description}</p>}
          </div>
          <UpgradeProjectButton variant="primary" />
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
