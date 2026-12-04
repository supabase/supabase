import { type MouseEvent, type PropsWithChildren } from 'react'
import { cn } from 'ui'

import { DynamicLink } from '@/components/ui/DynamicLink'
import { getDocsPath } from '@/lib/telemetry/docs-path'
import { useTrack } from '@/lib/telemetry/track'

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
  const track = useTrack()
  const className = cn(InlineLinkClassName, _className)
  if (href.startsWith('http')) {
    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
      const docsPath = getDocsPath(href)
      if (docsPath) track('studio_docs_link_clicked', { docsPath })
      props.onClick?.(e)
    }

    return (
      <a
        title={title}
        className={className}
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        {...props}
        onClick={handleClick}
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
