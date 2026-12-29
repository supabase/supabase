import type { ComponentProps } from 'react'
import { cn } from 'ui'
import { Markdown as BaseMarkdown } from 'ui-patterns/Markdown'

import { UntrackedInlineLink } from '@/components/ui/InlineLink'

type MarkdownProps = Omit<ComponentProps<typeof BaseMarkdown>, 'content' | 'components'>

const A = ({
  href,
  children,
}: React.DetailedHTMLProps<React.AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>) => (
  // Markdown content can be user-written (cell values, row text), so a link's path must not reach telemetry
  <UntrackedInlineLink href={href ?? '/'}>{children}</UntrackedInlineLink>
)

// ui-patterns renders headings through the docs-site `Heading` (anchors, copy-link button, TOC highlighting
// via IntersectionObserver), none of which belongs in the dashboard - so render plain heading elements
const H1 = ({ children }: ComponentProps<'h1'>) => <h1>{children}</h1>
const H2 = ({ children }: ComponentProps<'h2'>) => <h2>{children}</h2>
const H3 = ({ children }: ComponentProps<'h3'>) => <h3>{children}</h3>
const H4 = ({ children }: ComponentProps<'h4'>) => <h4>{children}</h4>
const H5 = ({ children }: ComponentProps<'h5'>) => <h5>{children}</h5>
const H6 = ({ children }: ComponentProps<'h6'>) => <h6>{children}</h6>

// [Joshen] Tbh the only difference between our Markdown component and ui-pattern's is just the <a> styling, so perhaps we consolidate that into ui-patterns then fully deprecate this component
export const Markdown = ({ className, ...props }: MarkdownProps) => {
  return (
    <BaseMarkdown
      className={cn('text-sm', className)}
      components={{ a: A, h1: H1, h2: H2, h3: H3, h4: H4, h5: H5, h6: H6 }}
      {...props}
    />
  )
}
