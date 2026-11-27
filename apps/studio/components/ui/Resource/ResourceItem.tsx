import { Link } from '@tanstack/react-router'
import { ChevronRightIcon, MoreVerticalIcon } from 'lucide-react'
import { forwardRef, HTMLAttributes, KeyboardEvent, ReactNode } from 'react'
import {
  Button,
  CardContent,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'ui'

import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'

export interface ResourceAction {
  label: string
  onClick: () => void
}

export interface ResourceItemProps extends HTMLAttributes<HTMLDivElement> {
  media?: ReactNode
  meta?: ReactNode
  onClick?: () => void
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
          onClick && <ChevronRightIcon strokeWidth={1.5} size={16} />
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
      const linkClassName = cn(
        'py-4 px-(--card-padding-x) border-b last:border-none',
        rootClassName
      )
      const targetUrl = splitInternalUrl(href)
      if (isAbsoluteUrl(targetUrl.to)) {
        return (
          <a href={targetUrl.to} target={target} rel={rel} className={linkClassName}>
            {content}
          </a>
        )
      }
      return (
        <Link {...targetUrl} target={target} rel={rel} className={linkClassName}>
          {content}
        </Link>
      )
    }

    return (
      <CardContent
        ref={ref}
        className={rootClassName}
        onClick={onClick}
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
