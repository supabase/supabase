import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useParams } from 'common'
import { ArrowUpRightIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button, type ChartConfig } from 'ui'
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
  PageSection,
  PageSectionAside,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import type { ComputeInstance } from '../Compute.types'
import { parseComputeSize } from '../Compute.utils'
import { formatComputeRequests, getAverageVcpu, sumBy } from '../ComputeUsage.utils'
import { computeInstanceUsageQueryOptions } from '@/data/compute/compute-usage-query'

const USAGE_WINDOW_DAYS = 30
const DATE_TIME_FORMAT = 'MMM D, YYYY'

/** What was actually provisioned per day — the figure the quota counts. */
const CPU_CHART_CONFIG = {
  vcpuHours: { label: 'vCPU-hours', color: 'var(--primary-bright)' },
} satisfies ChartConfig

const MEMORY_CHART_CONFIG = {
  gbHours: { label: 'Memory', color: 'var(--primary-bright)' },
} satisfies ChartConfig

/** One decimal, or two below an hour, so sub-hour days do not all read as zero. */
const metricValue = (value: number) =>
  value.toLocaleString('en-US', { maximumFractionDigits: value < 1 ? 2 : 1 })

interface ComputeInstanceUsageSectionProps {
  instance: ComputeInstance
}

export const ComputeInstanceUsageSection = ({ instance }: ComputeInstanceUsageSectionProps) => {
  const { ref: projectRef } = useParams()

  const { data, isPending, isError } = useQuery(
    computeInstanceUsageQueryOptions({
      projectRef,
      name: instance.name,
      size: instance.size,
      instances: instance.declaredInstances,
      days: USAGE_WINDOW_DAYS,
    })
  )

  const points = data?.points ?? []

  const totalRunningHours = sumBy(points, (point) => point.runningHours)
  const totalVcpuHours = sumBy(points, (point) => point.vcpuHours)
  const totalGbHours = sumBy(points, (point) => point.gbHours)
  const totalRequests = sumBy(points, (point) => point.requests)
  const averageVcpu = getAverageVcpu(totalVcpuHours, totalRunningHours)
  const sizeVcpu = parseComputeSize(instance.size)?.vcpu ?? null

  const chartData = points.map((point) => ({
    timestamp: point.timestamp,
    vcpuHours: Number(point.vcpuHours.toFixed(2)),
    gbHours: Number(point.gbHours.toFixed(2)),
  }))

  // One deployment has one size, so the average reads against it: "0.63 of 1".
  const formatAverageVcpu = () => {
    if (averageVcpu === null) return '—'
    if (sizeVcpu === null) return averageVcpu.toFixed(2)
    return `${averageVcpu.toFixed(2)} of ${sizeVcpu}`
  }

  // Units live on the metric label and the axis, not repeated in the figure.
  const cpuMetrics = (
    <div className="flex flex-wrap gap-x-8 gap-y-4">
      <ChartMetric
        label="vCPU-hours"
        value={metricValue(totalVcpuHours)}
        tooltip="vCPU actually provisioned, summed over time. Instances idle at a quarter of their size and burst up under load, so this sits below runtime times size. This is what the quota counts."
      />
      <ChartMetric
        label="Avg vCPU"
        value={formatAverageVcpu()}
        tooltip="vCPU averaged while running, against this compute's size. Well below the size means instances spent most of their running time idle — which still bills."
      />
      <ChartMetric
        label="Running hours"
        value={metricValue(totalRunningHours)}
        tooltip="Hours this compute's instances were running, busy or idle, rather than suspended. An idle hour bills the same as a busy one."
      />
    </div>
  )

  const memoryMetrics = (
    <div className="flex flex-wrap gap-x-8 gap-y-4">
      <ChartMetric
        label="GB-hours"
        value={metricValue(totalGbHours)}
        tooltip="Memory actually provisioned, summed over time. It does not track vCPU at a fixed ratio — an idle instance keeps a 0.5 GB minimum — so it has its own quota and rate."
      />
      <ChartMetric
        label="Requests"
        value={formatComputeRequests(totalRequests)}
        tooltip="Requests handled across every instance of this compute."
      />
    </div>
  )

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle>Usage</PageSectionTitle>
          <PageSectionDescription>
            What this compute's instances consumed over the last {USAGE_WINDOW_DAYS} days. Figures
            are estimates while Compute is in alpha.
          </PageSectionDescription>
        </PageSectionSummary>
        {projectRef && (
          <PageSectionAside>
            <Button asChild iconRight={<ArrowUpRightIcon />}>
              {/*
                The link belongs here because this is where someone goes looking: these two
                cards answer "what did this deployment consume", and the next question is
                always "why", which is Observability's. It points at the section index rather
                than /observability/compute, which does not exist yet — the typed router
                rejects a route that has not been created, so the aspirational URL has to wait
                for the page.
              */}
              <Link to="/project/$ref/observability" params={{ ref: projectRef }}>
                View in Observability
              </Link>
            </Button>
          </PageSectionAside>
        )}
      </PageSectionMeta>
      <PageSectionContent>
        {/*
          Stacked rather than side by side. Edge Functions pairs these in two columns, but its
          charts carry a single series over short intervals; these carry a month of daily
          points, and two series on the CPU one, which a half-width column crushes.
        */}
        <div className="space-y-6">
          <UsageChartCard
            metrics={cpuMetrics}
            data={chartData}
            dataKey="vcpuHours"
            config={CPU_CHART_CONFIG}
            isLoading={isPending}
            isError={isError}
            subject="CPU usage"
          />
          <UsageChartCard
            metrics={memoryMetrics}
            data={chartData}
            dataKey="gbHours"
            config={MEMORY_CHART_CONFIG}
            isLoading={isPending}
            isError={isError}
            subject="memory usage"
          />
        </div>
      </PageSectionContent>
    </PageSection>
  )
}

interface UsageChartCardProps {
  metrics: ReactNode
  data: { timestamp: string }[]
  dataKey: string
  config: ChartConfig
  isLoading: boolean
  isError: boolean
  subject: string
}

const UsageChartCard = ({
  metrics,
  data,
  dataKey,
  config,
  isLoading,
  isError,
  subject,
}: UsageChartCardProps) => (
  <Chart isLoading={isLoading}>
    <ChartCard>
      <ChartHeader align="start">{metrics}</ChartHeader>
      <ChartContent
        isEmpty={isError || data.length === 0}
        loadingState={<ChartLoadingState />}
        emptyState={
          <ChartEmptyState
            title={isError ? `Unable to load ${subject}` : 'No data to show'}
            description={
              isError ? undefined : 'Usage appears once the instance starts serving requests'
            }
          />
        }
      >
        <div className="h-40">
          <ChartLine
            data={data}
            dataKey={dataKey}
            DateTimeFormat={DATE_TIME_FORMAT}
            isFullHeight
            showYAxis
            config={config}
            YAxisProps={{
              // Bare numbers: the metric label above the chart already names the unit, and
              // repeating it on every tick costs width the plot needs more.
              tickFormatter: (value: number) => metricValue(value),
              width: 40,
            }}
          />
        </div>
      </ChartContent>
    </ChartCard>
  </Chart>
)
