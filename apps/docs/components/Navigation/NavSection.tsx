import type { HTMLAttributes } from 'react'
import { cn } from 'ui'

export const NavSectionList = ({ className, ...props }: HTMLAttributes<HTMLUListElement>) => (
  <ul className={cn('leading-5 border-l border-muted pl-3', className)} {...props} />
)

export const NavSectionContent = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'ml-1 mt-0.5',
      'overflow-clip data-open:animate-slide-down data-closed:animate-slide-up motion-reduce:animate-none',
      className
    )}
    {...props}
  />
)
