import { BookOpenIcon, ChevronRightIcon } from 'lucide-react'
import { Badge, Button, cn, TableCell, TableRow } from 'ui'

import { QuotaBar } from './QuotaBar'
import {
  formatCost,
  formatMeterValue,
  formatQuotaUse,
  getLineContext,
  getLineLabel,
  getQuotaStatus,
  getUsageQualifier,
  QUOTA_STATUS_LABELS,
} from './UsageSummary.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import type {
  MeterCatalogEntry,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

interface LineItemRowProps {
  line: UsageSummaryLine
  meter: MeterCatalogEntry
  meterUrl: string
  isQuotaText: boolean
}

/**
 * The line item's name links to its meter page. The Docs button and the chevron are separate
 * controls, so no interactive element is nested in another.
 */
export const LineItemRow = ({ line, meter, meterUrl, isQuotaText }: LineItemRowProps) => {
  const label = getLineLabel(line, meter)
  const status = getQuotaStatus(line.quota)
  const qualifier = getUsageQualifier(meter)
  const cost = line.cost ?? 0
  const hasBadge = status === 'over' || status === 'near'

  return (
    <TableRow>
      <TableCell className="min-w-64">
        <div className="flex flex-col gap-0.5">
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
          <span className="text-xs text-foreground-lighter">{getLineContext(line, meter)}</span>
        </div>
      </TableCell>

      <TableCell className="whitespace-nowrap">
        <span className="font-mono text-sm text-foreground">
          {formatMeterValue(line.value, meter)}
        </span>
        {qualifier && <span className="ml-1 text-xs text-foreground-lighter">{qualifier}</span>}
      </TableCell>

      <TableCell className="min-w-48">
        {line.quota && !isQuotaText && status && (
          <div className="flex items-center gap-2">
            <QuotaBar used={line.quota.used} status={status} />
            <span className="whitespace-nowrap text-xs text-foreground-light">
              {formatQuotaUse(line.quota, meter)}
            </span>
          </div>
        )}
        {line.quota && isQuotaText && (
          <span className="whitespace-nowrap text-xs text-foreground-light">
            {formatQuotaUse(line.quota, meter)}
          </span>
        )}
        {!line.quota && (
          <span className="text-xs text-foreground-lighter">
            {line.quota_note ?? 'No included quota'}
          </span>
        )}
      </TableCell>

      <TableCell className="whitespace-nowrap text-right">
        <div className="flex flex-col items-end gap-0.5">
          <span
            className={cn(
              'font-mono text-sm',
              cost === 0 ? 'text-foreground-lighter' : 'text-foreground'
            )}
          >
            {formatCost(cost)}
          </span>
          {line.not_charged_reason === 'spend_cap' && (
            <span className="text-xs text-foreground-lighter">Not charged · spend cap on</span>
          )}
        </div>
      </TableCell>

      <TableCell className="w-px whitespace-nowrap">
        <div className="flex items-center justify-end gap-1">
          <Button asChild variant="text" size="tiny" icon={<BookOpenIcon />}>
            <a
              href={meter.docs_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Docs: ${label}`}
              title={`Docs: ${label}`}
            />
          </Button>
          <Button asChild variant="text" size="tiny" icon={<ChevronRightIcon />}>
            <DynamicLink
              href={meterUrl}
              aria-label={`Open ${label} usage`}
              title={`Open ${label} usage`}
            />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
