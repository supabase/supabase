import { ArrowRightIcon } from 'lucide-react'
import { cn } from 'ui'

import { formatCurrency } from '@/lib/helpers'

export interface BreakdownRowProps {
  label: string
  description?: string
  children: React.ReactNode
}

export const BreakdownRow = ({ label, description, children }: BreakdownRowProps) => (
  <div className="flex items-start justify-between py-3 px-0 border-b border-dashed last:border-b-0">
    <div className="flex flex-col gap-0.5">
      <span className="text-sm text-foreground-light">{label}</span>
      {description && <span className="text-xs text-warning-600 max-w-72">{description}</span>}
    </div>
    {children}
  </div>
)

export const ValueChange = ({ from, to }: { from: string; to: string }) => (
  <span className="text-sm font-mono uppercase">
    <span className="text-foreground-lighter">{from}</span>
    <span className="text-foreground-lighter mx-2">&rarr;</span>
    <span className="text-foreground">{to}</span>
  </span>
)

export const PriceDelta = ({ delta }: { delta: number }) => (
  <span className={cn('text-xs', delta >= 0 ? 'text-primary' : 'text-destructive')}>
    {delta >= 0 ? (
      <span>{`+${formatCurrency(delta)}`}</span>
    ) : (
      <span>{`-${formatCurrency(Math.abs(delta))}`}</span>
    )}{' '}
    <span className="text-foreground-lighter">per month</span>
  </span>
)

const PriceColumn = ({
  label,
  amount,
  isCurrent,
}: {
  label: string
  amount: number
  isCurrent: boolean
}) => (
  <div className="flex-1 flex flex-col items-center gap-2 py-6 px-4 bg-linear-to-t from-[var(--background-surface-100)] to-transparent first:border-r">
    <span className="text-xs uppercase tracking-widest font-mono text-foreground-lighter">
      {label}
    </span>
    <span
      className={cn(
        'text-3xl tabular-nums',
        isCurrent ? 'text-foreground-light' : 'text-foreground'
      )}
      translate="no"
    >
      {formatCurrency(amount)}
    </span>
    <span className="text-xs uppercase tracking-widest font-mono text-foreground-lighter">
      per month
    </span>
  </div>
)

/** The monthly bill before and after a change, side by side with an arrow between them */
export const MonthlyPriceChange = ({ before, after }: { before: number; after: number }) => (
  <div className="relative flex border-b">
    <PriceColumn label="Before" amount={before} isCurrent />
    <div className="animate-badge-pulse absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-dash-sidebar border border-brand-500 flex items-center justify-center z-10 overflow-hidden">
      <span className="absolute inset-0 bg-brand-default/10 rounded-full" />
      <span className="animate-badge-shimmer pointer-events-none absolute inset-0 bg-linear-to-br from-transparent via-brand-default/20 to-transparent blur-md" />
      <ArrowRightIcon size={16} className="text-brand-600 relative z-10" strokeWidth={2.5} />
    </div>
    <PriceColumn label="After" amount={after} isCurrent={false} />
  </div>
)
