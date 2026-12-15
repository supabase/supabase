import { Admonition } from 'ui-patterns/Admonition'

interface NoPermissionProps {
  resourceText: string
  isFullPage?: boolean
  className?: string
}

export const NoPermission = ({
  resourceText,
  isFullPage = false,
  className,
}: NoPermissionProps) => {
  const NoPermissionMessage = (
    <Admonition
      type="warning"
      title={`You need additional permissions to ${resourceText}`}
      description="Contact your organization owner or administrator for assistance."
      className={className}
    />
  )

  if (isFullPage) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="max-w-lg">{NoPermissionMessage}</div>
      </div>
    )
  } else {
    return NoPermissionMessage
  }
}
