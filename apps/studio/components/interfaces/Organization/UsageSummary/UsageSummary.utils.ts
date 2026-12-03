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
  UsageCostGroupBy,
  UsageCycle,
  UsagePlanId,
  UsageQuota,
  UsageSummary,
  UsageSummaryCredit,
  UsageSummaryLine,
} from '@/data/usage-insights/usage-insights.types'
import { formatCurrency } from '@/lib/helpers'

const DAY_MS = 24 * 60 * 60 * 1000

export const COST_GROUP_BYS = ['service', 'project', 'meter'] as const satisfies UsageCostGroupBy[]

export const COST_GROUP_BY_LABELS: Record<UsageCostGroupBy, string> = {
  service: 'Service',
  project: 'Project',
  meter: 'Meter',
}

/** Share of a quota from which a line counts as near its quota. */
export const NEAR_QUOTA = 0.8

// ---------------------------------------------------------------------------
// Plans
// ---------------------------------------------------------------------------

export const isFreePlan = (planId: UsagePlanId) => planId === 'free'

/** Enterprise and Platform contracts make included quotas matter less: they're shown as text. */
export const hasQuotasAsText = (planId: UsagePlanId) =>
  planId === 'enterprise' || planId === 'platform'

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

/** "16 Nov – 16 Dec 2026". */
export const formatCycleWithYear = (cycle: Pick<UsageCycle, 'start' | 'end'>) =>
  `${formatCycle(cycle)} ${dayjs.utc(cycle.end).format('YYYY')}`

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

/** Status chip of a quota card: "84% · near quota". */
export function getQuotaChipLabel(quota: Pick<UsageQuota, 'used'>) {
  const status = getQuotaStatus(quota)
  const percent = formatPercent(quota.used)
  if (status === 'over') return `${percent} · over quota`
  if (status === 'near') return `${percent} · near quota`
  return percent
}

// ---------------------------------------------------------------------------
// Line items
// ---------------------------------------------------------------------------

export const getLineKey = (line: Pick<UsageSummaryLine, 'meter' | 'sku'>) =>
  `${line.meter}:${line.sku ?? '*'}`

/** "Egress (uncached)". Meters with a single SKU need no qualifier. */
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

/** The line has something to act on: it's over its quota, or it costs something. */
export const isLineOverOrCharged = (line: UsageSummaryLine) =>
  getQuotaStatus(line.quota) === 'over' || (line.cost ?? 0) > 0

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
// Summary cards
// ---------------------------------------------------------------------------

export function getSummaryCardValues(
  summary: Pick<UsageSummary, 'lines' | 'credits' | 'totals'>,
  catalog: MeterCatalog
) {
  const overLines = summary.lines.filter((line) => getQuotaStatus(line.quota) === 'over')
  const nearCount = summary.lines.filter((line) => getQuotaStatus(line.quota) === 'near').length
  const overage = sumOf(overLines.map((line) => line.cost ?? 0))
  const beforeCredits = summary.totals?.before_credits ?? 0
  const [largest] = getServiceGroups(summary.lines, [], catalog).sort((a, b) => b.cost - a.cost)

  return {
    total: summary.totals?.total ?? 0,
    overCount: overLines.length,
    overage,
    nearCount,
    largestDriver:
      largest && largest.cost > 0
        ? {
            label: largest.label,
            cost: largest.cost,
            share: beforeCredits > 0 ? largest.cost / beforeCredits : 0,
          }
        : null,
  }
}

// ---------------------------------------------------------------------------
// Free plan quota cards
// ---------------------------------------------------------------------------

/** Over quota first, then by share of quota used, highest first. */
export function sortQuotaLines(lines: UsageSummaryLine[]) {
  const rank = (line: UsageSummaryLine) => (getQuotaStatus(line.quota) === 'over' ? 0 : 1)
  return lines
    .filter((line) => line.quota !== null)
    .slice()
    .sort((a, b) => rank(a) - rank(b) || (b.quota?.used ?? 0) - (a.quota?.used ?? 0))
}

