import { Link } from '@tanstack/react-router'
import dayjs from 'dayjs'
import { AlertTriangleIcon, ChevronDownIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button, cn, Collapsible, CollapsibleContent, CollapsibleTrigger } from 'ui'

import {
  formatUsageMultiple,
  getHourlyUsageStatus,
  getOverrunMetrics,
  type HourlyUsageMetric,
} from './HourlyUsageSummary.utils'
import { SparkBar } from '@/components/ui/SparkBar'

interface HourlyUsageSummaryProps {
  /** Product name, as it reads before "usage". */
  product: string
  /** What stops when a spend cap is hit, as it reads before "won't resume". */
  stoppedEntity: string
  metrics: HourlyUsageMetric[]
  formatValue: (value: number) => string
  warningThreshold: number
  orgSlug: string
  isSpendCapEnabled: boolean
  /** Figures only make sense against the cycle in progress; past cycles show the rows alone. */
  isCurrentCycle: boolean
  cycleEndsAt: Date | null
  /** Formatted estimate, shown when the spend cap is off and something is over. */
  estimatedOverage: string | null
  /** The full arithmetic, kept behind "How this is calculated". */
  details: ReactNode
}

/**
 * Usage for anything billed by the hour — Compute today, and shaped so databases, branches or
 * other hourly products can use it too.
 *
 * Built for the reader who is over: the amount, how far over, what that means for them right
 * now, and the one action that changes it. Everything that explains the figures sits behind
 * "How this is calculated", because showing every term of the calculation up front buried the
 * one line that needed acting on.
 */
export const HourlyUsageSummary = ({
  product,
  stoppedEntity,
  metrics,
  formatValue,
  warningThreshold,
  orgSlug,
  isSpendCapEnabled,
  isCurrentCycle,
  cycleEndsAt,
  estimatedOverage,
  details,
}: HourlyUsageSummaryProps) => {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const status = getHourlyUsageStatus(metrics, warningThreshold)
  const overruns = getOverrunMetrics(metrics)
  const isOver = isCurrentCycle && status === 'over'
  const isApproaching = isCurrentCycle && status === 'approaching'
  const isStopped = isOver && isSpendCapEnabled

  const overrunText = overruns
    .map((metric) => `${formatValue(metric.used - metric.included)} ${metric.unit}`)
    .join(' and ')

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-x-3">
        <p className="text-sm">{product} usage</p>
        {(isOver || isApproaching) && (
          <div className="flex items-center gap-x-1.5">
            <AlertTriangleIcon
              size={14}
              strokeWidth={2}
              className={isStopped ? 'text-destructive' : 'text-warning'}
            />
            <p className={cn('text-sm', isStopped ? 'text-destructive' : 'text-warning')}>
              {isOver ? 'Over your included amount' : 'Approaching your included amount'}
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        {metrics.map((metric) => (
          <UsageMetricRow
            key={metric.unit}
            metric={metric}
            formatValue={formatValue}
            isStopped={isStopped}
            isCurrentCycle={isCurrentCycle}
          />
        ))}
      </div>

      {isOver && (
        <div className="space-y-2">
          <p className="text-sm text-foreground-light">You're {overrunText} over.</p>

          {isSpendCapEnabled && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm">
                {stoppedEntity} won't resume until{' '}
                {cycleEndsAt ? dayjs(cycleEndsAt).format('MMM D') : 'the next billing cycle'}.
              </p>
              <Button asChild>
                <Link
                  to="/org/$slug/billing"
                  params={{ slug: orgSlug }}
                  search={{ panel: 'costControl' }}
                >
                  Turn off spend cap
                </Link>
              </Button>
            </div>
          )}

          {!isSpendCapEnabled && estimatedOverage !== null && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm">Estimated overage so far: {estimatedOverage}.</p>
              <Button onClick={() => setIsDetailsOpen(true)}>View breakdown</Button>
            </div>
          )}
        </div>
      )}

      <Collapsible open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <CollapsibleTrigger className="flex items-center gap-x-1 text-xs text-foreground-light hover:text-foreground [&[data-state=open]>svg]:rotate-180">
          How this is calculated
          <ChevronDownIcon size={14} strokeWidth={1.5} className="transition-transform" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2">{details}</CollapsibleContent>
      </Collapsible>
    </div>
  )
}

const UsageMetricRow = ({
  metric,
  formatValue,
  isStopped,
  isCurrentCycle,
}: {
  metric: HourlyUsageMetric
  formatValue: (value: number) => string
  isStopped: boolean
  isCurrentCycle: boolean
}) => {
  const { used, included, unit } = metric
  const hasAllowance = included !== null && included > 0
  const isOver = hasAllowance && used > included

  if (!hasAllowance) {
    return (
      <p className="text-sm tabular-nums">
        {formatValue(used)} {unit} used
      </p>
    )
  }

  return (
    <div className="flex items-center gap-x-4">
      <p className="w-52 shrink-0 text-sm tabular-nums">
        {formatValue(used)} of {formatValue(included)} {unit} used
      </p>
      {isCurrentCycle && (
        <div className="flex-1">
          <SparkBar
            type="horizontal"
            barClass={cn(
              'bg-foreground-light',
              isOver && 'bg-warning',
              isOver && isStopped && 'bg-destructive'
            )}
            bgClass="bg-surface-300"
            value={Math.min(used, included)}
            max={included}
          />
        </div>
      )}
      <p className={cn('w-10 shrink-0 text-right text-sm tabular-nums', !isOver && 'invisible')}>
        {formatUsageMultiple(used, included)}
      </p>
    </div>
  )
}
