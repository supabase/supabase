import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { IS_PLATFORM, useParams } from 'common'
import dayjs from 'dayjs'
import { ActivityIcon, BarChart2Icon, DatabaseIcon } from 'lucide-react'
import { useMemo, type ComponentProps } from 'react'
import type { ChartConfig } from 'ui'
import { cn, DropdownMenuItem } from 'ui'
import {
  Chart,
  ChartCard,
  ChartContent,
  ChartEmptyState,
  ChartHeader,
  ChartLine,
  ChartLoadingState,
  ChartMetric,
} from 'ui-patterns/Chart'

import {
  buildUsageChartData,
  formatUsagePercent,
  getComputeUsageSummary,
  getDiskUsageSummary,
  getUsageMetricStatus,
  type UsageMetricStatus,
} from './ComputeAndDiskUsageCharts.utils'
import { isStartOutsideRetention } from '@/components/interfaces/Settings/Logs/Logs.utils'
import { ChartHighlightActions } from '@/components/ui/Charts/ChartHighlightActions'
import { DateTimeFormats } from '@/components/ui/Charts/Charts.constants'
import { toChartTimestamp } from '@/components/ui/Charts/Charts.utils'
import { useChartHighlight } from '@/components/ui/Charts/useChartHighlight'
import type { InfraMonitoringAttribute } from '@/data/analytics/infra-monitoring-query'
import { getInfraMonitoringAttributes } from '@/data/analytics/infra-monitoring-query'
import { analyticsKeys } from '@/data/analytics/keys'
import { useCheckEntitlements } from '@/hooks/misc/useCheckEntitlements'
import { useProjectDiskLimits } from '@/hooks/misc/useProjectDiskLimits'
import { useFormatDateTime } from '@/lib/datetime'
import { formatBytes } from '@/lib/helpers'

const USAGE_ATTRIBUTES = [
  'max_cpu_usage',
  'ram_usage',
  'disk_io_budget',
  'disk_fs_used_system',
  'disk_fs_used_wal',
  'pg_database_size',
  'disk_fs_size',
] satisfies InfraMonitoringAttribute[]

const ROLLING_WINDOW_DAYS = 7
const USAGE_INTERVAL = '10m'

const getRollingWindow = () => {
  const now = dayjs()

  return {
    startDate: now.subtract(ROLLING_WINDOW_DAYS, 'day').toISOString(),
    endDate: now.toISOString(),
  }
}

const COMPUTE_CHART_CONFIG = {
  maxCpuUsage: {
    label: 'CPU',
    color: 'var(--primary-bright)',
  },
  ramUsage: {
    label: 'Memory',
    color: 'var(--chart-status-warning)',
  },
  diskIoBalance: {
    label: 'Disk IO balance',
    color: 'hsl(var(--destructive-500))',
  },
} satisfies ChartConfig

const DISK_CHART_CONFIG = {
  databaseUsagePercent: {
    label: 'Database',
    color: 'var(--primary-bright)',
  },
  walUsagePercent: {
    label: 'WAL',
    color: 'var(--chart-status-warning)',
  },
  systemUsagePercent: {
    label: 'System',
    color: 'hsl(var(--destructive-500))',
  },
} satisfies ChartConfig

const PERCENTAGE_Y_AXIS_PROPS = {
  domain: [0, 100] as [number, number],
  allowDataOverflow: true,
  ticks: [0, 25, 50, 75, 100],
  tickFormatter: (value: number) => `${Math.round(Number(value))}%`,
  width: 64,
}

const getUsageCardClassName = (status: UsageMetricStatus) =>
  cn(
    'h-full flex flex-col transition-colors',
    status === 'warning' && 'border-warning-400 bg-warning-200/30',
    status === 'negative' && 'border-destructive-400 bg-destructive-200/30'
  )

