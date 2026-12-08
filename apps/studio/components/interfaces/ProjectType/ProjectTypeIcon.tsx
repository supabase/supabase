import { BoxIcon, ZapIcon, type LucideIcon } from 'lucide-react'
import { cn } from 'ui'

import { PROJECT_TYPES, type ProjectTypeId } from '@/lib/project-types/project-types'

/** Each type's mark, shared by the header, badges and the project creation illustrations */
export const PROJECT_TYPE_ICONS: Record<ProjectTypeId, LucideIcon> = {
  spark: ZapIcon,
  standard: BoxIcon,
  multigres: BoxIcon,
}

interface ProjectTypeIconProps {
  typeId: ProjectTypeId
  className?: string
}

/** Marks a project by its type where a badge would crowd the name, e.g. the header */
export function ProjectTypeIcon({ typeId, className }: ProjectTypeIconProps) {
  const Icon = PROJECT_TYPE_ICONS[typeId]
  return (
    <Icon
      size={14}
      strokeWidth={1.5}
      className={cn('shrink-0 text-foreground-lighter', className)}
      role="img"
      aria-label={`${PROJECT_TYPES[typeId].label} project`}
    />
  )
}
