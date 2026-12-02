import type { PropsWithChildren, ReactNode } from 'react'
import { Card, cn } from 'ui'

interface SectionCardProps {
  title: string
  description?: ReactNode
  subtotal: string
  className?: string
}

export const SectionCard = ({
  title,
  description,
  subtotal,
  className,
  children,
}: PropsWithChildren<SectionCardProps>) => (
  <Card className={cn('overflow-hidden', className)}>
    <div className="flex items-start justify-between gap-4 border-b px-4 py-4 md:px-6">
      <div className="min-w-0">
        <h2 className="text-base text-foreground">{title}</h2>
        {description && <p className="text-sm text-foreground-light">{description}</p>}
      </div>
      <p className="shrink-0 font-mono text-sm text-foreground-light">{subtotal}</p>
    </div>
    {children}
  </Card>
)
