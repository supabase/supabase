import type { UseQueryResult } from '@tanstack/react-query'
import {
  MetricCard,
  MetricCardContent,
  MetricCardHeader,
  MetricCardLabel,
  MetricCardValue,
} from 'ui-patterns/MetricCard'

import { parseInfrastructureMetrics } from './DatabaseInfrastructureSection.utils'
import { getPeakConnections } from './DatabaseReportSummary.utils'
import { DynamicLink } from '@/components/ui/DynamicLink'
import {
  type InfraMonitoringAttribute,
  type InfraMonitoringError,
  type InfraMonitoringMultiData,
} from '@/data/analytics/infra-monitoring-query'
import type { MaxConnectionsData, MaxConnectionsError } from '@/data/database/max-connections-query'

const METRICS = {
  connections: {
    label: 'Peak Connections',
    tooltip:
      'Highest concurrent database connections observed in the selected window, against the connection limit. Monitor to avoid connection exhaustion.',
    attributes: ['pg_stat_database_num_backends'],
  },
  disk: {
    label: 'Disk Usage',
    tooltip: 'Disk usage percentage of total disk space used',
    attributes: ['disk_fs_used_system', 'disk_fs_used_wal', 'pg_database_size', 'disk_fs_size'],
  },
  diskIo: {
    label: 'Disk IO balance',
    tooltip:
      'Average remaining disk IO burst balance in the selected window, using the lower of throughput and IOPS balances; 100% is full and 0% is exhausted.',
    attributes: ['disk_io_budget'],
  },
  ram: {
    label: 'Memory',
    tooltip: 'RAM usage percentage. Sustained high usage may indicate memory pressure',
    attributes: ['ram_usage'],
  },
  cpu: {
    label: 'CPU',
    tooltip: 'CPU usage percentage. High values may suggest CPU-intensive queries or workloads',
    attributes: ['avg_cpu_usage'],
  },
} satisfies Record<
  string,
  { label: string; tooltip: string; attributes: InfraMonitoringAttribute[] }
>

export const INFRASTRUCTURE_METRIC_ATTRIBUTES = Object.values(METRICS).flatMap(
  ({ attributes }) => attributes
)

type DatabaseInfrastructureMetricProps = {
  infraQuery: Pick<
    UseQueryResult<InfraMonitoringMultiData, InfraMonitoringError>,
    'data' | 'error' | 'isLoading'
  >
  metric: keyof typeof METRICS
  href: string
  maxConnectionsQuery: Pick<
    UseQueryResult<MaxConnectionsData, MaxConnectionsError>,
    'data' | 'error' | 'isLoading'
  >
}

export const DatabaseInfrastructureMetric = ({
  metric,
  href,
  maxConnectionsQuery,
  infraQuery,
}: DatabaseInfrastructureMetricProps) => {
  const { label, tooltip, attributes } = METRICS[metric]
  const isConnections = metric === 'connections'
  const isLoading = infraQuery.isLoading || (isConnections && maxConnectionsQuery.isLoading)
  const data = infraQuery.data
  const errors = data && 'errors' in data ? data.errors : undefined
  const metricError = attributes.map((attribute) => errors?.[attribute]).find(Boolean)
  const hasMissingSeries =
    data && 'series' in data && attributes.some((attribute) => !data.series[attribute])
  const error =
    infraQuery.error ??
    metricError ??
    (isConnections ? maxConnectionsQuery.error : null) ??
    (hasMissingSeries ? { message: 'Error loading data' } : null)

  let value: string | undefined = '--'
  if (data) {
    if (isConnections) {
      const peak = getPeakConnections(data)
      const max = maxConnectionsQuery.data?.maxConnections ?? 0
      if (peak === undefined) value = undefined
      else if (max > 0) value = `${peak}/${max}`
    } else {
      const metrics = parseInfrastructureMetrics(data)
      const current = metrics?.[metric].current
      if (current !== undefined) value = `${current.toFixed(0)}%`
    }
  }

  return (
    <DynamicLink href={href} className="block group">
      <MetricCard isLoading={isLoading}>
        <MetricCardHeader linkTooltip="Go to database report">
          <MetricCardLabel tooltip={tooltip}>{label}</MetricCardLabel>
        </MetricCardHeader>
        <MetricCardContent
          role={isConnections ? 'status' : undefined}
          aria-busy={isConnections ? isLoading : undefined}
        >
          {isLoading && <MetricCardValue />}
          {!isLoading && error && (
            <div className="text-xs text-foreground-light">Unable to load</div>
          )}
          {!isLoading && !error && value === undefined && (
            <div className="text-xs text-foreground-light">No data</div>
          )}
          {!isLoading && !error && value !== undefined && (
            <MetricCardValue>{value}</MetricCardValue>
          )}
        </MetricCardContent>
      </MetricCard>
    </DynamicLink>
  )
}
