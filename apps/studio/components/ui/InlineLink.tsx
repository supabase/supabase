import { type MouseEvent, type PropsWithChildren } from 'react'
import { cn } from 'ui'

import { DynamicLink } from '@/components/ui/DynamicLink'

interface InlineLinkProps {
  href: string
  className?: string
  target?: string
  rel?: string
  title?: string
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
}

export const InlineLinkClassName =
  'underline transition underline-offset-2 decoration-inherit hover:decoration-foreground text-inherit hover:text-foreground'

export const InlineLink = ({
  href,
  className: _className,
  children,
  title,
  ...props
}: PropsWithChildren<InlineLinkProps>) => {
  const className = cn(InlineLinkClassName, _className)
  if (href.startsWith('http')) {
    return (
      <a
        title={title}
        className={className}
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        {...props}
      >
        {children}
      </a>
    )
  }
  return (
    <DynamicLink className={className} href={href} title={title} {...props}>
      {children}
    </DynamicLink>
  )
}