/** What a quota card's value is, following the meter's kind. */
export function getQuotaCardSubtitle(meter: MeterCatalogEntry, quota: Pick<UsageQuota, 'scope'>) {
  if (isLevelMeter(meter)) {
    return quota.scope === 'project' ? 'Current size, per project' : 'Current size'
  }
  if (meter.kind === 'gauge_max') return 'Highest peak this cycle'
  if (meter.kind === 'gauge_last') return `Distinct ${meter.display_unit} this cycle`
  return 'Running total this cycle'
}

export function getQuotaCardTitle(line: UsageSummaryLine, meter: MeterCatalogEntry) {
  const label = getLineLabel(line, meter)
  const [project] = line.projects
  if (line.quota?.scope === 'project' && project) return `${label} · ${project.name}`
  return label
}

/** The note under a quota card's chart. */
export function getQuotaCardNote(line: UsageSummaryLine, meter: MeterCatalogEntry) {
  const notes: string[] = []
  const split = line.projects
    .map((project) => `${project.name} ${formatPercent(project.share)}`)
    .join(', ')

  if (line.quota?.scope === 'project') {
    const others = line.projects
      .slice(1)
      .map(
        (project) =>
          `${project.name} is at ${formatMeterValue(project.value, meter)} (${formatPercent(project.quota_used ?? 0)})`
      )
    notes.push(...others)
  } else if (line.quota?.used_up_at) {
    notes.push(`Quota used up ${formatDay(line.quota.used_up_at)}${split ? ` · ${split}` : ''}`)
  } else if (split && line.projects.length > 1) {
    notes.push(split)
  }

  if (isLevelMeter(meter) && line.growth_per_day !== null && line.growth_per_day > 0) {
    notes.push(`Growing about ${formatMeterValue(line.growth_per_day, meter)} a day`)
  }
  return notes.join(' · ')
}

/** Daily bars of a quota card: one slot per day of the whole cycle, future days empty. */
export function getQuotaCardBars(
  line: Pick<UsageSummaryLine, 'daily' | 'quota'>,
  cycle: Pick<UsageCycle, 'start' | 'end'>
) {
  const { days } = getCycleProgress(cycle, cycle.end)
  const quota = line.quota?.amount ?? 0
  return Array.from({ length: days }, (_, idx) => {
    const point = line.daily[idx]
    if (!point) return { idx, value: null, status: null }
    return {
      idx,
      value: point.value,
      status: getQuotaStatus({ used: quota > 0 ? point.value / quota : 0 }),
    }
  })
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

/** The line items for the current filters, as CSV fields and rows. */
export function getLineItemsCsv(summary: UsageSummary, catalog: MeterCatalog) {
  const fields = [
    'Service',
    'Line item',
    'Meter',
    'SKU',
    'Usage',
    'Unit',
    'Included quota',
    'Quota used (%)',
    'Estimated cost (USD)',
    'Note',
  ]
  const data: Array<Array<string | number>> = []
  for (const group of getServiceGroups(summary.lines, summary.credits, catalog)) {
    for (const line of group.lines) {
      const meter = catalog[line.meter]
      data.push([
        group.label,
        getLineLabel(line, meter),
        line.meter,
        line.sku ?? '',
        line.value / meter.display_divisor,
        meter.display_unit,
        line.quota ? line.quota.amount / meter.display_divisor : (line.quota_note ?? ''),
        line.quota ? Math.round(line.quota.used * 1000) / 10 : '',
        line.cost ?? '',
        line.not_charged_reason === 'spend_cap' ? 'Not charged, spend cap on' : '',
      ])
    }
    for (const credit of group.credits) {
      data.push([group.label, credit.name, '', '', '', '', '', '', credit.amount, ''])
    }
  }
  if (summary.totals) {
    data.push(['', 'Estimated usage charges', '', '', '', '', '', '', summary.totals.total, ''])
  }
  return { fields, data }
}
