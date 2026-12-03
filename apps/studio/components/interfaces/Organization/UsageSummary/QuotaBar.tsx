import { cn } from 'ui'

import type { QuotaStatus } from './UsageSummary.utils'

export const QUOTA_STATUS_FILL: Record<QuotaStatus, string> = {
  within: 'bg-brand',
  near: 'bg-warning',
  over: 'bg-destructive',
}

const toPercent = (share: number) => `${Math.min(1, Math.max(0, share)) * 100}%`

interface QuotaBarProps {
  used: number
  status: QuotaStatus
  /** How far into the cycle the data is (0–1), drawn as a tick. Omitted for past cycles. */
  cycleElapsed?: number
}

/** Decorative: the share is always written next to it. */
export const QuotaBar = ({ used, status, cycleElapsed }: QuotaBarProps) => (
  <div className="relative h-1.5 w-24 shrink-0" aria-hidden="true">
    <div className="h-full overflow-hidden rounded-full bg-surface-300">
      <div
        className={cn('h-full rounded-full', QUOTA_STATUS_FILL[status])}
        style={{ width: toPercent(used) }}
      />
    </div>
    {cycleElapsed !== undefined && (
      <div
        className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-foreground"
        style={{ left: toPercent(cycleElapsed) }}
      />
    )}
  </div>
)
