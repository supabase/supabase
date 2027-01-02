import { Link } from '@tanstack/react-router'
import { cn } from 'ui'

interface UsageProjectNameProps {
  name: string
  projectRef: string
  selectedProjectRef?: string | null
  className?: string
}

export const UsageProjectName = ({
  name,
  projectRef,
  selectedProjectRef,
  className,
}: UsageProjectNameProps) => {
  if (selectedProjectRef === projectRef) return <span className={className}>{name}</span>

  return (
    <Link
      from="/org/$slug/usage"
      search={(prev) => ({ ...prev, projectRef, branchRef: undefined })}
      replace
      resetScroll={false}
      title="Show usage for this project only"
      className={cn(
        'text-left transition underline-offset-2 hover:underline hover:text-foreground',
        className
      )}
    >
      {name}
    </Link>
  )
}
