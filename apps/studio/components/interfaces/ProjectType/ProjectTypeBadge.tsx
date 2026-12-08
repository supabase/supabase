import { ComputeBadge } from 'ui-patterns/ComputeBadge'

import type { ProjectTypeId } from '@/lib/project-types/project-types'
import { PROJECT_TYPES } from '@/lib/project-types/project-types'

interface ProjectTypeBadgeProps {
  typeId: ProjectTypeId
  isGraduating?: boolean
  className?: string
}

/**
 * Shows shared compute (Spark) where a compute size would be, since it's the smallest size rather
 * than a kind of project. Other types show their compute size, and High Availability keeps its
 * own `HighAvailabilityBadge`.
 */
export function ProjectTypeBadge({
  typeId,
  isGraduating = false,
  className,
}: ProjectTypeBadgeProps) {
  if (typeId !== 'spark') return null

  return (
    <ComputeBadge infraComputeSize={undefined} className={className}>
      {isGraduating ? 'Upgrading' : PROJECT_TYPES[typeId].label}
    </ComputeBadge>
  )
}
