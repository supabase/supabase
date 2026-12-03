import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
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
import { formatApproxAmount } from './UpcomingInvoice.utils'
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
import type { MockOrganizationHint } from '@/data/usage-insights/usage-summary.mock'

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
        `Others (${count})`,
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
  hint: MockOrganizationHint
  color: string
}

/**
 * Not loaded until asked for: the breakdown reads hourly usage per project, which is expensive.
 * A loaded breakdown stays in the query cache for the session, so collapsing and expanding the
 * line shows it again without loading.
 */
export const UpcomingLineBreakdown = ({
  slug,
  line,
  meter,
  invoice,
  hint,
  color,
}: UpcomingLineBreakdownProps) => {
  const [isRequested, setIsRequested] = useState(false)
  const { data, error, isSuccess, isError, isFetching, refetch } = useQuery({
    ...upcomingLineBreakdownQueryOptions({ slug, lineId: line.id, hint }),
    enabled: isRequested,
  })

  // Only days up to the watermark have hourly usage to read
  const watermark = Date.parse(invoice.data_through)
  const dayCount = line.daily.filter((day) => Date.parse(day.t) < watermark).length
  const isIdle = !isSuccess && !isError && !isFetching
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
      {isIdle && (
        <div className="flex flex-col items-start gap-3 rounded-md border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-foreground-light">
            {`See ${line.name} over the full period and by project. Loads ${dayCount} days of hourly usage.`}
          </p>
          <Button variant="default" onClick={() => setIsRequested(true)}>
            Load breakdown
          </Button>
        </div>
      )}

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

      {isSuccess && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <ProjectedBreakdownChartPanel
            breakdown={data}
            line={line}
            meter={meter}
            invoice={invoice}
            color={color}
          />
          <ContributingProjectsList
            entries={getProjectEntries(data, line, meter)}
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
