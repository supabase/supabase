import {
  MetricCard,
  MetricCardContent,
  MetricCardHeader,
  MetricCardLabel,
  MetricCardValue,
} from 'ui-patterns/MetricCard'

import { getDatabaseReportSummary, SUMMARY_ATTRIBUTES } from './DatabaseReportSummary.utils'
import type { InfraMonitoringResponse } from '@/data/analytics/infra-monitoring-query'

const METRICS = {
  cpu: {
    label: 'Average CPU usage',
    tooltip: 'Average CPU usage during the selected time range.',
  },
  memory: {
    label: 'Average RAM used',
    tooltip: 'Average RAM in use as a share of total RAM, excluding cache, buffers, and swap.',
  },
  disk: {
    label: 'Average disk usage',
    tooltip:
      'Average space used by the system, write-ahead logs, and database as a share of disk capacity.',
  },
  connections: {
    label: 'Peak database connections',
    tooltip: 'Highest database connection count observed during the selected time range.',
  },
} as const

function formatMetricValue(metric: keyof typeof METRICS, value: number) {
  return metric === 'connections' ? value.toLocaleString() : `${value.toFixed(0)}%`
}

export function DatabaseReportSummary({
  data,
  isLoading,
  isError,
  includeUndoLogSize = false,
}: {
  data: InfraMonitoringResponse | undefined
  isLoading: boolean
  isError: boolean
  includeUndoLogSize?: boolean
}) {
  const values = getDatabaseReportSummary(data, includeUndoLogSize)
  const metrics = ['cpu', 'memory', 'disk', 'connections'] as const

  const errors = data && 'errors' in data ? data.errors : undefined
  return (
    <section aria-labelledby="database-report-summary" className="flex flex-col gap-2">
      <h2 id="database-report-summary" className="text-sm text-foreground-light">
        Selected time range summary
      </h2>
      <div
        aria-live="polite"
        aria-atomic="true"
        aria-busy={isLoading}
        className="grid grid-cols-2 gap-2 @6xl:grid-cols-4"
      >
        {metrics.map((metric) => {
          const value = values[metric]
          const { label } = METRICS[metric]
          const tooltip =
            metric === 'disk' && includeUndoLogSize
              ? 'Average space used by the system, write-ahead logs, database, and undo logs as a share of disk capacity.'
              : METRICS[metric].tooltip
          const formattedValue = value !== undefined && formatMetricValue(metric, value)
          const hasUndoError =
            metric === 'disk' && includeUndoLogSize && !!errors?.orioledb_undo_size
          const hasError =
            isError ||
            hasUndoError ||
            SUMMARY_ATTRIBUTES[metric].some((attribute) => !!errors?.[attribute])
          const canShowValue = !hasError && value !== undefined

          return (
            <MetricCard key={metric} role="group" aria-label={label} isLoading={isLoading}>
              <MetricCardHeader>
                <MetricCardLabel tooltip={tooltip}>{label}</MetricCardLabel>
              </MetricCardHeader>
              <MetricCardContent>
                {(isLoading || canShowValue) && <MetricCardValue>{formattedValue}</MetricCardValue>}
                {!isLoading && !canShowValue && (
                  <p className="text-sm text-foreground-light">
                    {hasError ? 'Unable to load' : 'No data'}
                  </p>
                )}
              </MetricCardContent>
            </MetricCard>
          )
        })}
      </div>
    </section>
  )
}
