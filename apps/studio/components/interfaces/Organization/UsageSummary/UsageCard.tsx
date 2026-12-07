import { Badge, Card, CardContent, cn } from 'ui'

import { getUsageCardModel, type UsageCardMode } from './UsageCard.utils'
import { UsageCardChart } from './UsageCardChart'
import { DynamicLink } from '@/components/ui/DynamicLink'
import type {
  MeterCatalogEntry,
  UsageSummary,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

interface UsageCardProps {
  line: UsageSummaryLine
  meter: MeterCatalogEntry
  summary: Pick<UsageSummary, 'cycles'>
  mode: UsageCardMode
  meterUrl: string
}

/** One meter: its usage as a number, its days as a chart, and what it costs on paid plans. */
export const UsageCard = ({ line, meter, summary, mode, meterUrl }: UsageCardProps) => {
  const model = getUsageCardModel(line, meter, summary, mode)

  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <DynamicLink
            href={meterUrl}
            className="text-sm text-foreground underline-offset-2 hover:underline focus-visible:underline"
          >
            {model.title}
          </DynamicLink>
          {model.badge && (
            <Badge variant={model.badge.status === 'over' ? 'destructive' : 'warning'}>
              {model.badge.label}
            </Badge>
          )}
        </div>

        <p className="flex items-baseline gap-1.5">
          <span className="font-mono text-2xl text-foreground">{model.value}</span>
          {model.quotaLabel && (
            <span className="text-sm text-foreground-lighter">{model.quotaLabel}</span>
          )}
        </p>

        <UsageCardChart
          rows={model.rows}
          cycleStarts={model.cycleStarts}
          meter={meter}
          referenceLabel={model.referenceLabel}
          ariaLabel={`${model.title}: ${model.value}${model.quotaLabel ? ` ${model.quotaLabel}` : ''}`}
        />

        <div
          className={cn(
            'mt-auto flex items-center justify-between gap-2 border-t pt-2 text-xs',
            'text-foreground-lighter'
          )}
        >
          <span className="truncate">{model.footer.left}</span>
          {model.footer.right && (
            <span className="shrink-0 font-mono text-foreground-light">{model.footer.right}</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