export const ComputeAndDiskUsageCharts = ({ className }: { className?: string }) => {
  const { ref: projectRef } = useParams()
  const { isBurstable: supportsBurstableIO } = useProjectDiskLimits()

  // Anchor query key dates to mount time; fetch uses a rolling 7-day window on each refetch.
  const { startDate, endDate } = useMemo(getRollingWindow, [])

  const {
    data: usage,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      ...analyticsKeys.infraMonitoringGroup(projectRef, {
        attributes: USAGE_ATTRIBUTES,
        startDate,
        endDate,
        interval: USAGE_INTERVAL,
      }),
      'rolling',
    ],
    enabled: !!projectRef,
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      const bounds = getRollingWindow()
      const data = await getInfraMonitoringAttributes(
        { projectRef, attributes: USAGE_ATTRIBUTES, ...bounds, interval: USAGE_INTERVAL },
        signal
      )
      return { data, bounds }
    },
  })

  const { computeChartData, diskChartData } = useMemo(
    () => buildUsageChartData(usage?.data),
    [usage?.data]
  )

  const {
    peakCpuUsage,
    peakMemoryUsage,
    minDiskIoBalance,
    diskIoStatus,
    peakComputeUsage,
    status: computeUsageStatus,
  } = useMemo(
    () => getComputeUsageSummary(computeChartData, supportsBurstableIO),
    [computeChartData, supportsBurstableIO]
  )

  const {
    latestDataPoint: latestDiskDataPoint,
    usagePercent: latestDiskUsage,
    status: diskUsageStatus,
  } = useMemo(() => getDiskUsageSummary(diskChartData), [diskChartData])

  const isComputeEmpty = computeChartData.length === 0
  const isDiskEmpty = diskChartData.length === 0

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4 @[680px]:grid-cols-2 @[680px]:items-stretch',
        className
      )}
    >
      <div id="cpu" className="scroll-mt-24 h-full min-h-0">
        <span id="ram" className="block h-0 scroll-mt-24" aria-hidden />
        <span id="disk_io" className="block h-0 scroll-mt-24" aria-hidden />
        <Chart isLoading={isLoading} isErrored={isError} className="h-full">
          <ChartCard className={getUsageCardClassName(computeUsageStatus)}>
            <ChartHeader align="start" className="min-h-[5.5rem]">
              <ChartMetric
                label="Compute"
                tooltip={
                  supportsBurstableIO
                    ? 'Highest CPU usage, memory usage, or consumed disk IO burst balance over the last 7 days; sustained high usage may require a larger compute size.'
                    : 'Peak CPU and memory usage over the last 7 days. Sustained high usage may require a larger compute size.'
                }
                value={formatUsagePercent(peakComputeUsage)}
                status={computeUsageStatus}
              />
              <div className="flex flex-wrap items-center gap-6">
                <ChartMetric
                  label="CPU"
                  value={formatUsagePercent(peakCpuUsage)}
                  status={getUsageMetricStatus(peakCpuUsage)}
                  align="end"
                />
                <ChartMetric
                  label="Memory"
                  value={formatUsagePercent(peakMemoryUsage)}
                  status={getUsageMetricStatus(peakMemoryUsage)}
                  align="end"
                />
                {supportsBurstableIO && (
                  <ChartMetric
                    label="Disk IO balance"
                    tooltip="Lowest sampled remaining disk IO burst balance over the last 7 days, using the lower of throughput and IOPS balances; 100% is full and 0% is exhausted."
                    value={formatUsagePercent(minDiskIoBalance)}
                    status={diskIoStatus}
                    align="end"
                  />
                )}
              </div>
            </ChartHeader>
            <ChartContent
              className="p-0"
              isEmpty={isComputeEmpty}
              loadingState={<ChartLoadingState className="h-48 border-x-0 border-b-0" />}
              errorState={
                <ChartEmptyState
                  className="h-48 border-x-0 border-b-0"
                  icon={<ActivityIcon size={16} />}
                  title="Failed to load usage data"
                />
              }
              emptyState={
                <ChartEmptyState
                  className="h-48 border-x-0 border-b-0"
                  icon={<ActivityIcon size={16} />}
                  title="No compute data"
                  description="Usage data may take a few minutes to appear."
                />
              }
            >
              <div className="h-48 px-card pb-4 pt-2">
                <UsageChartLine
                  bounds={usage?.bounds}
                  data={computeChartData}
                  dataKey="maxCpuUsage"
                  dataKeys={
                    supportsBurstableIO
                      ? ['maxCpuUsage', 'ramUsage', 'diskIoBalance']
                      : ['maxCpuUsage', 'ramUsage']
                  }
                  config={COMPUTE_CHART_CONFIG}
                />
              </div>
            </ChartContent>
          </ChartCard>
        </Chart>
      </div>

      <div id="disk" className="scroll-mt-24 h-full min-h-0">
        <Chart isLoading={isLoading} isErrored={isError} className="h-full">
          <ChartCard className={getUsageCardClassName(diskUsageStatus)}>
            <ChartHeader align="start" className="min-h-[5.5rem]">
              <ChartMetric
                label="Disk"
                tooltip="Database, WAL, and system usage as a share of provisioned disk. The percentage uses the latest complete 10-minute sample from the last 7 days."
                value={formatUsagePercent(latestDiskUsage)}
                status={diskUsageStatus}
              />
              <div className="flex flex-wrap items-center gap-6">
                <ChartMetric
                  label="Database"
                  value={
                    latestDiskDataPoint === undefined
                      ? '—'
                      : formatBytes(latestDiskDataPoint.databaseBytes, 1)
                  }
                  align="end"
                />
                <ChartMetric
                  label="WAL"
                  value={
                    latestDiskDataPoint === undefined
                      ? '—'
                      : formatBytes(latestDiskDataPoint.walBytes, 1)
                  }
                  align="end"
                />
                <ChartMetric
                  label="System"
                  value={
                    latestDiskDataPoint === undefined
                      ? '—'
                      : formatBytes(latestDiskDataPoint.systemBytes, 1)
                  }
                  align="end"
                />
              </div>
            </ChartHeader>
            <ChartContent
              className="p-0"
              isEmpty={isDiskEmpty}
              loadingState={<ChartLoadingState className="h-48 border-x-0 border-b-0" />}
              errorState={
                <ChartEmptyState
                  className="h-48 border-x-0 border-b-0"
                  icon={<BarChart2Icon size={16} />}
                  title="Failed to load usage data"
                />
              }
              emptyState={
                <ChartEmptyState
                  className="h-48 border-x-0 border-b-0"
                  icon={<DatabaseIcon size={16} />}
                  title="No disk data"
                  description="Disk metrics may take a few minutes to appear."
                />
              }
            >
              <div className="h-48 px-card pb-4 pt-2">
                <UsageChartLine
                  bounds={usage?.bounds}
                  data={diskChartData}
                  dataKey="databaseUsagePercent"
                  dataKeys={['databaseUsagePercent', 'walUsagePercent', 'systemUsagePercent']}
                  config={DISK_CHART_CONFIG}
                />
              </div>
            </ChartContent>
          </ChartCard>
        </Chart>
      </div>
    </div>
  )
}

