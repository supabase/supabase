import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useFlag } from 'common'
import { ArrowRightIcon, RefreshCwIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from 'ui'
import { z } from 'zod'

import { OBSERVABILITY_DOCS_HREFS } from '@/components/interfaces/Observability/Observability.constants'
import { ReportHeader } from '@/components/interfaces/Reports/ReportHeader'
import { ReportPadding } from '@/components/interfaces/Reports/ReportPadding'
import {
  EDGE_FUNCTION_REGIONS,
  REPORT_DATERANGE_HELPER_LABELS,
} from '@/components/interfaces/Reports/Reports.constants'
import ReportStickyNav from '@/components/interfaces/Reports/ReportStickyNav'
import { ReportChartV2 } from '@/components/interfaces/Reports/v2/ReportChartV2'
import {
  numericFilterSchema,
  ReportsNumericFilter,
} from '@/components/interfaces/Reports/v2/ReportsNumericFilter'
import { ReportsSelectFilter } from '@/components/interfaces/Reports/v2/ReportsSelectFilter'
import { LogsDatePicker } from '@/components/interfaces/Settings/Logs/Logs.DatePickers'
import UpgradePrompt from '@/components/interfaces/Settings/Logs/UpgradePrompt'
import { ReportSettings } from '@/components/ui/Charts/ReportSettings'
import { useChartHoverState } from '@/components/ui/Charts/useChartHoverState'
import { DocsButton } from '@/components/ui/DocsButton'
import { ObservabilityLink } from '@/components/ui/ObservabilityLink'
import { RegionFlag } from '@/components/ui/RegionFlag'
import { ShortcutTooltip } from '@/components/ui/ShortcutTooltip'
import { useEdgeFunctionsQuery } from '@/data/edge-functions/edge-functions-query'
import { edgeFunctionReports } from '@/data/reports/v2/edge-functions.config'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useRefreshHandler, useReportDateRange } from '@/hooks/misc/useReportDateRange'
import { useFormatDateTime } from '@/lib/datetime'
import { searchJsonObject, searchStringArray } from '@/lib/search-params'
import { SHORTCUT_IDS } from '@/state/shortcuts/registry'
import { useShortcut } from '@/state/shortcuts/useShortcut'

const edgeFunctionsReportSearchSchema = z.object({
  status_code: searchJsonObject(numericFilterSchema),
  region: searchStringArray(undefined, { acceptLegacyJson: true }),
  execution_time: searchJsonObject(numericFilterSchema),
  functions: searchStringArray(undefined, { acceptLegacyJson: true }),
})

export const Route = createFileRoute('/project/$ref/observability/edge-functions')({
  validateSearch: edgeFunctionsReportSearchSchema,
  component: EdgeFunctionsReportV2,
  staticData: {
    observabilityLayoutTitle: 'Edge Functions',
  },
})

const { useQueryStates } = createQueryHooks('/project/$ref/observability/edge-functions')

function EdgeFunctionsReportV2() {
  return (
    <ReportPadding>
      <EdgeFunctionsUsage />
    </ReportPadding>
  )
}

const REPORT_TITLE = 'Edge Functions'

