import type { LucideIcon } from 'lucide-react'
import { LockIcon, ServerIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from 'ui'
import { EmptyStatePresentational } from 'ui-patterns/EmptyStatePresentational'

import { getUpgradePromptTitle, UpgradeProjectButton } from './UnsupportedCapabilityNotice'
import { useProjectCapability, useSelectedProjectType } from '@/hooks/misc/useProjectType'
import type { ProjectCapability } from '@/lib/project-types/project-types'

interface UnsupportedCapabilityEmptyStateProps {
  capability: ProjectCapability
  /** Names the feature in the title, e.g. "Custom domains" */
  feature?: string
  title?: string
  icon?: LucideIcon | ReactNode
  className?: string
}

/** Full-page empty state for a page the selected project's type doesn't support */
export function UnsupportedCapabilityEmptyState({
  capability,
  feature,
  title,
  icon,
  className,
}: UnsupportedCapabilityEmptyStateProps) {
  const capabilityResult = useProjectCapability(capability)
  const { projectType } = useSelectedProjectType()

  return (
    <EmptyStatePresentational
      icon={icon ?? (projectType.graduatesTo === undefined ? ServerIcon : LockIcon)}
      title={title ?? getUpgradePromptTitle(projectType, feature)}
      description={capabilityResult.isSupported ? undefined : capabilityResult.reason}
      className={cn('w-full max-w-md mx-auto', className)}
    >
      <UpgradeProjectButton variant="primary" />
    </EmptyStatePresentational>
  )
}
