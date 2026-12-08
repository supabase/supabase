import { cn } from 'ui'
import { ComputeBadge } from 'ui-patterns/ComputeBadge'

import { PROJECT_TYPE_ICONS } from './ProjectTypeIcon'
import type { ProjectTypeId } from '@/lib/project-types/project-types'
import { PROJECT_TYPES } from '@/lib/project-types/project-types'

interface ProjectTypeBadgeProps {
  typeId: ProjectTypeId
  isGraduating?: boolean
  className?: string
}

/**
 * Labels lightweight project types wherever projects are listed, in the compute badge's shape
 * since it stands where a compute size would. Standard projects get no badge, and High
 * Availability keeps its own `HighAvailabilityBadge`.
 */
export function ProjectTypeBadge({
  typeId,
  isGraduating = false,
  className,
}: ProjectTypeBadgeProps) {
  if (typeId !== 'spark') return null
  const Icon = PROJECT_TYPE_ICONS[typeId]

  return (
    <ComputeBadge infraComputeSize={undefined} className={cn('gap-1 shrink-0', className)}>
      <Icon size={10} strokeWidth={2} aria-hidden />
      <span>{isGraduating ? 'Upgrading' : PROJECT_TYPES[typeId].label}</span>
    </ComputeBadge>
  )
}
