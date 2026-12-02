export interface HourlyUsageMetric {
  /** The unit as it reads after a figure, e.g. "vCPU-hrs". */
  unit: string
  used: number
  /** `null` when the plan includes no fixed amount of this metric. */
  included: number | null
}

export type HourlyUsageStatus = 'within' | 'approaching' | 'over'

const hasAllowance = (
  metric: HourlyUsageMetric
): metric is HourlyUsageMetric & { included: number } =>
  metric.included !== null && metric.included > 0

/** Metrics past their own allowance. Each is judged separately: one can be over alone. */
export const getOverrunMetrics = (metrics: HourlyUsageMetric[]) =>
  metrics.filter(hasAllowance).filter((metric) => metric.used > metric.included)

/** The worst state across metrics, since any one of them over is enough to bill or stop. */
export const getHourlyUsageStatus = (
  metrics: HourlyUsageMetric[],
  warningThreshold: number
): HourlyUsageStatus => {
  if (getOverrunMetrics(metrics).length > 0) return 'over'

  const isApproaching = metrics
    .filter(hasAllowance)
    .some((metric) => metric.used / metric.included >= warningThreshold)

  return isApproaching ? 'approaching' : 'within'
}

/**
 * How many times the allowance has been used, to one decimal. Past 100% a bar can only say
 * "full", so the multiple carries how far over it went.
 */
export const formatUsageMultiple = (used: number, included: number) =>
  `${(used / included).toFixed(1)}×`
