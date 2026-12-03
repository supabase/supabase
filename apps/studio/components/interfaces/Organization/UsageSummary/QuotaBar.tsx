import { cn } from 'ui'

import type { QuotaStatus } from './UsageSummary.utils'

export const QUOTA_STATUS_FILL: Record<QuotaStatus, string> = {
  within: 'bg-brand',
  near: 'bg-warning',
  over: 'bg-destructive',
}

interface QuotaBarProps {
  used: number
  status: QuotaStatus
}

/** Decorative: the share is always written next to it. */
export const QuotaBar = ({ used, status }: QuotaBarProps) => (
  <div
    className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-surface-300"
    aria-hidden="true"
  >
    <div
      className={cn('h-full rounded-full', QUOTA_STATUS_FILL[status])}
      style={{ width: `${Math.min(1, Math.max(0, used)) * 100}%` }}
    />
  </div>
)
