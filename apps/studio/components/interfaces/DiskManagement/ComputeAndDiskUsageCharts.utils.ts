import type { InfraMonitoringResponse } from '@/data/analytics/infra-monitoring-query'

export type UsageMetricStatus = 'default' | 'warning' | 'negative'

export type ComputeUsageChartDatum = {
  timestamp: string
  maxCpuUsage: number
  ramUsage: number
  diskIoBalance?: number
}

export type DiskUsageChartDatum = {
  timestamp: string
  databaseBytes: number
  walBytes: number
  systemBytes: number
  diskSizeBytes: number
  databaseUsagePercent: number
  walUsagePercent: number
  systemUsagePercent: number
}

/** Coerces an API value (string | number | undefined) into a finite number, defaulting to 0. */
export const toNumber = (value: string | number | undefined) => {
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : 0
}

function readDiskBytes(value: string | undefined) {
  if (!value?.trim()) return undefined
  const bytes = Number(value)
  return Number.isFinite(bytes) && bytes >= 0 ? bytes : undefined
}

/** Constrains a percentage to the [0, 100] range so charts never overflow their axis. */
export const clampPercentage = (value: number) => Math.min(Math.max(value, 0), 100)

export const formatUsagePercent = (value: number | undefined) =>
  value === undefined ? '—' : `${value.toFixed(0)}%`

export const getUsageMetricStatus = (value: number | undefined): UsageMetricStatus => {
  if (value === undefined) return 'default'
  if (value >= 90) return 'negative'
  if (value >= 75) return 'warning'
  return 'default'
}

export const getWorstUsageMetricStatus = (
  ...values: Array<number | undefined>
): UsageMetricStatus => {
  const statuses = values.map(getUsageMetricStatus)
  if (statuses.includes('negative')) return 'negative'
  if (statuses.includes('warning')) return 'warning'
  return 'default'
}

/** Returns the highest numeric value for a given key across all data points, or undefined when empty. */
export const getPeakChartValue = <T extends Record<string, unknown>>(
  data: T[],
  dataKey: keyof T
): number | undefined => {
  const values = data
    .map((point) => point[dataKey] as unknown)
    .filter((value): value is number => typeof value === 'number')

  if (values.length === 0) return undefined

  return Math.max(...values)
}

/**
 * Transforms a raw infra-monitoring response into the compute and disk chart series.
 * A disk percentage requires capacity and all three usage readings from the same sample.
 */
export const buildUsageChartData = (
  usageData: InfraMonitoringResponse | undefined
): { computeChartData: ComputeUsageChartDatum[]; diskChartData: DiskUsageChartDatum[] } => {
  if (!usageData || !('series' in usageData)) {
    return { computeChartData: [], diskChartData: [] }
  }

  const computeChartData = usageData.data.map((point) => {
    const datum: ComputeUsageChartDatum = {
      timestamp: point.period_start,
      maxCpuUsage: clampPercentage(toNumber(point.values.max_cpu_usage)),
      ramUsage: clampPercentage(toNumber(point.values.ram_usage)),
    }
    const balance = point.values.disk_io_budget
    const parsedBalance = balance?.trim() ? Number(balance) : undefined
    if (parsedBalance !== undefined && Number.isFinite(parsedBalance)) {
      datum.diskIoBalance = clampPercentage(parsedBalance)
    }
    return datum
  })

  const diskChartData = usageData.data.flatMap((point) => {
    const databaseBytes = readDiskBytes(point.values.pg_database_size)
    const walBytes = readDiskBytes(point.values.disk_fs_used_wal)
    const systemBytes = readDiskBytes(point.values.disk_fs_used_system)
    const totalBytes = readDiskBytes(point.values.disk_fs_size)
    if (
      databaseBytes === undefined ||
      walBytes === undefined ||
      systemBytes === undefined ||
      !totalBytes
    )
      return []

    return {
      timestamp: point.period_start,
      databaseBytes,
      walBytes,
      systemBytes,
      diskSizeBytes: totalBytes,
      databaseUsagePercent: clampPercentage((databaseBytes / totalBytes) * 100),
      walUsagePercent: clampPercentage((walBytes / totalBytes) * 100),
      systemUsagePercent: clampPercentage((systemBytes / totalBytes) * 100),
    }
  })

  return { computeChartData, diskChartData }
}

/** Derives peak compute values and the worst-case status for metrics supported by the instance. */
export const getComputeUsageSummary = (
  data: ComputeUsageChartDatum[],
  includeDiskIo: boolean = true
) => {
  const peakCpuUsage = getPeakChartValue(data, 'maxCpuUsage')
  const peakMemoryUsage = getPeakChartValue(data, 'ramUsage')
  const balances = data.flatMap(({ diskIoBalance }) =>
    diskIoBalance === undefined ? [] : [diskIoBalance]
  )
  const minDiskIoBalance = balances.length > 0 ? Math.min(...balances) : undefined
  const peakDiskIoConsumption = minDiskIoBalance === undefined ? undefined : 100 - minDiskIoBalance

  const supportedPeaks = [
    peakCpuUsage,
    peakMemoryUsage,
    ...(includeDiskIo ? [peakDiskIoConsumption] : []),
  ]
  const peaks = supportedPeaks.filter((value): value is number => value !== undefined)
  const peakComputeUsage = peaks.length > 0 ? Math.max(...peaks) : undefined

  return {
    peakCpuUsage,
    peakMemoryUsage,
    minDiskIoBalance,
    diskIoStatus: getUsageMetricStatus(peakDiskIoConsumption),
    peakComputeUsage,
    status: getWorstUsageMetricStatus(...supportedPeaks),
  }
}

/** Derives the latest used/total bytes, overall usage percentage, and status for the disk card. */
export const getDiskUsageSummary = (data: DiskUsageChartDatum[]) => {
  const latestDataPoint = data[data.length - 1]

  const usedBytes =
    (latestDataPoint?.databaseBytes ?? 0) +
    (latestDataPoint?.walBytes ?? 0) +
    (latestDataPoint?.systemBytes ?? 0)
  const sizeBytes = latestDataPoint?.diskSizeBytes ?? 0
  const usagePercent = sizeBytes > 0 ? clampPercentage((usedBytes / sizeBytes) * 100) : undefined

  return {
    latestDataPoint,
    usedBytes,
    sizeBytes,
    usagePercent,
    status: getUsageMetricStatus(usagePercent),
  }
}
