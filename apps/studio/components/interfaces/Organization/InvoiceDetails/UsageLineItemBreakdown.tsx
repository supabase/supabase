import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Button } from 'ui'

import { BreakdownChartPanel } from './BreakdownChartPanel'
import { BreakdownSkeleton } from './BreakdownSkeleton'
import { ContributingProjectsPanel } from './ContributingProjectsPanel'
import { getBillingPeriodDays, withLineCosts, type BillingPeriod } from './InvoiceDetails.utils'
import { AlertError } from '@/components/ui/AlertError'
import { meterBreakdownQueryOptions } from '@/data/usage-insights/meter-breakdown-query'
import type { MeterCatalogEntry, UsageLineItem } from '@/data/usage-insights/usage-insights.types'

interface UsageLineItemBreakdownProps {
  slug: string
  line: UsageLineItem
  meter: MeterCatalogEntry
  period: BillingPeriod
}

/**
 * Mounted only while its row is expanded, so the breakdown starts loading on expand. Loaded
 * breakdowns stay in the query cache for the session, so collapsing and re-expanding the row
 * doesn't fetch again.
 */
export const UsageLineItemBreakdown = ({
  slug,
  line,
  meter,
  period,
}: UsageLineItemBreakdownProps) => {
  const { data, error, isSuccess, isError, isFetching, refetch } = useQuery({
    ...meterBreakdownQueryOptions({
      slug,
      meter: line.meter ?? undefined,
      sku: line.sku,
      from: period.start,
      to: period.end,
    }),
  })

  const dayCount = getBillingPeriodDays(period)
  const breakdown = useMemo(() => (data ? withLineCosts(data, line) : undefined), [data, line])

  const isLoading = isFetching && !isSuccess
  const hasFailed = isError && !isFetching

  return (
    <div aria-live="polite">
      {isLoading && <BreakdownSkeleton message={`Loading ${dayCount} days of hourly usage...`} />}

      {hasFailed && (
        <AlertError
          error={error}
          orgSlug={slug}
          subject={`Failed to load the breakdown for ${line.name}`}
          additionalActions={
            <Button variant="default" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      )}

      {isSuccess && breakdown && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <BreakdownChartPanel breakdown={breakdown} meter={meter} period={period} />
          <ContributingProjectsPanel
            slug={slug}
            line={line}
            breakdown={breakdown}
            meter={meter}
            period={period}
          />
        </div>
      )}
    </div>
  )
}
