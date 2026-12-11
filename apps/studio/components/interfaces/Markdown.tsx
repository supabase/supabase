import ReactMarkdown, { type Options } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from 'ui'

import { UntrackedInlineLink } from '@/components/ui/InlineLink'

interface MarkdownProps extends Omit<Options, 'children' | 'node'> {
  className?: string
  children?: string
}

const H3 = ({
  children,
}: React.DetailedHTMLProps<React.HTMLAttributes<HTMLHeadingElement>, HTMLHeadingElement>) => (
  <h3 className="mb-1">{children}</h3>
)
const A = ({
  href,
  children,
}: React.DetailedHTMLProps<React.AnchorHTMLAttributes<HTMLAnchorElement>, HTMLAnchorElement>) => (
  // Markdown content can be user-written (cell values, row text), so a link's path must not reach telemetry
  <UntrackedInlineLink href={href ?? '/'}>{children}</UntrackedInlineLink>
)

export const Markdown = ({ children, className, ...props }: MarkdownProps) => {
  return (
    <div className={cn('text-sm', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h3: H3,
          a: A,
        }}
        {...props}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
