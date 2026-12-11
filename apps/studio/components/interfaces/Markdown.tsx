import type { ComponentProps } from 'react'
import { cn } from 'ui'
import { Markdown as BaseMarkdown } from 'ui-patterns/Markdown'

import { UntrackedInlineLink } from '@/components/ui/InlineLink'

type MarkdownProps = Omit<
  ComponentProps<typeof BaseMarkdown>,
  'content' | 'unstyled' | 'components'
>

const A = ({
  href,
  children,
}: React.DetailedHTMLProps<React.AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>) => (
  // Markdown content can be user-written (cell values, row text), so a link's path must not reach telemetry
  <UntrackedInlineLink href={href ?? '/'}>{children}</UntrackedInlineLink>
)

// [Joshen] Tbh the only difference between our Markdown component and ui-pattern's is just the <a> styling, so perhaps we consolidate that into ui-patterns then fully deprecate this component
export const Markdown = ({ className, ...props }: MarkdownProps) => {
  return (
    <BaseMarkdown unstyled className={cn('text-sm', className)} components={{ a: A }} {...props} />
  )
}
