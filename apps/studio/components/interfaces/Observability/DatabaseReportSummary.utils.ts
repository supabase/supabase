import type {
  InfraMonitoringAttribute,
  InfraMonitoringMultiResponse,
  InfraMonitoringResponse,
} from '@/data/analytics/infra-monitoring-query'

export const SUMMARY_ATTRIBUTES = {
  cpu: ['avg_cpu_usage'],
  memory: ['ram_usage_used', 'ram_usage_total'],
  disk: ['disk_fs_used_system', 'disk_fs_used_wal', 'pg_database_size', 'disk_fs_size'],
  connections: ['pg_stat_database_num_backends'],
} satisfies Record<string, InfraMonitoringAttribute[]>

export const DATABASE_REPORT_SUMMARY_ATTRIBUTES = Object.values(SUMMARY_ATTRIBUTES).flat()

type DatabaseReportSummaryMetrics = {
  cpu: number | undefined
  memory: number | undefined
  disk: number | undefined
  connections: number | undefined
}

function readNumber(value: string | number | undefined) {
  if (value == null || String(value).trim() === '') return undefined

  const result = Number(value)
  return Number.isFinite(result) && result >= 0 ? result : undefined
}

function percentage(used: number | undefined, total: number | undefined) {
  if (used === undefined || total === undefined || total === 0) return undefined

  return (used / total) * 100
}

function getSamples(
  data: Readonly<InfraMonitoringMultiResponse>,
  attribute: InfraMonitoringAttribute
) {
  if (data.errors?.[attribute]) return []

  return data.data.flatMap(({ values }) => {
    const value = readNumber(values[attribute])
    return value === undefined ? [] : [value]
  })
}

export function getPeakConnections(data: Readonly<InfraMonitoringResponse>) {
  if (!('series' in data)) return undefined

  const connections = getSamples(data, 'pg_stat_database_num_backends')
  return connections.length > 0
    ? Math.round(connections.reduce((peak, current) => Math.max(peak, current), 0))
    : undefined
}

export function getDatabaseReportSummary(
  data: InfraMonitoringResponse | undefined,
  includeUndoLogSize = false
): DatabaseReportSummaryMetrics {
  if (!data || !('series' in data)) {
    return { cpu: undefined, memory: undefined, disk: undefined, connections: undefined }
  }

  // The aggregate can be zero even when there were no samples in the selected range.
  const getAverage = (attribute: InfraMonitoringAttribute) =>
    getSamples(data, attribute).length > 0
      ? readNumber(data.series[attribute]?.totalAverage)
      : undefined

  const system = getAverage('disk_fs_used_system')
  const wal = getAverage('disk_fs_used_wal')
  const database = getAverage('pg_database_size')
  const diskSamples = data.data.filter(
    ({ values }) => readNumber(values.disk_fs_used_system) !== undefined
  )
  const undoTotal = includeUndoLogSize
    ? diskSamples.reduce(
        (total, { values }) => total + (readNumber(values.orioledb_undo_size) ?? 0),
        0
      )
    : 0
  const hasUndoError = includeUndoLogSize && !!data.errors?.orioledb_undo_size
  const undoUsed = hasUndoError ? undefined : undoTotal / (diskSamples.length || 1)
  const diskUsed =
    system !== undefined && wal !== undefined && database !== undefined && undoUsed !== undefined
      ? system + wal + database + undoUsed
      : undefined

  return {
    cpu: getAverage('avg_cpu_usage'),
    memory: percentage(getAverage('ram_usage_used'), getAverage('ram_usage_total')),
    disk: percentage(diskUsed, getAverage('disk_fs_size')),
    connections: getPeakConnections(data),
  }
}