const EdgeFunctionsUsage = () => {
  const { ref } = Route.useParams()
  const useOtel = useFlag('otelReports')
  const { data: functions } = useEdgeFunctionsQuery({
    projectRef: ref,
  })

  const chartSyncId = `edge-functions-${ref}`
  useChartHoverState(chartSyncId)

  // Filters
  const [
    {
      status_code: statusCodeFilter,
      region: regionFilter,
      execution_time: executionTimeFilter,
      functions: functionFilter,
    },
    setFilters,
  ] = useQueryStates(['status_code', 'region', 'execution_time', 'functions'])

  const {
    selectedDateRange,
    updateDateRange,
    datePickerValue,
    datePickerHelpers,
    showUpgradePrompt,
    setShowUpgradePrompt,
    handleDatePickerChange,
  } = useReportDateRange(REPORT_DATERANGE_HELPER_LABELS.LAST_60_MINUTES)
  const formatDateTime = useFormatDateTime()

  const queryClient = useQueryClient()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false)

  const reportConfig = useMemo(() => {
    return edgeFunctionReports({
      projectRef: ref,
      functions: functions ?? [],
      startDate: selectedDateRange?.period_start?.date ?? '',
      endDate: selectedDateRange?.period_end?.date ?? '',
      interval: selectedDateRange?.interval ?? 'minute',
      filters: {
        functions: functionFilter ?? [],
        status_code: statusCodeFilter ?? null,
        region: regionFilter ?? [],
        execution_time: executionTimeFilter ?? null,
      },
      useOtel,
    })
  }, [
    ref,
    functions,
    selectedDateRange,
    functionFilter,
    statusCodeFilter,
    regionFilter,
    executionTimeFilter,
    useOtel,
  ])

  const onRefreshReport = useRefreshHandler(
    datePickerValue,
    datePickerHelpers,
    handleDatePickerChange,
    async () => {
      if (!selectedDateRange) return

      setIsRefreshing(true)
      queryClient.invalidateQueries({ queryKey: ['projects', ref, 'report-v2'] })
      setTimeout(() => setIsRefreshing(false), 1000)
    }
  )

  useShortcut(SHORTCUT_IDS.OBSERVABILITY_REFRESH, onRefreshReport, {
    enabled: !isRefreshing,
  })
  useShortcut(SHORTCUT_IDS.OBSERVABILITY_TOGGLE_DATE_PICKER, () => {
    setShowDatePicker((open) => !open)
  })

  return (
    <>
      <ReportHeader title={REPORT_TITLE} showDatabaseSelector={false} />
      <ReportStickyNav
        content={
          <div className="flex flex-col gap-2 w-full">
            <div className="w-full flex items-center gap-2 flex-wrap">
              <ShortcutTooltip
                shortcutId={SHORTCUT_IDS.OBSERVABILITY_REFRESH}
                label="Refresh report"
                side="bottom"
              >
                <Button
                  disabled={isRefreshing}
                  icon={<RefreshCwIcon className={isRefreshing ? 'animate-spin' : ''} />}
                  className="w-7"
                  onClick={onRefreshReport}
                />
              </ShortcutTooltip>

              <ReportSettings chartId="edge-functions-charts" />

              <LogsDatePicker
                value={datePickerValue}
                helpers={datePickerHelpers}
                onSubmit={handleDatePickerChange}
                open={showDatePicker}
                onOpenChange={setShowDatePicker}
                shortcutId={SHORTCUT_IDS.OBSERVABILITY_TOGGLE_DATE_PICKER}
              />
              <UpgradePrompt
                show={showUpgradePrompt}
                setShowUpgradePrompt={setShowUpgradePrompt}
                title="Report date range"
                description="Report data can be stored for a maximum of 3 months depending on the plan that your project is on."
                source="edgeFunctionsReportDateRange"
              />

              {selectedDateRange && (
                <div className="order-last flex w-full flex-wrap items-center gap-x-2 text-xs xl:order-none xl:w-auto">
                  <p className="text-foreground-light">
                    {formatDateTime(selectedDateRange.period_start.date, 'MMM D, h:mma')}
                  </p>
                  <p className="text-foreground-light">
                    <ArrowRightIcon size={12} />
                  </p>
                  <p className="text-foreground-light">
                    {formatDateTime(selectedDateRange.period_end.date, 'MMM D, h:mma')}
                  </p>
                </div>
              )}
              <DocsButton
                href={OBSERVABILITY_DOCS_HREFS.edgeFunctions}
                topic={REPORT_TITLE}
                className="ml-auto"
              />
            </div>
            <div className="w-full flex items-center gap-2 flex-wrap">
              <ReportsSelectFilter
                label="Function"
                options={
                  functions?.map((fn: { name: string; id: string }) => ({
                    label: fn.name,
                    value: fn.id,
                  })) ?? []
                }
                value={functionFilter ?? []}
                onChange={(value) =>
                  void setFilters({ functions: value.length > 0 ? value : undefined })
                }
                isLoading={isRefreshing}
                showSearch
              />

              <ReportsNumericFilter
                label="Status Code"
                value={statusCodeFilter ?? null}
                onChange={(value) => void setFilters({ status_code: value ?? undefined })}
                defaultOperator="="
                isLoading={isRefreshing}
              />

              <ReportsNumericFilter
                label="Execution Time"
                value={executionTimeFilter ?? null}
                onChange={(value) => void setFilters({ execution_time: value ?? undefined })}
                placeholder="Enter time in ms"
                min={0}
                max={99999}
                step="any"
                defaultOperator=">="
                isLoading={isRefreshing}
              />

              <ReportsSelectFilter
                label="Region"
                options={EDGE_FUNCTION_REGIONS.map((region) => ({
                  value: region.key,
                  label: (
                    <div className="flex items-center gap-x-2">
                      <RegionFlag className="w-4" region={region.key} />
                      <div className="flex flex-wrap gap-x-2 items-center">
                        <span className="text-foreground text-xs">{region.label}</span>
                        <span className="text-foreground-lighter text-xs">{region.key}</span>
                      </div>
                    </div>
                  ),
                }))}
                value={regionFilter ?? []}
                onChange={(value) =>
                  void setFilters({ region: value.length > 0 ? value : undefined })
                }
                showSearch
              />
            </div>
          </div>
        }
      >
        <div className="mt-8 grid @4xl:grid-cols-2 gap-4 pb-8">
          {selectedDateRange &&
            reportConfig
              .filter((report) => !report.hide)
              .map((report) => (
                <ReportChartV2
                  key={`${report.id}`}
                  report={report}
                  projectRef={ref}
                  interval={selectedDateRange.interval}
                  startDate={selectedDateRange?.period_start?.date}
                  endDate={selectedDateRange?.period_end?.date}
                  updateDateRange={updateDateRange}
                  syncId={chartSyncId}
                  filters={{
                    functions: functionFilter,
                    status_code: statusCodeFilter,
                    region: regionFilter,
                    execution_time: executionTimeFilter,
                  }}
                />
              ))}
        </div>
      </ReportStickyNav>
      <div className="pb-8">
        <ObservabilityLink />
      </div>
    </>
  )
}