function UsageChartLine({
  bounds,
  ...props
}: Pick<ComponentProps<typeof ChartLine>, 'data' | 'dataKey' | 'dataKeys' | 'config'> & {
  bounds?: ReturnType<typeof getRollingWindow>
}) {
  const { ref } = useParams()
  const {
    getEntitlementNumericValue,
    isLoading: checkingRetention,
    isSuccess,
    isEntitlementUnlimited,
  } = useCheckEntitlements('log.retention_days')
  const formatDateTime = useFormatDateTime()
  const highlight = useChartHighlight(bounds)
  const { left, right, coordinates, popoverPosition } = highlight
  const start = left && popoverPosition ? dayjs(toChartTimestamp(left)) : undefined
  const end = right && popoverPosition ? dayjs(toChartTimestamp(right)) : undefined
  const days = getEntitlementNumericValue()
  const unknownRetention =
    IS_PLATFORM && (!isSuccess || (days == null && !isEntitlementUnlimited()))
  const outsideRetention = isStartOutsideRetention(start?.toISOString(), days)

  return (
    <div className="relative h-full">
      <ChartLine
        {...props}
        formatTimestamp={(time) => formatDateTime(time, DateTimeFormats.FULL)}
        isFullHeight
        showGrid
        showYAxis
        YAxisProps={PERCENTAGE_Y_AXIS_PROPS}
        chartHighlight={{
          ...highlight,
          coordinates: { left: coordinates.left?.toString(), right: coordinates.right?.toString() },
          onKeyboardSelect: (timestamp, x, y, nextLabel) => {
            const point = {
              activeLabel: timestamp,
              coordinates: timestamp,
              nextLabel,
              nextCoordinate: nextLabel,
              atEnd: nextLabel === undefined,
            }
            if (!highlight.isSelecting) highlight.handleMouseDown(point)
            else {
              highlight.handleMouseMove(point)
              highlight.handleMouseUp({ chartX: x, chartY: y })
            }
          },
          onKeyboardCancel: highlight.clearHighlight,
          clearHighlight: undefined,
        }}
      />
      {ref && start && end && end.isAfter(start) && (
        <ChartHighlightActions chartHighlight={highlight}>
          {checkingRetention ? (
            <DropdownMenuItem disabled>Checking report retention…</DropdownMenuItem>
          ) : unknownRetention ? (
            <DropdownMenuItem disabled>Report retention unavailable</DropdownMenuItem>
          ) : outsideRetention ? (
            <DropdownMenuItem disabled>Outside report retention</DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild>
              <Link
                to="/project/$ref/observability/database"
                params={{ ref }}
                search={{ its: start.toISOString(), ite: end.toISOString(), db: ref }}
              >
                <BarChart2Icon size={14} className="mr-1.5" />
                Go to reports
              </Link>
            </DropdownMenuItem>
          )}
        </ChartHighlightActions>
      )}
    </div>
  )
}
