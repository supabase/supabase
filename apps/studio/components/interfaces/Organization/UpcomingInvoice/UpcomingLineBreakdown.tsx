import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Button } from 'ui'

import { BreakdownSkeleton } from '../InvoiceDetails/BreakdownSkeleton'
import {
  ContributingProjectsList,
  getProjectSwatchColor,
  type ContributingProjectEntry,
} from '../InvoiceDetails/ContributingProjectsPanel'
import {
  formatAmount,
  formatMeterQuantityText,
  getMeterPageUrl,
} from '../InvoiceDetails/InvoiceDetails.utils'
import { ProjectedBreakdownChartPanel } from './ProjectedBreakdownChartPanel'
import { formatApproxAmount, withLineCosts } from './UpcomingInvoice.utils'
import { AlertError } from '@/components/ui/AlertError'
import { InlineLink } from '@/components/ui/InlineLink'
import { upcomingLineBreakdownQueryOptions } from '@/data/usage-insights/upcoming-line-breakdown-query'
import type {
  MeterCatalogEntry,
  UpcomingBreakdownValues,
  UpcomingInvoice,
  UpcomingLineBreakdown as UpcomingLineBreakdownData,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'

function getProjectEntries(
  breakdown: UpcomingLineBreakdownData,
  line: UpcomingUsageLineItem,
  meter: MeterCatalogEntry
): ContributingProjectEntry[] {
  const formatUsage = (value: number) => formatMeterQuantityText(value, meter, line.quantity_basis)
  const toEntry = (
    key: string,
    name: string,
    parentName: string | undefined,
    soFar: UpcomingBreakdownValues,
    projected: UpcomingBreakdownValues | null,
    swatchColor: string
  ): ContributingProjectEntry => {
    const usage = projected
      ? `${formatUsage(soFar.usage)} → ≈ ${formatUsage(projected.usage)}`
      : formatUsage(soFar.usage)
    return {
      key,
      name,
      // Branches are listed on their own, never rolled into their parent
      detail: [parentName && `Branch of ${parentName}`, usage].filter(Boolean).join(' · '),
      weight: soFar.usage,
      swatchColor,
      values: [formatAmount(soFar.cost), projected ? formatApproxAmount(projected.cost) : '–'],
    }
  }

  const entries = breakdown.projects.map((project, idx) =>
    toEntry(
      project.ref,
      project.name,
      project.parent?.name,
      project.so_far,
      project.projected,
      getProjectSwatchColor(idx)
    )
  )
  if (breakdown.others) {
    const { count, so_far, projected } = breakdown.others
    entries.push(
      toEntry(
        'others',
        count === null ? 'Other projects' : `Others (${count})`,
        undefined,
        so_far,
        projected,
        getProjectSwatchColor('others')
      )
    )
  }
  return entries
}

function getAllocationNote(line: UpcomingUsageLineItem) {
  if (line.included_quantity !== undefined) {
    return "Split by each project's share of usage. The included quota is shared by the organization."
  }
  if (line.projection?.method === 'running_rate') return 'Each project at its own hours and size.'
  return "Split by each project's share of usage."
}

interface UpcomingLineBreakdownProps {
  slug: string
  line: UpcomingUsageLineItem
  meter: MeterCatalogEntry
  invoice: UpcomingInvoice
  color: string
}

/**
 * Loads when the line is expanded: the breakdown reads hourly usage per project, which is
 * expensive, so collapsed lines never request it. A loaded breakdown stays in the query cache
 * for the session, so collapsing and expanding the line shows it again without loading.
 */
export const UpcomingLineBreakdown = ({
  slug,
  line,
  meter,
  invoice,
  color,
}: UpcomingLineBreakdownProps) => {
  const { data, error, isSuccess, isError, isFetching, refetch } = useQuery(
    upcomingLineBreakdownQueryOptions({
      slug,
      lineId: line.id,
      meter: line.meter,
      sku: line.sku,
      periodStart: invoice.period_start,
      periodEnd: invoice.period_end,
    })
  )
  const breakdown = useMemo(
    () => (data ? withLineCosts(data, line, meter) : undefined),
    [data, line, meter]
  )

  // Only days up to the watermark have hourly usage to read
  const watermark = Date.parse(invoice.data_through)
  const dayCount = Math.max(
    1,
    Math.ceil((watermark - Date.parse(invoice.period_start)) / (24 * 60 * 60 * 1000))
  )
  const isLoading = isFetching && !isSuccess
  const hasFailed = isError && !isFetching
  const meterPageUrl =
    line.meter &&
    getMeterPageUrl(slug, {
      meter: line.meter,
      sku: line.sku,
      period: { start: invoice.period_start, end: invoice.data_through },
    })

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
          <ProjectedBreakdownChartPanel
            breakdown={breakdown}
            line={line}
            meter={meter}
            invoice={invoice}
            color={color}
          />
          <ContributingProjectsList
            entries={getProjectEntries(breakdown, line, meter)}
            columns={['So far', 'Projected']}
            note={getAllocationNote(line)}
            link={
              meterPageUrl && (
                <InlineLink href={meterPageUrl} className="text-sm">
                  Open in meter page
                </InlineLink>
              )
            }
          />
        </div>
      )}
    </div>
  )
}
