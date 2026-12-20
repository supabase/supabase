import { useFlag } from 'common'

import {
  ErrorCountsChartRenderer,
  NetworkTrafficRenderer,
  ResponseSpeedChartRenderer,
  TopApiRoutesRenderer,
  TotalRequestsChartRenderer,
} from '../renderers/ApiRenderers'
import ReportWidget from '../ReportWidget'
import { getSharedAPIInterval, SharedAPIReportKey } from './SharedAPIReport.constants'
import type { UpdateDateRange } from '@/components/ui/Charts/ChartHighlightActions'
import type { ReportDateRange } from '@/hooks/misc/useReportDateRange'
import { IS_PLATFORM } from '@/lib/constants'

type SharedAPIReportWidgetsProps = {
  data: any
  error: any
  isLoading: any
  isRefetching: boolean
  hiddenReports?: SharedAPIReportKey[]
  sql: Record<SharedAPIReportKey, string>
  updateDateRange: UpdateDateRange
  dateRange: ReportDateRange
  syncId?: string
}

export function SharedAPIReport({
  data,
  error,
  isLoading,
  isRefetching,
  hiddenReports = [],
  sql,
  updateDateRange,
  dateRange,
  syncId,
}: SharedAPIReportWidgetsProps) {
  const useOtel = useFlag('otelReports')
  const interval = getSharedAPIInterval(
    dateRange.period_start.date,
    dateRange.period_end.date,
    IS_PLATFORM && useOtel
  )
  const params = {
    iso_timestamp_start: dateRange.period_start.date,
    iso_timestamp_end: dateRange.period_end.date,
  }
  return (
    <div className="grid @4xl:grid-cols-2 gap-4">
      {!hiddenReports.includes('totalRequests') && (
        <ReportWidget
          isLoading={isLoading.totalRequests || isRefetching}
          title="Total Requests"
          data={data.totalRequests || []}
          error={error.totalRequests}
          renderer={TotalRequestsChartRenderer}
          syncId={syncId}
          updateDateRange={updateDateRange}
          interval={interval}
          append={TopApiRoutesRenderer}
          appendProps={{ data: data.topRoutes }}
          queryType="logs"
          params={{
            ...params,
            sql: sql.totalRequests,
          }}
        />
      )}
      {!hiddenReports.includes('errorCounts') && (
        <ReportWidget
          isLoading={isLoading.errorCounts || isRefetching}
          title="Response Errors"
          tooltip="Error responses with 4XX or 5XX status codes"
          data={data.errorCounts || []}
          error={error.errorCounts}
          renderer={ErrorCountsChartRenderer}
          syncId={syncId}
          updateDateRange={updateDateRange}
          interval={interval}
          appendProps={{
            data: data.topErrorRoutes || [],
          }}
          append={TopApiRoutesRenderer}
          queryType="logs"
          params={{
            ...params,
            sql: sql.errorCounts,
          }}
        />
      )}
      {!hiddenReports.includes('responseSpeed') && (
        <ReportWidget
          isLoading={isLoading.responseSpeed || isRefetching}
          title="Response Speed"
          tooltip="Average response speed of a request (in ms)"
          data={data.responseSpeed || []}
          error={error.responseSpeed}
          renderer={ResponseSpeedChartRenderer}
          syncId={syncId}
          updateDateRange={updateDateRange}
          interval={interval}
          appendProps={{ data: data.topSlowRoutes || [] }}
          append={TopApiRoutesRenderer}
          queryType="logs"
          params={{
            ...params,
            sql: sql.responseSpeed,
          }}
        />
      )}
      {!hiddenReports.includes('networkTraffic') && (
        <ReportWidget
          isLoading={isLoading.networkTraffic || isRefetching}
          error={error.networkTraffic}
          title="Network Traffic"
          tooltip="Ingress is measured from request logs."
          data={data.networkTraffic || []}
          renderer={NetworkTrafficRenderer}
          syncId={syncId}
          updateDateRange={updateDateRange}
          interval={interval}
          queryType="logs"
          params={{
            ...params,
            sql: sql.networkTraffic,
          }}
        />
      )}
    </div>
  )
}
