import { ZapIcon } from 'lucide-react'
import { Badge, cn } from 'ui'

import type { ProjectTypeId } from '@/lib/project-types/project-types'
import { PROJECT_TYPES } from '@/lib/project-types/project-types'

interface ProjectTypeBadgeProps {
  typeId: ProjectTypeId
  isGraduating?: boolean
  className?: string
}

/**
 * Labels lightweight project types wherever projects are listed. Standard projects get no badge,
 * and High Availability keeps its own `HighAvailabilityBadge`.
 */
export function ProjectTypeBadge({
  typeId,
  isGraduating = false,
  className,
}: ProjectTypeBadgeProps) {
  if (typeId !== 'spark') return null

  return (
    <Badge variant="default" className={cn('gap-x-1 shrink-0', className)}>
      <ZapIcon size={10} strokeWidth={2} aria-hidden />
      <span>{isGraduating ? 'Upgrading' : PROJECT_TYPES[typeId].label}</span>
    </Badge>
  )
}
