import { Link } from '@tanstack/react-router'
import {
  MetricCard,
  MetricCardContent,
  MetricCardHeader,
  MetricCardLabel,
  MetricCardValue,
} from 'ui-patterns/MetricCard'

import { QUERY_HIT_RATE_SQL } from '@/components/interfaces/Reports/Reports.constants'
import useDbQuery from '@/hooks/analytics/useDbQuery'
import { useTrack } from '@/lib/telemetry/track'
import { useDatabaseSelectorStateSnapshot } from '@/state/database-selector'

function formatRatio(raw: unknown) {
  const ratio = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw
  if (typeof ratio !== 'number' || !Number.isFinite(ratio) || ratio < 0 || ratio > 1)
    return 'No data'
  return `${(ratio * 100).toFixed(2)}%`
}

export function HitRateCards({ projectRef }: { projectRef?: string }) {
  const track = useTrack()
  const { setSelectedDatabaseId } = useDatabaseSelectorStateSnapshot()
  const { data, error, isLoading, isRefetching } = useDbQuery({
    databaseScope: 'primary',
    sql: QUERY_HIT_RATE_SQL,
    sqlOrigin: 'studio',
    queryName: 'cache-hit-rates',
  })

  return (['table', 'index'] as const).map((kind) => {
    const label = kind === 'table' ? 'Table hit rate' : 'Index hit rate'
    const row = Array.isArray(data)
      ? data.find((row) => row?.name === `${kind} hit rate`)
      : undefined
    return (
      <Link
        key={kind}
        to="/project/$ref/observability/query-performance"
        params={{ ref: projectRef ?? '_' }}
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
            setSelectedDatabaseId(projectRef)
          }
          track(`observability_${kind}_hit_rate_card_clicked`)
        }}
        className="block group"
      >
        <MetricCard isLoading={isLoading}>
          <MetricCardHeader linkTooltip="Go to query performance">
            <MetricCardLabel
              tooltip={`Share of ${kind} block reads served from the Postgres buffer cache. Based on cumulative statistics from the primary database.`}
            >
              {label}
            </MetricCardLabel>
          </MetricCardHeader>
          <MetricCardContent
            role="status"
            aria-label={label}
            aria-live="polite"
            aria-atomic="true"
            aria-busy={isLoading || isRefetching}
          >
            <span className="sr-only">{label}</span>
            <MetricCardValue>{error ? 'Unable to load' : formatRatio(row?.ratio)}</MetricCardValue>
          </MetricCardContent>
        </MetricCard>
      </Link>
    )
  })
}
