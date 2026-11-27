import { Link } from '@tanstack/react-router'
import type { ComponentProps, ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn, CommandItem } from 'ui'

import { isAbsoluteUrl, splitInternalUrl } from '@/lib/internal-url'

export interface CommandItemLinkProps extends Omit<ComponentProps<typeof CommandItem>, 'children'> {
  href: string
  linkProps?: Omit<ComponentPropsWithoutRef<'a'>, 'children' | 'href'> &
    Pick<ComponentProps<typeof Link>, 'replace' | 'preload'>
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

  const { to, search, hash } = splitInternalUrl(href)
  const className = cn('block', linkProps?.className)

  if (isAbsoluteUrl(to)) {
    const { replace: _replace, preload: _preload, ...anchorProps } = linkProps ?? {}
    return (
      <a {...anchorProps} href={to} className={className}>
        {commandItem}
      </a>
    )
  }

  return (
    <Link {...linkProps} to={to} search={search} hash={hash} className={className}>
      {commandItem}
    </Link>
  )
}
