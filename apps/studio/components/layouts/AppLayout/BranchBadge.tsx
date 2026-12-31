import { Badge } from 'ui'

import type { Branch } from '@/data/branches/branches-query'

interface BranchBadgeProps {
  branch: Branch | undefined
  isBranchingEnabled: boolean
}

export function BranchBadge({ branch, isBranchingEnabled }: BranchBadgeProps) {
  if (!isBranchingEnabled || branch?.is_default) {
    return (
      <Badge variant="default" className="mt-px bg-foreground/10 bg-clip-padding text-foreground">
        Production
      </Badge>
    )
  }

  if (branch?.persistent) {
    return (
      <Badge variant="success" className="mt-px">
        Persistent
      </Badge>
    )
  }

  return (
    <Badge variant="success" className="mt-px">
      Preview
    </Badge>
  )
}
