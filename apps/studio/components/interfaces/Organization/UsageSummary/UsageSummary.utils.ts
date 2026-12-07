import dayjs from 'dayjs'

import { getUsageMeterUrl } from '../UsageMeter/UsageMeter.params'
import {
  formatUsageValue,
  getMeterNameInSentence,
  getVariantName,
} from '../UsageMeter/UsageMeter.utils'
import { CATEGORICAL_COLORS } from '../UsageMeter/UsageMeterChart.utils'
import {
  getBreakdownKeyLabel,
  getServiceGroup,
  getSkuLabel,
  isLevelMeter,
} from '@/data/usage-insights/meter-catalog.utils'
import type {
  MeterCatalog,
  MeterCatalogEntry,
  UsageCycle,
  UsagePlanId,
  UsageQuota,
  UsageSummary,
  UsageSummaryCredit,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'
import { formatCurrency } from '@/lib/helpers'

const DAY_MS = 24 * 60 * 60 * 1000

/** Share of a quota from which a line counts as near its quota. */
export const NEAR_QUOTA = 0.8

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export const isFreePlan = (planId: UsagePlanId) => planId === 'free'

/** Only Pro has a spend cap. When it's on, usage over quota isn't charged. */
export const isSpendCapOn = (planId: UsagePlanId, isUsageBillingEnabled: boolean) =>
  planId === 'pro' && !isUsageBillingEnabled

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------

export const formatCost = (amount: number) => formatCurrency(amount) ?? ''

/**
 * A meter value in its catalog `display_unit`. Millions are abbreviated (`3.41M invocations`) so
 * large counts fit in a table cell; smaller values stay exact (`38,214 users`).
 */
export function formatMeterValue(
  value: number,
  meter: Pick<MeterCatalogEntry, 'display_unit' | 'display_divisor'>
) {
  const display = value / meter.display_divisor
  if (Math.abs(display) < 1_000_000) return formatUsageValue(value, meter)
  const number = new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(display)
  return `${number} ${meter.display_unit}`
}

/** `0.8412` → `84%`. */
export const formatPercent = (share: number) => `${Math.round(share * 100)}%`

export const formatDay = (time: string) => dayjs.utc(time).format('D MMM')

export const formatCycle = ({ start, end }: Pick<UsageCycle, 'start' | 'end'>) =>
  `${formatDay(start)} – ${formatDay(end)}`

const pluralize = (count: number, singular: string) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? singular : `${singular}s`}`

/** Lowercases a label for use mid-sentence, unless it's an acronym or a product name. */
function toSentenceFragment(label: string) {
  return getMeterNameInSentence({ display_name: label })
}

// ---------------------------------------------------------------------------
// Cycles
// ---------------------------------------------------------------------------

/** "Day 16 of 30": the day of the cycle the watermark falls in. */
export function getCycleProgress(cycle: Pick<UsageCycle, 'start' | 'end'>, dataThrough: string) {
  const start = Date.parse(cycle.start)
  const end = Date.parse(cycle.end)
  const days = Math.round((end - start) / DAY_MS)
  const through = Math.min(end, Date.parse(dataThrough))
  const day = Math.min(days, Math.max(1, Math.ceil((through - start) / DAY_MS)))
  return { day, days }
}

/**
 * How far into the cycle the watermark is, from 0 to 1. Drawn as the cycle's progress bar and
 * as the tick on each quota bar.
 */
export function getCycleElapsed(cycle: Pick<UsageCycle, 'start' | 'end'>, dataThrough: string) {
  const start = Date.parse(cycle.start)
  const end = Date.parse(cycle.end)
  if (end <= start) return 1
  return Math.min(1, Math.max(0, (Date.parse(dataThrough) - start) / (end - start)))
}

/** Billing cycles the usage summary can read: the current one and up to 12 before it. */
export const MAX_CYCLE_OFFSET = 12

/**
 * The cycles to choose from, newest first, so a cycle's index is its offset. Cycles are monthly, so
 * earlier ones are the current cycle shifted back by whole months.
 */
export function getUsageCycles(current: Pick<UsageCycle, 'start' | 'end'>): UsageCycle[] {
  const shift = (time: string, months: number) =>
    dayjs.utc(time).subtract(months, 'month').toISOString()
  return Array.from({ length: MAX_CYCLE_OFFSET + 1 }, (_, offset) => ({
    start: shift(current.start, offset),
    end: offset === 0 ? current.end : shift(current.start, offset - 1),
    is_current: offset === 0,
  }))
}

/** The project of each `project`-scoped quota, named once its name is known. */
export function withQuotaProjects(
  summary: UsageSummary,
  names: Record<string, string>
): UsageSummary {
  return {
    ...summary,
    lines: summary.lines.map((line) => {
      const ref = line.quota?.scope === 'project' ? line.quota.project_ref : null
      if (!ref || !line.quota) return line
      return {
        ...line,
        projects: [
          {
            ref,
            name: names[ref] ?? ref,
            share: 1,
            value: line.value,
            quota_used: line.quota.used,
          },
        ],
      }
    }),
  }
}

/** "+ $25 plan fee on invoice". */
export const getPlanFeeNote = (plan: Pick<UsageSummary['plan'], 'fee_label'>) =>
  plan.fee_label ? `+ ${plan.fee_label} plan fee on invoice` : '+ plan fee on invoice'

/** Every read stops at the watermark, including the end of a meter page link. */
export const getReadEnd = (summary: Pick<UsageSummary, 'cycle' | 'data_through'>) =>
  new Date(Math.min(Date.parse(summary.cycle.end), Date.parse(summary.data_through))).toISOString()

// ---------------------------------------------------------------------------
// Quotas
// ---------------------------------------------------------------------------

export type QuotaStatus = 'over' | 'near' | 'within'

export function getQuotaStatus(quota: Pick<UsageQuota, 'used'> | null): QuotaStatus | null {
  if (!quota) return null
  if (quota.used > 1) return 'over'
  if (quota.used >= NEAR_QUOTA) return 'near'
  return 'within'
}

export const QUOTA_STATUS_LABELS: Record<QuotaStatus, string> = {
  over: 'Over quota',
  near: 'Near quota',
  within: 'Within quota',
}

/** "165% of 250 GB". */
export const formatQuotaUse = (
  quota: Pick<UsageQuota, 'used' | 'amount'>,
  meter: MeterCatalogEntry
) => `${formatPercent(quota.used)} of ${formatMeterValue(quota.amount, meter)}`

// ---------------------------------------------------------------------------
// Line items
// ---------------------------------------------------------------------------

export const getLineKey = (line: Pick<UsageSummaryLine, 'meter' | 'sku'>) =>
  `${line.meter}:${line.sku ?? '*'}`

/** "Uncached egress". Meters with a single SKU need no qualifier. */
export function getLineLabel(line: Pick<UsageSummaryLine, 'sku'>, meter: MeterCatalogEntry) {
  return line.sku ? getVariantName(meter, line.sku) : meter.display_name
}

/**
 * Context under a line item's name:
 * - lines covering several variants: "4 projects · Micro, Small, Large",
 * - lines dominated by one breakdown key: "Mostly storage egress · storefront-prod",
 * - otherwise the largest project: "storefront-prod 46% · 4 more projects".
 */
export function getLineContext(line: UsageSummaryLine, meter: MeterCatalogEntry) {
  const [topProject] = line.projects
  const projects = pluralize(line.project_count, 'project')

  if (line.sku === null && line.skus_in_use.length > 0) {
    const variants = line.skus_in_use.map((sku) => getSkuLabel(meter, sku)).join(', ')
    return `${projects} · ${variants}`
  }

  if (meter.breakdown && line.top_breakdown && line.top_breakdown.share >= 0.5) {
    const key = toSentenceFragment(getBreakdownKeyLabel(meter.breakdown, line.top_breakdown.key))
    const mostly = `Mostly ${key} ${getMeterNameInSentence(meter)}`
    return topProject ? `${mostly} · ${topProject.name}` : mostly
  }

  if (!topProject) return projects
  if (line.project_count <= 1) return topProject.name
  const others = pluralize(line.project_count - 1, 'more project')
  return `${topProject.name} ${formatPercent(topProject.share)} · ${others}`
}

/** What the usage value is, for meters that don't report a running total. */
export function getUsageQualifier(meter: MeterCatalogEntry) {
  if (isLevelMeter(meter)) return 'current'
  if (meter.kind === 'gauge_max') return 'peak'
  if (meter.kind === 'gauge_last') return 'latest'
  return null
}

/** Over or near its quota. */
export const isLineOverOrNear = (line: Pick<UsageSummaryLine, 'quota'>) => {
  const status = getQuotaStatus(line.quota)
  return status === 'over' || status === 'near'
}

/** Paid plans: the line has something to act on, as it's over or near its quota, or it costs. */
export const isLineOverNearOrCharged = (line: UsageSummaryLine) =>
  isLineOverOrNear(line) || (line.cost ?? 0) > 0

export const getLineMeterUrl = (
  slug: string,
  line: Pick<UsageSummaryLine, 'meter' | 'sku'>,
  summary: Pick<UsageSummary, 'cycle' | 'data_through'>,
  projectRefs: string[] = []
) =>
  getUsageMeterUrl(slug, line.meter, {
    sku: line.sku && line.sku !== 'default' ? [line.sku] : [],
    from: summary.cycle.start,
    to: getReadEnd(summary),
    project: projectRefs,
  })

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

export interface ServiceGroup {
  key: string
  label: string
  color: string
  lines: UsageSummaryLine[]
  credits: UsageSummaryCredit[]
  /** Line costs before credits. */
  cost: number
  /** After the group's credits. */
  subtotal: number
}

const sumOf = (values: number[]) => values.reduce((total, value) => total + value, 0)

/**
 * Lines grouped by service, highest subtotal first. Colors follow each service's cost before
 * credits, the order the daily cost chart uses when grouped by service, so both match.
 */
export function getServiceGroups(
  lines: UsageSummaryLine[],
  credits: UsageSummaryCredit[],
  catalog: MeterCatalog
): ServiceGroup[] {
  const groups = new Map<string, ServiceGroup>()
  for (const line of lines) {
    const meter = catalog[line.meter]
    if (!meter) continue
    const { key, label } = getServiceGroup(meter)
    const group = groups.get(key) ?? {
      key,
      label,
      color: '',
      lines: [],
      credits: [],
      cost: 0,
      subtotal: 0,
    }
    group.lines.push(line)
    group.cost += line.cost ?? 0
    groups.set(key, group)
  }
  for (const credit of credits) {
    groups.get(credit.service)?.credits.push(credit)
  }

  const byCost = [...groups.values()].sort(
    (a, b) => b.cost - a.cost || a.label.localeCompare(b.label)
  )
  byCost.forEach((group, idx) => {
    group.color = CATEGORICAL_COLORS[idx % CATEGORICAL_COLORS.length]
    group.subtotal = group.cost + sumOf(group.credits.map((credit) => credit.amount))
    group.lines.sort(
      (a, b) => (b.cost ?? 0) - (a.cost ?? 0) || (b.quota?.used ?? 0) - (a.quota?.used ?? 0)
    )
  })
  return byCost.slice().sort((a, b) => b.subtotal - a.subtotal || a.label.localeCompare(b.label))
}

// ---------------------------------------------------------------------------
// Free plan quotas
// ---------------------------------------------------------------------------

export interface QuotaStatusGroup {
  status: QuotaStatus
  label: string
  lines: UsageSummaryLine[]
}

export const QUOTA_GROUP_LABELS: Record<QuotaStatus, string> = {
  over: 'Over quota',
  near: 'Close to quota (80% or more)',
  within: 'Within quota',
}

/** Quota lines grouped by status (over, close, within), each sorted by share used, highest first. */
export function getQuotaStatusGroups(
  lines: UsageSummaryLine[],
  catalog: MeterCatalog
): QuotaStatusGroup[] {
  const statuses: QuotaStatus[] = ['over', 'near', 'within']
  return statuses.map((status) => ({
    status,
    label: QUOTA_GROUP_LABELS[status],
    lines: lines
      .filter((line) => line.quota !== null && catalog[line.meter])
      .filter((line) => getQuotaStatus(line.quota) === status)
      .sort((a, b) => (b.quota?.used ?? 0) - (a.quota?.used ?? 0)),
  }))
}

/** "3 quotas". */
export const formatQuotaCount = (count: number) => pluralize(count, 'quota')

/** What a quota's value is, following the meter's kind. */
export function getQuotaKindLabel(meter: MeterCatalogEntry, quota: Pick<UsageQuota, 'scope'>) {
  if (isLevelMeter(meter)) {
    return quota.scope === 'project' ? 'Current size, per project' : 'Current size'
  }
  if (meter.kind === 'gauge_max') return 'Highest peak this cycle'
  if (meter.kind === 'gauge_last') return `Distinct ${meter.display_unit}`
  return 'Running total'
}

/** "habit-tracker 91%, recipe-box 9%". */
export const formatProjectSplit = (projects: UsageSummaryLine['projects']) =>
  projects.map((project) => `${project.name} ${formatPercent(project.share)}`).join(', ')

/** The day a `gauge_max` line reached its peak, from the daily values. */
function getPeakDay(line: Pick<UsageSummaryLine, 'value' | 'daily'>) {
  return line.daily.find((point) => point.value >= line.value)?.t
}

/**
 * Context under a quota's name:
 * - how the value is measured, then
 * - the project split ("Running total · habit-tracker 91%, recipe-box 9%"),
 * - the day of the peak ("Highest peak this cycle · 28 Nov"),
 * - how fast a level grows ("Current size, per project · growing about 5 MB a day").
 * Per-project quotas name their project in the title, so they have no split.
 */
export function getQuotaLineContext(line: UsageSummaryLine, meter: MeterCatalogEntry) {
  const parts = [getQuotaKindLabel(meter, line.quota ?? { scope: 'organization' })]

  if (meter.kind === 'gauge_max') {
    const day = getPeakDay(line)
    if (day) parts.push(formatDay(day))
  } else if (line.quota?.scope !== 'project' && line.projects.length > 0) {
    parts.push(formatProjectSplit(line.projects))
  }

  if (isLevelMeter(meter) && line.growth_per_day !== null && line.growth_per_day > 0) {
    parts.push(`growing about ${formatMeterValue(line.growth_per_day, meter)} a day`)
  }
  return parts.join(' · ')
}

/** Per-project quotas are named after their project: "Database size · habit-tracker". */
export function getQuotaLineTitle(line: UsageSummaryLine, meter: MeterCatalogEntry) {
  const label = getLineLabel(line, meter)
  const [project] = line.projects
  if (line.quota?.scope === 'project' && project) return `${label} · ${project.name}`
  return label
}

export interface SparklineBar {
  idx: number
  /** `null` for days that haven't happened yet. */
  value: number | null
  /** The status of the day's share of the quota. `null` without a quota, and for future days. */
  status: QuotaStatus | null
}

/** Room above the larger of the quota and the highest value. */
const QUOTA_HEADROOM = 1.25
const VALUE_HEADROOM = 1.08

/**
 * The sparkline of a quota: one slot per day of the whole cycle, with the values of the days up to
 * the watermark. Each bar takes the status of its own share of the quota (none without a quota).
 * `max` is the value of the top of the chart, which the quota line is placed against.
 */
export function getQuotaSparkline(
  line: Pick<UsageSummaryLine, 'daily' | 'quota'>,
  cycle: Pick<UsageCycle, 'start' | 'end'>
) {
  const { days } = getCycleProgress(cycle, cycle.end)
  const quota = line.quota?.amount ?? 0
  const bars: SparklineBar[] = Array.from({ length: days }, (_, idx) => {
    const point = line.daily[idx]
    if (!point) return { idx, value: null, status: null }
    return {
      idx,
      value: point.value,
      status: quota > 0 ? getQuotaStatus({ used: point.value / quota }) : null,
    }
  })
  const highest = Math.max(0, ...line.daily.map((point) => point.value))
  const max = Math.max(quota * QUOTA_HEADROOM, highest * VALUE_HEADROOM) || 1
  return { bars, max, quota }
}
