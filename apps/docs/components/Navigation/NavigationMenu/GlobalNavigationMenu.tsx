'use client'

import Link from 'next/link'
import React, { type ReactNode } from 'react'
import { Badge, cn } from 'ui'

import MenuIconPicker from './MenuIconPicker'

interface MenuItemLabelProps {
  title: ReactNode
  icon?: ReactNode
  community?: boolean
  isNew?: boolean
  experimental?: boolean
}

export const MenuItemLabel = ({
  title,
  icon,
  community,
  isNew,
  experimental,
}: MenuItemLabelProps) => (
  <>
    {icon ? (
      <span aria-hidden className="flex h-5 shrink-0 items-center self-start">
        {icon}
      </span>
    ) : null}
    <span className="line-clamp-2 flex-1">{title}</span>
    {community ? <Badge>Community</Badge> : null}
    {isNew ? <Badge variant="success">New</Badge> : null}
    {experimental ? <Badge variant="warning">Experimental</Badge> : null}
  </>
)

export const MenuItem = React.forwardRef<
  React.ElementRef<'a'>,
  React.ComponentPropsWithoutRef<'a'> & {
    icon?: string
    community?: boolean
    new?: boolean
    experimental?: boolean
  }
>(
  (
    { className, title, href = '', icon, community, new: isNew, experimental, children, ...props },
    ref
  ) => {
    return (
      <Link
        href={href}
        ref={ref}
        className={cn(
          'group/menu-item flex items-center gap-2',
          'w-full flex min-h-8 items-center text-foreground-light text-sm hover:text-foreground select-none rounded-md px-2 py-1.5 leading-5 no-underline focus-inset focus-visible:text-foreground',
          className
        )}
        {...props}
      >
        {children ?? (
          <MenuItemLabel
            title={title}
            icon={icon ? <MenuIconPicker icon={icon} className="text-foreground-lighter" /> : null}
            community={community}
            isNew={isNew}
            experimental={experimental}
          />
        )}
      </Link>
    )
  }
)

MenuItem.displayName = 'MenuItem'
