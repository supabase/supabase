import { createFileRoute } from '@tanstack/react-router'

import { OBSERVABILITY_DOCS_HREFS } from '@/components/interfaces/Observability/Observability.constants'
import {
  ErrorCountsChartRenderer,
  NetworkTrafficRenderer,
  RequestsByCountryMapRenderer,
  ResponseSpeedChartRenderer,
  TopApiRoutesRenderer,
  TotalRequestsChartRenderer,
} from '@/components/interfaces/Reports/renderers/ApiRenderers'
import ReportFilterBar from '@/components/interfaces/Reports/ReportFilterBar'
import { ReportHeader } from '@/components/interfaces/Reports/ReportHeader'
import { ReportPadding } from '@/components/interfaces/Reports/ReportPadding'
import { REPORT_DATERANGE_HELPER_LABELS } from '@/components/interfaces/Reports/Reports.constants'
import ReportStickyNav from '@/components/interfaces/Reports/ReportStickyNav'
import ReportWidget from '@/components/interfaces/Reports/ReportWidget'
import UpgradePrompt from '@/components/interfaces/Settings/Logs/UpgradePrompt'
import { ReportSettings } from '@/components/ui/Charts/ReportSettings'
import { DocsButton } from '@/components/ui/DocsButton'
import { ObservabilityLink } from '@/components/ui/ObservabilityLink'
import { useApiReport } from '@/data/reports/api-report-query'
import { useReportDateRange, useRefreshHandler } from '@/hooks/misc/useReportDateRange'

export const Route = createFileRoute('/project/$ref/observability/api-overview')({
  component: ApiReport,
  staticData: {
    observabilityLayoutTitle: 'API Gateway',
  },
})

const CHART_SYNC_ID = 'api-gateway-charts'
const REPORT_TITLE = 'API Gateway'

function ApiReport() {
  const {
    datePickerHelpers,
    datePickerValue,
    handleDatePickerChange,
    showUpgradePrompt,
    setShowUpgradePrompt,
    isRangePending,
    selectedDateRange,
    updateDateRange,
  } = useReportDateRange(REPORT_DATERANGE_HELPER_LABELS.LAST_60_MINUTES)

  const { data, error, filters, isLoading, params, removeFilters, addFilter, refresh } =
    useApiReport(selectedDateRange, { enabled: !isRangePending })
  const onRefreshReport = useRefreshHandler(
    datePickerValue,
    datePickerHelpers,
    handleDatePickerChange,
    refresh,
    { rangeInQueryKey: true }
  )

  return (
    <ReportPadding>
      <ReportHeader title={REPORT_TITLE} showDatabaseSelector={false} />
      <ReportStickyNav
        content={
          <div className="flex w-full items-center gap-3">
            <ReportFilterBar
              onRemoveFilters={removeFilters}
              onDatepickerChange={handleDatePickerChange}
              datepickerFrom={params.totalRequests.iso_timestamp_start}
              datepickerTo={params.totalRequests.iso_timestamp_end}
              onAddFilter={addFilter}
              onRefresh={onRefreshReport}
              isLoading={isLoading}
              filters={filters}
              datepickerHelpers={datePickerHelpers}
              initialDatePickerValue={datePickerValue}
              className="flex-1 min-w-0"
              showDatabaseSelector={false}
            />
            <ReportSettings chartId={CHART_SYNC_ID} />
            <DocsButton href={OBSERVABILITY_DOCS_HREFS.apiGateway} topic={REPORT_TITLE} />
            <UpgradePrompt
              show={showUpgradePrompt}
              setShowUpgradePrompt={setShowUpgradePrompt}
              title="Report date range"
              description="Report data can be stored for a maximum of 3 months depending on the plan that your project is on."
              source="apiReportDateRange"
            />
          </div>
        }
      >
        <ReportWidget
          isLoading={isLoading}
          params={params.requestsByCountry}
          error={error.requestsByCountry}
          title="Requests by Geography"
          tooltip="Number of API Gateway requests per geography"
          data={data.requestsByCountry || []}
          renderer={RequestsByCountryMapRenderer}
          contentClassName="p-0 overflow-hidden"
          headerClassName="px-4 pt-4"
        />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <ReportWidget
            isLoading={isLoading}
            params={params.totalRequests}
            syncId={CHART_SYNC_ID}
            interval="1h"
            updateDateRange={updateDateRange}
            title="Total Requests"
            data={data.totalRequests || []}
            error={error.totalRequests}
            renderer={TotalRequestsChartRenderer}
            append={TopApiRoutesRenderer}
            appendProps={{ data: data.topRoutes || [], params: params.topRoutes }}
          />
          <ReportWidget
            isLoading={isLoading}
            params={params.errorCounts}
            syncId={CHART_SYNC_ID}
            interval="1h"
            updateDateRange={updateDateRange}
            title="Response Errors"
            tooltip="Error responses with 4XX or 5XX status codes"
            data={data.errorCounts || []}
            error={error.errorCounts}
            renderer={ErrorCountsChartRenderer}
            appendProps={{
              data: data.topErrorRoutes || [],
              params: params.topErrorRoutes,
            }}
            append={TopApiRoutesRenderer}
          />
          <ReportWidget
            isLoading={isLoading}
            params={params.responseSpeed}
            syncId={CHART_SYNC_ID}
            interval="1h"
            updateDateRange={updateDateRange}
            title="Response Speed"
            tooltip="Average response speed of a request (in ms)"
            data={data.responseSpeed || []}
            error={error.responseSpeed}
            renderer={ResponseSpeedChartRenderer}
            appendProps={{ data: data.topSlowRoutes || [], params: params.topSlowRoutes }}
            append={TopApiRoutesRenderer}
          />

          <ReportWidget
            isLoading={isLoading}
            params={params.networkTraffic}
            syncId={CHART_SYNC_ID}
            interval="1h"
            updateDateRange={updateDateRange}
            error={error.networkTraffic}
            title="Network Traffic"
            tooltip="Ingress is measured from request logs."
            data={data.networkTraffic || []}
            renderer={NetworkTrafficRenderer}
          />
        </div>
      </ReportStickyNav>
      <div className="py-8">
        <ObservabilityLink />
      </div>
    </ReportPadding>
  )
}
