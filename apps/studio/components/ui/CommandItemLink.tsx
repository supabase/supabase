import type { ComponentProps, ReactNode } from 'react'
import { cn, CommandItem } from 'ui'

import { DynamicLink, type DynamicLinkProps } from '@/components/ui/DynamicLink'

export interface CommandItemLinkProps extends Omit<ComponentProps<typeof CommandItem>, 'children'> {
  href: string
  linkProps?: Omit<DynamicLinkProps, 'children' | 'href'>
  children: ReactNode
}

/**
 * A command item that navigates with native link behaviour.
 *
 * The link must wrap the command item. Nesting a link inside a command item can
 * unmount the link when selection closes its menu before navigation completes.
 */
export function CommandItemLink({
  href,
  linkProps,
  children,
  disabled,
  ...commandItemProps
}: CommandItemLinkProps) {
  const commandItem = (
    <CommandItem disabled={disabled} {...commandItemProps}>
      {children}
    </CommandItem>
  )

  if (disabled) return commandItem

  return (
    <DynamicLink {...linkProps} href={href} className={cn('block', linkProps?.className)}>
      {commandItem}
    </DynamicLink>
  )
}
