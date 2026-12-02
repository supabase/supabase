import { useQuery } from '@tanstack/react-query'
import { Button } from 'ui'

import { BreakdownChartPanel } from './BreakdownChartPanel'
import { ContributingProjectsPanel } from './ContributingProjectsPanel'
import { getBillingPeriodDays, type BillingPeriod } from './InvoiceDetails.utils'
import { AlertError } from '@/components/ui/AlertError'
import { meterBreakdownQueryOptions } from '@/data/usage-insights/meter-breakdown-query'
import type { MeterCatalogEntry, UsageLineItem } from '@/data/usage-insights/usage-insights.types'

interface UsageLineItemBreakdownProps {
  slug: string
  line: UsageLineItem
  meter: MeterCatalogEntry
  period: BillingPeriod
}

const SKELETON_BAR_HEIGHTS = Array.from(
  { length: 31 },
  (_, idx) => 20 + ((idx * 37) % 60) + idx * 0.6
)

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

  const isLoading = isFetching && !isSuccess
  const hasFailed = isError && !isFetching

  return (
    <div aria-live="polite">
      {isLoading && (
        <div className="flex flex-col gap-3 rounded-md border p-4" aria-busy="true">
          <p className="text-sm text-foreground-light">
            Loading {dayCount} days of hourly usage...
          </p>
          <div className="flex h-36 items-end gap-1" aria-hidden="true">
            {SKELETON_BAR_HEIGHTS.map((height, idx) => (
              <div
                key={idx}
                className="flex-1 animate-pulse rounded-sm bg-surface-300"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>
      )}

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

      {isSuccess && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <BreakdownChartPanel breakdown={data} meter={meter} period={period} />
          <ContributingProjectsPanel
            slug={slug}
            line={line}
            breakdown={data}
            meter={meter}
            period={period}
          />
        </div>
      )}
    </div>
  )
}
