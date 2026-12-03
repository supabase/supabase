import type { ReactNode } from 'react'
import { Card, CardContent, cn } from 'ui'

import {
  formatCost,
  formatPercent,
  getCycleProgress,
  getSummaryCardValues,
} from './UsageSummary.utils'
import { InlineLink } from '@/components/ui/InlineLink'
import type { MeterCatalog, UsageSummary } from '@/data/usage-insights/usage-insights.types'

interface SummaryCardsProps {
  slug: string
  summary: UsageSummary
  catalog: MeterCatalog
  isSpendCapOn: boolean
  /** Enterprise and Platform: quotas matter less, so the quota card comes last and is muted. */
  isQuotaCardSecondary: boolean
}

interface SummaryCardProps {
  title: string
  value: string
  description: string
  link?: ReactNode
  className?: string
  isMuted?: boolean
  isDanger?: boolean
}

const SummaryCard = ({
  title,
  value,
  description,
  link,
  className,
  isMuted,
  isDanger,
}: SummaryCardProps) => (
  <Card className={className}>
    <CardContent className="flex h-full flex-col gap-1 p-4">
      <h2 className="text-xs text-foreground-light">{title}</h2>
      <p
        className={cn(
          'text-3xl',
          isMuted && 'text-foreground-light',
          isDanger && 'text-destructive',
          !isMuted && !isDanger && 'text-foreground'
        )}
      >
        {value}
      </p>
      <p className="text-xs text-foreground-lighter">{description}</p>
      {link && <div className="mt-auto pt-2 text-xs">{link}</div>}
    </CardContent>
  </Card>
)

export const SummaryCards = ({
  slug,
  summary,
  catalog,
  isSpendCapOn,
  isQuotaCardSecondary,
}: SummaryCardsProps) => {
  const values = getSummaryCardValues(summary, catalog)
  const { day, days } = getCycleProgress(summary.cycle, summary.data_through)
  const progress = summary.cycle.is_current ? `Day ${day} of ${days}` : `${days} days`
  const nearNote =
    values.nearCount > 0 ? `${values.nearCount} more above 80%` : 'None other above 80%'
  const overageNote = isSpendCapOn
    ? 'Not charged · spend cap on'
    : `${formatCost(values.overage)} in overage`
  const isOver = values.overCount > 0

  const chargesCard = (
    <SummaryCard
      key="charges"
      title="Estimated usage charges"
      value={formatCost(values.total)}
      description={`${progress} · excludes plan fee and taxes`}
      link={
        // Only the current cycle has an upcoming invoice to project
        summary.cycle.is_current && (
          <InlineLink href={`/org/${slug}/upcoming-invoice`}>See upcoming invoice</InlineLink>
        )
      }
    />
  )
  const quotaCard = (
    <SummaryCard
      key="quota"
      title="Over included quota"
      value={
        isOver
          ? `${values.overCount} line ${values.overCount === 1 ? 'item' : 'items'}`
          : 'All within quota'
      }
      description={isOver ? `${overageNote} · ${nearNote}` : nearNote}
      // The value says what's over in words, so the danger styling isn't colour alone
      className={cn(isOver && !isQuotaCardSecondary && 'border-destructive')}
      isDanger={isOver && !isQuotaCardSecondary}
      isMuted={isQuotaCardSecondary || !isOver}
    />
  )
  const driverCard = (
    <SummaryCard
      key="driver"
      title="Largest cost driver"
      value={values.largestDriver?.label ?? 'No charges yet'}
      description={
        values.largestDriver
          ? `${formatCost(values.largestDriver.cost)} · ${formatPercent(values.largestDriver.share)} of charges before credits`
          : 'Nothing has been charged this cycle'
      }
      isMuted={!values.largestDriver}
    />
  )

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {isQuotaCardSecondary
        ? [chargesCard, driverCard, quotaCard]
        : [chargesCard, quotaCard, driverCard]}
    </div>
  )
}
