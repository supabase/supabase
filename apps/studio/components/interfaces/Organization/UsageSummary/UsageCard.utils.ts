import dayjs from 'dayjs'

import {
  formatCost,
  formatDay,
  formatMeterValue,
  formatPercent,
  getLineLabel,
  getQuotaStatus,
  NEAR_QUOTA,
  type QuotaStatus,
} from './UsageSummary.utils'
import { isLevelMeter, isSummedMeter } from '@/data/usage-insights/meter-catalog.utils'
import type {
  MeterCatalogEntry,
  UsageSummary,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * - `pace`: the day's usage against the even share of the quota (Free plans),
 * - `running`: the usage of the cycle so far against the quota (paid plans).
 */
export type UsageCardMode = 'pace' | 'running'

export interface UsageCardRow {
  t: string
  value: number
  /** The line the bars are read against: the even daily pace, or the quota. `null` without a quota. */
  reference: number | null
  status: QuotaStatus | null
}

export interface UsageCardBadge {
  label: string
  status: Exclude<QuotaStatus, 'within'>
}

export interface UsageCardModel {
  title: string
  value: string
  quotaLabel: string | null
  rows: UsageCardRow[]
  /** Days a billing cycle starts on, inside the range. */
  cycleStarts: string[]
  badge: UsageCardBadge | null
  footer: { left: string; right: string | null }
  referenceLabel: string | null
}

function getCycleDays(summary: Pick<UsageSummary, 'cycles'>, time: string) {
  const t = Date.parse(time)
  const cycle =
    summary.cycles.find((entry) => Date.parse(entry.start) <= t && t < Date.parse(entry.end)) ??
    summary.cycles.at(-1)
  return cycle
    ? Math.max(1, Math.round((Date.parse(cycle.end) - Date.parse(cycle.start)) / DAY_MS))
    : 30
}

/** The first day of a cycle in which the running total reached the quota. */
function getUsedUpDay(line: UsageSummaryLine) {
  const amount = line.quota?.amount ?? 0
  if (amount <= 0) return null
  return line.days.find((day) => day.cumulative >= amount)?.t ?? null
}

/** "5.2 GB a day". */
const formatPerDay = (value: number, meter: MeterCatalogEntry) =>
  `${formatMeterValue(value, meter)} a day`

function getUsageStatus(share: number): QuotaStatus {
  return getQuotaStatus({ used: share }) ?? 'within'
}

export function getUsageCardModel(
  line: UsageSummaryLine,
  meter: MeterCatalogEntry,
  summary: Pick<UsageSummary, 'cycles'>,
  mode: UsageCardMode
): UsageCardModel {
  const quota = line.quota?.amount ?? 0
  const isSummed = isSummedMeter(meter)
  const isLevel = isLevelMeter(meter)
  const isPace = mode === 'pace' && isSummed

  const rows = line.days.map((day): UsageCardRow => {
    const value = isLevel || isPace ? day.usage : day.cumulative
    const reference = quota > 0 ? (isPace ? quota / getCycleDays(summary, day.t) : quota) : null
    let status: QuotaStatus | null = null
    if (quota > 0) {
      status = isPace
        ? day.cumulative >= quota
          ? 'over'
          : day.usage > (reference ?? 0)
            ? 'near'
            : 'within'
        : getUsageStatus(value / quota)
    }
    return { t: day.t, value, reference, status }
  })

  const cycleStarts = summary.cycles
    .slice(1)
    .map((cycle) => cycle.start)
    .filter((start) => rows.some((row) => row.t === dayjs.utc(start).toISOString()))

  const cycleShare = line.quota?.used ?? 0
  const peakShare = quota > 0 ? Math.max(0, ...rows.map((row) => row.value)) / quota : 0
  const isOver = (line.quota?.used ?? 0) > 1
  let badge: UsageCardBadge | null = null
  if (quota > 0) {
    if (isPace) {
      const above = rows.filter((row) => row.value > (row.reference ?? Infinity)).length
      if (above > 0) {
        badge = {
          label: `Above pace ${above} of ${rows.length} days`,
          status: isOver ? 'over' : 'near',
        }
      }
    } else if (isSummed) {
      if (cycleShare >= NEAR_QUOTA) {
        badge = {
          label: `${formatPercent(cycleShare)} · ${isOver ? 'over' : 'near'} quota`,
          status: isOver ? 'over' : 'near',
        }
      }
    } else if (peakShare >= NEAR_QUOTA) {
      badge = {
        label: `Peak ${formatPercent(peakShare)} · ${peakShare > 1 ? 'over' : 'near'} quota`,
        status: peakShare > 1 ? 'over' : 'near',
      }
    }
  }

  const averagePerDay =
    rows.length > 0 ? line.days.reduce((s, d) => s + d.usage, 0) / rows.length : 0
  const usedUp = getUsedUpDay(line)
  const cost = line.cost !== null ? `Est. cost ${formatCost(line.cost)}` : null
  let left: string
  if (isPace && quota > 0) {
    left = `avg ${formatPerDay(averagePerDay, meter)}`
  } else if (isSummed && quota > 0) {
    left = usedUp ? `Quota used up ${formatDay(usedUp)}` : 'Within quota'
  } else {
    left = line.quota_note ?? (quota > 0 ? 'Within quota' : 'No included quota')
  }
  const right =
    isPace && quota > 0
      ? `even pace ${formatPerDay(quota / getCycleDays(summary, rows.at(-1)?.t ?? ''), meter)}`
      : cost

  return {
    title: getLineLabel(line, meter),
    value: formatMeterValue(line.value, meter),
    quotaLabel: quota > 0 ? `of ${formatMeterValue(quota, meter)}` : null,
    rows,
    cycleStarts,
    badge,
    footer: { left, right },
    referenceLabel: quota > 0 ? (isPace ? 'Even pace' : 'Quota') : null,
  }
}

/** Free plans list what's over or near its quota first. Paid plans what costs the most. */
export function sortUsageLines(lines: UsageSummaryLine[], mode: UsageCardMode) {
  return lines
    .filter((line) => line.days.length > 0 && (line.value > 0 || line.quota !== null))
    .sort((a, b) =>
      mode === 'running'
        ? (b.cost ?? 0) - (a.cost ?? 0) || (b.quota?.used ?? 0) - (a.quota?.used ?? 0)
        : (b.quota?.used ?? 0) - (a.quota?.used ?? 0)
    )
}
