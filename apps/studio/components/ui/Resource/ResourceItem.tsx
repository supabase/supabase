import { ChevronRightIcon, MoreVerticalIcon } from 'lucide-react'
import { forwardRef, HTMLAttributes, KeyboardEvent, MouseEventHandler, ReactNode } from 'react'
import {
  Button,
  CardContent,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'ui'

import { DynamicLink } from '@/components/ui/DynamicLink'

export interface ResourceAction {
  label: string
  onClick: () => void
}

export interface ResourceItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onAuxClick'> {
  media?: ReactNode
  meta?: ReactNode
  onClick?: () => void
  /** Fires for non-primary buttons, e.g. a middle-click that opens `href` in a new tab. */
  onAuxClick?: MouseEventHandler<HTMLElement>
  children?: ReactNode
  actions?: ResourceAction[]
  href?: string
  target?: string
  rel?: string
}

export const ResourceItem = forwardRef<HTMLDivElement, ResourceItemProps>(
  (
    {
      media,
      meta,
      onClick,
      onAuxClick,
      children,
      className,
      actions,
      href,
      target,
      rel,
      onKeyDown,
      role,
      tabIndex,
      ...props
    },
    ref
  ) => {
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event)

      if (event.defaultPrevented || !onClick || event.target !== event.currentTarget) return

      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        onClick()
      }
    }

    const content = (
      <>
        {media && (
          <div className="text-foreground-light flex items-center justify-center">{media}</div>
        )}
        <div className="flex-1">{children}</div>
        {meta && <div>{meta}</div>}
        {actions && actions.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="text"
                className="px-1"
                icon={<MoreVerticalIcon size={16} />}
                onClick={(e) => {
                  e.stopPropagation()
                }}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {actions.map((action) => (
                <DropdownMenuItem
                  key={action.label}
                  onClick={(e) => {
                    e.stopPropagation()
                    action.onClick()
                  }}
                >
                  {action.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          onClick && !href && <ChevronRightIcon strokeWidth={1.5} size={16} />
        )}
      </>
    )

    const rootClassName = cn(
      'flex items-center justify-between text-sm gap-4',
      'border-b-0!',
      (onClick || href) && 'cursor-pointer transition-colors duration-150 hover:bg-surface-200',
      className
    )

    if (href) {
      return (
        <DynamicLink
          href={href}
          target={target}
          rel={rel}
          onClick={onClick}
          onAuxClick={onAuxClick}
          className={cn('py-4 px-(--card-padding-x) border-b last:border-none', rootClassName)}
        >
          {content}
        </DynamicLink>
      )
    }

    return (
      <CardContent
        ref={ref}
        className={rootClassName}
        onClick={onClick}
        onAuxClick={onAuxClick}
        onKeyDown={handleKeyDown}
        role={onClick ? 'button' : role}
        tabIndex={onClick ? (tabIndex ?? 0) : tabIndex}
        {...props}
      >
        {content}
      </CardContent>
    )
  }
)

ResourceItem.displayName = 'ResourceItem'
