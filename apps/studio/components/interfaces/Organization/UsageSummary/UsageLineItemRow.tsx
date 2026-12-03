import { ChevronRightIcon } from 'lucide-react'
import { Badge, Button, cn } from 'ui'

import { QuotaSparkline } from './QuotaSparkline'
import {
  formatCost,
  formatMeterValue,
  formatPercent,
  getLineContext,
  getLineLabel,
  getQuotaLineContext,
  getQuotaLineTitle,
  getQuotaStatus,
  type QuotaStatus,
  getUsageQualifier,
  QUOTA_STATUS_LABELS,
} from './UsageSummary.utils'
import { DocsButton } from '@/components/ui/DocsButton'
import { DynamicLink } from '@/components/ui/DynamicLink'
import type {
  MeterCatalogEntry,
  UsageCycle,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

export type UsageLineItemsVariant = 'paid' | 'free'

/** Paid plans show the cost in the last data column, Free plans the cycle's sparkline. */
export const GRID_COLUMNS: Record<UsageLineItemsVariant, string> = {
  paid: 'grid-cols-[2.2fr_1fr_2.2fr_0.9fr_76px]',
  free: 'grid-cols-[2.2fr_1fr_2.4fr_76px]',
}

interface UsageLineItemRowProps {
  variant: UsageLineItemsVariant
  line: UsageSummaryLine
  meter: MeterCatalogEntry
  cycle: UsageCycle
  meterUrl: string
}

/**
 * The name links to the meter's page, and so does the chevron. They're separate controls: the row
 * itself isn't a link, so none of its controls nest.
 */
export const UsageLineItemRow = ({
  variant,
  line,
  meter,
  cycle,
  meterUrl,
}: UsageLineItemRowProps) => {
  const isPaid = variant === 'paid'
  const label = isPaid ? getLineLabel(line, meter) : getQuotaLineTitle(line, meter)
  const context = isPaid ? getLineContext(line, meter) : getQuotaLineContext(line, meter)
  const status = getQuotaStatus(line.quota)
  const qualifier = isPaid ? getUsageQualifier(meter) : null
  const value = formatMeterValue(line.value, meter)
  const hasBadge = status === 'over' || status === 'near'
  const hasChart = line.daily.length > 0

  return (
    <div
      role="row"
      className={cn('grid items-center gap-x-4 border-b px-4 py-3', GRID_COLUMNS[variant])}
    >
      <div role="cell" className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <DynamicLink
            href={meterUrl}
            className="text-sm text-foreground underline-offset-2 hover:underline focus-visible:underline"
          >
            {label}
          </DynamicLink>
          {hasBadge && (
            <Badge variant={status === 'over' ? 'destructive' : 'warning'}>
              {QUOTA_STATUS_LABELS[status]}
            </Badge>
          )}
        </div>
        <span className="text-xs text-foreground-lighter">{context}</span>
      </div>

      <div role="cell" className="whitespace-nowrap">
        <span className="font-mono text-sm text-foreground">{value}</span>
        {qualifier && <span className="ml-1 text-xs text-foreground-lighter">{qualifier}</span>}
      </div>

      <div role="cell" className="flex min-w-0 flex-col gap-1">
        <CycleLabel line={line} meter={meter} />
        {hasChart && (
          <QuotaSparkline
            line={line}
            cycle={cycle}
            ariaLabel={getSparklineLabel(line, meter, cycle, label)}
          />
        )}
      </div>

      {isPaid && (
        <div role="cell" className="whitespace-nowrap text-right">
          <LineCost line={line} />
        </div>
      )}

      <div role="cell" className="flex justify-end gap-1">
        <DocsButton
          iconOnly
          href={meter.docs_url}
          topic={label}
          ariaLabel={`Docs: ${label}`}
          className="size-[30px]"
        />
        <Button asChild variant="default" icon={<ChevronRightIcon />} className="size-[30px]">
          <DynamicLink href={meterUrl} aria-label={`Open ${label}`} title={`Open ${label}`} />
        </Button>
      </div>
    </div>
  )
}

const LABEL_COLORS: Record<QuotaStatus, string> = {
  within: 'text-foreground-lighter',
  near: 'text-warning',
  over: 'text-destructive',
}

/**
 * Above the chart: the share of the quota used and the quota, or how a meter without a quota is
 * billed. Status always has a text label too (the chip), the color only supports it.
 */
const CycleLabel = ({ line, meter }: { line: UsageSummaryLine; meter: MeterCatalogEntry }) => {
  const status = getQuotaStatus(line.quota)
  if (!line.quota || !status) {
    return (
      <span className="truncate font-mono text-xs text-foreground-lighter">
        {line.quota_note ?? 'No included quota'}
      </span>
    )
  }
  return (
    <span className="flex justify-between gap-2 font-mono text-xs">
      <span className={LABEL_COLORS[status]}>{formatPercent(line.quota.used)}</span>
      <span className="text-foreground-lighter">{`of ${formatMeterValue(line.quota.amount, meter)}`}</span>
    </span>
  )
}

const LineCost = ({ line }: { line: UsageSummaryLine }) => {
  const cost = line.cost ?? 0
  return (
    <span
      className={cn(
        'font-mono text-sm',
        cost === 0 ? 'text-foreground-lighter' : 'text-foreground'
      )}
    >
      {formatCost(cost)}
      {line.not_charged_reason === 'spend_cap' && (
        <span className="text-foreground-lighter"> · not charged</span>
      )}
    </span>
  )
}

/** "Egress: 6.8 GB, 136% of 5 GB after 10 of 30 days". The quota is left out for meters without one. */
function getSparklineLabel(
  line: UsageSummaryLine,
  meter: MeterCatalogEntry,
  cycle: UsageCycle,
  label: string
) {
  const days = Math.round((Date.parse(cycle.end) - Date.parse(cycle.start)) / (24 * 60 * 60 * 1000))
  const usage = formatMeterValue(line.value, meter)
  const quota = line.quota
    ? `, ${formatPercent(line.quota.used)} of ${formatMeterValue(line.quota.amount, meter)}`
    : ''
  return `${label}: ${usage}${quota} after ${line.daily.length} of ${days} days`
}
