import type { UseQueryResult } from '@tanstack/react-query'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { ShimmeringLoader } from 'ui-patterns/ShimmeringLoader'

import { formatTimestamp, getMeterNameInSentence, type UsageMeterView } from './UsageMeter.utils'
import { UsageMeterChart } from './UsageMeterChart'
import { getChartSeries } from './UsageMeterChart.utils'
import { UsageMeterSummary } from './UsageMeterSummary'
import { UsageMeterTable } from './UsageMeterTable'
import type { UsageMeterParamsApi } from './useUsageMeterParams'
import { AlertError } from '@/components/ui/AlertError'
import type { UsageSeriesData } from '@/data/usage-insights/usage-series-query'

interface UsageMeterResultsProps {
  slug: string
  view: UsageMeterView
  seriesQuery: UseQueryResult<UsageSeriesData>
  paramsApi: UsageMeterParamsApi
}

/** Summary, chart and table. Errors stay scoped here: the header and filters keep working. */
export const UsageMeterResults = ({
  slug,
  view,
  seriesQuery,
  paramsApi,
}: UsageMeterResultsProps) => {
  const { data: series, error, isPending, isError, isFetching, refetch } = seriesQuery

  if (isPending) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true">
        <p className="text-sm text-foreground-light" aria-live="polite">
          {`Loading ${getMeterNameInSentence(view.meter)} usage...`}
        </p>
        <ShimmeringLoader className="h-20" />
        <ShimmeringLoader className="h-64" />
      </div>
    )
  }

  if (isError) {
    return (
      <AlertError
        error={error}
        orgSlug={slug}
        subject="Failed to load usage"
        additionalActions={
          <Button variant="default" loading={isFetching} onClick={() => refetch()}>
            Retry
          </Button>
        }
      />
    )
  }

  const chartSeries = getChartSeries(series, view)
  // The requested range ends after the watermark: the rest hasn't arrived yet
  const isAwaitingData =
    view.range !== null && Date.parse(view.range.to) > Date.parse(series.data_through)

  return (
    <div className="flex flex-col gap-6" aria-busy={isFetching}>
      {isAwaitingData && (
        <Admonition
          type="note"
          title={`Data through ${formatTimestamp(series.data_through)}`}
          description="Usage after this point hasn't arrived yet. The last bucket is partial."
        />
      )}
      <UsageMeterSummary view={view} series={series} />
      <UsageMeterChart
        view={view}
        series={series}
        chartSeries={chartSeries}
        onChangeGroupBy={paramsApi.setGroupBy}
        onChangeInterval={paramsApi.setInterval}
        onChangeCumulative={paramsApi.setCumulative}
      />
      <UsageMeterTable
        view={view}
        series={series}
        chartSeries={chartSeries}
        onAddRowFilter={paramsApi.addRowFilter}
      />
    </div>
  )
}
