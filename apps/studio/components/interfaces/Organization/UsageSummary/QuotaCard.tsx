import { ChevronRightIcon } from 'lucide-react'
import { Badge, Card, CardContent, cn } from 'ui'

import { QuotaMiniChart } from './QuotaMiniChart'
import {
  formatDay,
  formatMeterValue,
  formatPercent,
  getQuotaCardNote,
  getQuotaCardSubtitle,
  getQuotaCardTitle,
  getQuotaChipLabel,
  getQuotaStatus,
  type QuotaStatus,
} from './UsageSummary.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import type {
  MeterCatalogEntry,
  UsageCycle,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

interface QuotaCardProps {
  line: UsageSummaryLine
  meter: MeterCatalogEntry
  cycle: UsageCycle
  meterUrl: string
}

const CHIP_VARIANTS: Record<QuotaStatus, 'success' | 'warning' | 'destructive'> = {
  within: 'success',
  near: 'warning',
  over: 'destructive',
}

export const QuotaCard = ({ line, meter, cycle, meterUrl }: QuotaCardProps) => {
  const quota = line.quota
  if (!quota) return null

  const status = getQuotaStatus(quota) ?? 'within'
  const title = getQuotaCardTitle(line, meter)
  const value = formatMeterValue(line.value, meter)
  const quotaLabel = formatMeterValue(quota.amount, meter)
  const note = getQuotaCardNote(line, meter)
  const usedUp = quota.used_up_at ? ` Quota used up ${formatDay(quota.used_up_at)}.` : ''
  const ariaLabel = `${title}, one bar per day of the cycle: ${value} of ${quotaLabel} (${formatPercent(quota.used)}).${usedUp}`

  // The whole card opens the meter page: the title link stretches over it
  return (
    <Card
      className={cn(
        'group relative transition-colors hover:border-stronger hover:bg-surface-200 focus-within:border-stronger',
        status === 'over' && 'border-destructive hover:border-destructive'
      )}
    >
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h3 className="text-sm">
              <DynamicLink
                href={meterUrl}
                className="text-foreground outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-foreground-muted"
              >
                {title}
              </DynamicLink>
            </h3>
            <p className="text-xs text-foreground-lighter">{getQuotaCardSubtitle(meter, quota)}</p>
          </div>
          <Badge variant={CHIP_VARIANTS[status]} className="shrink-0">
            {getQuotaChipLabel(quota)}
          </Badge>
        </div>

        <p className="flex items-baseline gap-1.5">
          <span className="text-2xl text-foreground">{value}</span>
          <span className="text-sm text-foreground-light">{`of ${quotaLabel}`}</span>
        </p>

        <QuotaMiniChart line={line} cycle={cycle} ariaLabel={ariaLabel} />

        {note && <p className="text-xs text-foreground-light">{note}</p>}

        <p
          className="mt-auto flex items-center gap-1 text-xs text-foreground-light transition-colors group-hover:text-foreground"
          aria-hidden="true"
        >
          View usage over time
          <ChevronRightIcon
            size={14}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </p>
      </CardContent>
    </Card>
  )
}
