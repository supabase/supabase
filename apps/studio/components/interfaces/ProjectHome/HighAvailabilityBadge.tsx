import { ArrowRightIcon } from 'lucide-react'
import { cn, HoverCard, HoverCardContent, HoverCardTrigger, Separator } from 'ui'

import { ServerLightGrid } from './ServerLightGrid'
import { DOCS_URL } from '@/lib/constants'

interface HighAvailabilityBadgeProps {
  size?: 'default' | 'small'
}

export function HighAvailabilityBadge({ size = 'default' }: HighAvailabilityBadgeProps) {
  return (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger asChild>
        <div
          className={cn(
            'relative inline-flex items-center justify-center overflow-hidden rounded-md text-center font-mono uppercase',
            'cursor-default whitespace-nowrap font-medium tracking-[0.06em] text-[11px] leading-[1.1] px-[5.5px] py-[3px]',
            'transition-all',
            'border border-purple-700 dark:border-purple-600/50',
            'bg-purple-400 text-purple-1100 dark:bg-purple-100'
          )}
        >
          {size === 'small' ? <span>HA</span> : <span>High Availability</span>}
          <span className="animate-badge-shimmer pointer-events-none absolute inset-0 bg-gradient-to-br from-transparent via-white/35 to-transparent blur-md" />
        </div>
      </HoverCardTrigger>
      <HoverCardContent
        side="bottom"
        align="start"
        className="w-72 overflow-hidden p-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-24 bg-surface-75">
          <ServerLightGrid />
        </div>
        <Separator />
        <div className="flex flex-col gap-1 p-3 px-5">
          <p className="text-sm text-foreground-light">
            A horizontally scalable Postgres architecture that supports highly-available and
            globally distributed deployments.
          </p>
          <a
            href={`${DOCS_URL}/guides/database/multigres`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Read the Multigres documentation"
            className="mt-1 inline-flex items-center gap-1 text-xs text-foreground-lighter transition-colors hover:text-foreground"
          >
            Read more
            <ArrowRightIcon size={12} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
