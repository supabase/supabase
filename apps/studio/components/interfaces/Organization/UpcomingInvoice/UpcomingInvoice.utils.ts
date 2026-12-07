import dayjs from 'dayjs'

import {
  deriveCumulativeCosts,
  formatAmount,
  formatChartDate,
  formatLinePrice,
  formatMeterQuantityText,
  getMeterForLine,
} from '../InvoiceDetails/InvoiceDetails.utils'
import {
  getServiceGroup,
  getServiceLabel,
  getSkuLabel,
} from '@/data/usage-insights/meter-catalog.utils'
import type {
  CreditLineItem,
  FixedLineItem,
  MeterCatalog,
  MeterCatalogEntry,
  ProjectedRange,
  UpcomingBreakdownDay,
  UpcomingInvoice,
  UpcomingInvoiceLineItem,
  UpcomingLineBreakdown,
  UpcomingUsageLineItem,
} from '@/data/usage-insights/usage-insights.types'

const DAY_MS = 24 * 60 * 60 * 1000

// ---------------------------------------------------------------------------
// Amounts
// ---------------------------------------------------------------------------

/** Projected amounts always carry `≈`, so they're never read as actual charges. */
export const formatApproxAmount = (amount: number) => `≈ ${formatAmount(amount)}`

export const formatAmountRange = ({ low, high }: Pick<ProjectedRange, 'low' | 'high'>) =>
  `${formatAmount(low)}–${formatAmount(high)}`

export const isFixedRange = (range: ProjectedRange) => range.low === range.high

/** Whether the invoice has enough complete days for projections. */
export const hasProjections = (invoice: Pick<UpcomingInvoice, 'totals'>) =>
  invoice.totals.projected !== null

export const NOT_ENOUGH_DATA = 'Not enough data to project yet'

// ---------------------------------------------------------------------------
// Line items
// ---------------------------------------------------------------------------

export type QuotaBadge = 'over' | 'projected_over'

/** `over` once usage passed the included quantity, `projected_over` when it's projected to. */
export function getQuotaBadge(line: UpcomingUsageLineItem): QuotaBadge | null {
  const included = line.included_quantity
  if (included === undefined) return null
  if (line.quantity > included) return 'over'
  if (line.projection && line.projection.usage.point > included) return 'projected_over'
  return null
}

/**
 * Quota badges only matter with the spend cap on (Pro): usage over a quota isn't charged, but can
 * restrict projects. Otherwise going over is just charged, which the amounts already show.
 */
export const canShowQuotaBadges = (invoice: Pick<UpcomingInvoice, 'plan' | 'spend_cap_enabled'>) =>
  invoice.plan.id === 'pro' && invoice.spend_cap_enabled

const getProjectedCost = (line: UpcomingUsageLineItem) => line.projection?.cost.point ?? line.amount

export type GroupedUpcomingLineItems = {
  fixed: FixedLineItem[]
  /** Lines with a charge, or over (or projected over) their included quantity. By projected amount. */
  usage: UpcomingUsageLineItem[]
  /** Lines projected to stay within their included quantity. */
  withinQuota: UpcomingUsageLineItem[]
  credits: CreditLineItem[]
}

export function groupUpcomingLineItems(items: UpcomingInvoiceLineItem[]): GroupedUpcomingLineItems {
  const groups: GroupedUpcomingLineItems = { fixed: [], usage: [], withinQuota: [], credits: [] }

  for (const item of items) {
    if (item.type === 'fixed') groups.fixed.push(item)
    if (item.type === 'credit') groups.credits.push(item)
    if (item.type !== 'usage') continue
    const isCharged = item.amount !== 0 || getProjectedCost(item) !== 0
    if (isCharged || getQuotaBadge(item) !== null) groups.usage.push(item)
    else if (item.quantity > 0) groups.withinQuota.push(item)
  }

  groups.usage.sort((a, b) => getProjectedCost(b) - getProjectedCost(a) || b.amount - a.amount)
  return groups
}

/** The note under a line's projected amount. */
export function getProjectedNote(line: UpcomingUsageLineItem) {
  if (!line.projection) return NOT_ENOUGH_DATA
  if (line.not_charged_reason === 'spend_cap') return 'Projected to go over · not charged'
  if (isFixedRange(line.projection.cost)) return 'if nothing changes'
  return `likely ${formatAmountRange(line.projection.cost)}`
}

/** The muted line under a line item's name: its service and what it covers. */
export function getLineContext(line: UpcomingUsageLineItem, meter: MeterCatalogEntry | undefined) {
  if (!meter) return undefined
  if (line.priced_by) {
    const { resource_count, resource_label } = line.priced_by
    const skus = line.skus_in_use.map((sku) => getSkuLabel(meter, sku)).join(', ')
    return [`${resource_count} ${resource_label}`, skus].filter(Boolean).join(' · ')
  }
  if (meter.addon) {
    return ['Add-on', line.project?.name, line.pricing_note].filter(Boolean).join(' · ')
  }
  if (line.allowance_note) {
    return [line.allowance_note, line.project?.name].filter(Boolean).join(' · ')
  }
  return getServiceLabel(meter.service)
}

const SHADES = [900, 1100, 700, 1000, 800]
/** Related line items share a hue family, e.g. every compute line is a shade of green. */
const HUE_FAMILIES: Record<string, string> = {
  compute: 'green',
  addons: 'orange',
  networking: 'blue',
  functions: 'violet',
  logs: 'pink',
  storage: 'slate',
  database: 'gray',
  realtime: 'indigo',
  auth: 'gold',
  etl: 'crimson',
  backups: 'amber',
}

/** Series colors by line id, in the lines' order. Colors are design tokens, never literals. */
export function getLineColors(lines: UpcomingUsageLineItem[], catalog: MeterCatalog | undefined) {
  const shadesUsed = new Map<string, number>()
  const colors = new Map<string, string>()
  for (const line of lines) {
    const meter = getMeterForLine(line, catalog)
    const family = (meter && HUE_FAMILIES[getServiceGroup(meter).key]) ?? 'gray'
    const idx = shadesUsed.get(family) ?? 0
    shadesUsed.set(family, idx + 1)
    colors.set(line.id, `var(--color-${family}-${SHADES[idx % SHADES.length]})`)
  }
  return colors
}

// ---------------------------------------------------------------------------
// Calculation
// ---------------------------------------------------------------------------

export interface CalculationRow {
  label: string
  expression: string
}

function describeQuantity(
  line: UpcomingUsageLineItem,
  meter: MeterCatalogEntry,
  quantity: number,
  isProjected: boolean
) {
  const prefix = isProjected ? '≈ ' : ''
  const quantityText = `${prefix}${formatMeterQuantityText(quantity, meter, line.quantity_basis)}`
  if (line.priced_by) {
    const { resource_count, resource_label, sku_label } = line.priced_by
    return `${quantityText} across ${resource_count} ${resource_label}, priced by ${sku_label}`
  }
  const price = formatLinePrice(line, meter)
  if (line.included_quantity !== undefined) {
    const included = formatMeterQuantityText(line.included_quantity, meter, line.quantity_basis)
    return `(${quantityText} − ${included} included) × ${price}`
  }
  return `${quantityText} × ${price}`
}

/**
 * The monospace calculation of an expanded line, so far and projected, e.g.
 * `(412.6 GB − 250 GB included) × $0.09 = $14.63`. Built only from values the API returns.
 */
export function getCalculationRows(
  line: UpcomingUsageLineItem,
  meter: MeterCatalogEntry
): CalculationRow[] {
  const isNotCharged = line.not_charged_reason === 'spend_cap'
  const notCharged = isNotCharged ? ' (not charged, spend cap on)' : ''
  const rows: CalculationRow[] = [
    {
      label: 'So far',
      expression: `${describeQuantity(line, meter, line.quantity, false)} = ${formatAmount(line.amount)}${notCharged}`,
    },
  ]

  const { projection } = line
  if (!projection) return [...rows, { label: 'Projected', expression: NOT_ENOUGH_DATA }]

  const range = isFixedRange(projection.cost)
    ? 'if nothing changes'
    : `likely ${formatAmountRange(projection.cost)}`
  return [
    ...rows,
    {
      label: 'Projected',
      expression: `${describeQuantity(line, meter, projection.usage.point, true)} ${formatApproxAmount(projection.cost.point)} (${isNotCharged ? 'not charged, spend cap on' : range})`,
    },
  ]
}

/** What the projection is based on, under the calculation. */
export function getBasisText(line: UpcomingUsageLineItem) {
  const { projection } = line
  if (!projection) return null
  if (projection.method === 'running_rate') {
    return 'Based on the resources running now. Changes such as resizing, new databases or removed add-ons will change this.'
  }
  return 'Based on your usage so far. If your usage changes, so will this.'
}

// ---------------------------------------------------------------------------
// Daily cost chart
// ---------------------------------------------------------------------------

export type CostChartMode = 'daily' | 'cumulative'

export interface CostChartRow {
  t: string
  /** The day is today or later: whatever it has after the watermark is projected. */
  isProjected: boolean
  /** Per line id: actual cost (solid). */
  actual: Record<string, number>
  /** Per line id: projected cost, point (hatched). */
  projected: Record<string, number>
  total: ProjectedRange
  /** Range bracket around the stack top: `[point − low, high − point]`. Projected days only. */
  range?: [number, number]
}

/** Lines drawn as chart series: lines with a meter and any cost, so far or projected. */
export const getChartLines = (lines: UpcomingUsageLineItem[]) =>
  lines.filter(
    (line) => line.daily.length > 0 && (line.amount !== 0 || getProjectedCost(line) !== 0)
  )

/** One row per day of the period, per line, daily or running (cumulative). */
export function getCostChartRows(
  lines: UpcomingUsageLineItem[],
  { mode, dataThrough }: { mode: CostChartMode; dataThrough: string }
): CostChartRow[] {
  const watermark = Date.parse(dataThrough)
  const days = lines[0]?.daily.map((day) => day.t) ?? []
  const running = new Map(lines.map((line) => [line.id, { actual: 0, point: 0, low: 0, high: 0 }]))
  const hasProjection = lines.some((line) => line.projection !== null)

  return days.map((t, idx) => {
    const actual: Record<string, number> = {}
    const projected: Record<string, number> = {}
    const total = { point: 0, low: 0, high: 0 }
    let actualTotal = 0

    for (const line of lines) {
      const day = line.daily[idx]
      const sums = running.get(line.id) ?? { actual: 0, point: 0, low: 0, high: 0 }
      sums.actual += day.actual
      sums.point += day.projected.point
      sums.low += day.projected.low
      sums.high += day.projected.high
      const value =
        mode === 'daily'
          ? { actual: day.actual, ...day.projected }
          : { actual: sums.actual, point: sums.point, low: sums.low, high: sums.high }
      actual[line.id] = value.actual
      projected[line.id] = value.point
      actualTotal += value.actual
      total.point += value.point
      total.low += value.low
      total.high += value.high
    }

    const isProjected = hasProjection && Date.parse(t) + DAY_MS > watermark
    const stack = {
      point: actualTotal + total.point,
      low: actualTotal + total.low,
      high: actualTotal + total.high,
    }
    return {
      t,
      isProjected,
      actual,
      projected,
      total: stack,
      range: isProjected ? [stack.point - stack.low, stack.high - stack.point] : undefined,
    }
  })
}

/** The day the watermark falls in. */
export const getTodayKey = (rows: Pick<CostChartRow, 't'>[], dataThrough: string) => {
  const watermark = Date.parse(dataThrough)
  return rows.find((row) => {
    const start = Date.parse(row.t)
    return watermark >= start && watermark < start + DAY_MS
  })?.t
}

export function getCostChartAriaLabel(invoice: UpcomingInvoice, mode: CostChartMode) {
  const title =
    mode === 'daily'
      ? 'Daily cost by line item, actual and projected'
      : 'Cumulative cost by line item, actual and projected'
  const soFar = `${formatAmount(invoice.totals.usage)} in usage charges so far, through ${formatChartDate(invoice.data_through)}.`
  const projected = invoice.totals.projected
  if (!projected) return `${title}. ${soFar} ${NOT_ENOUGH_DATA}.`
  const range = isFixedRange(projected.usage)
    ? ''
    : `, likely between ${formatAmount(projected.usage.low)} and ${formatAmount(projected.usage.high)}`
  return `${title}. ${soFar} Projected ${formatApproxAmount(projected.usage.point)} by ${formatChartDate(invoice.period_end)}${range}.`
}

// ---------------------------------------------------------------------------
// Breakdown chart
// ---------------------------------------------------------------------------

/**
 * The usage API serves usage, not charges or projections per project. Summed lines price their
 * days with the line's own pricing, other lines accrue their amount evenly over the days read.
 * The line's amount and projected cost are split between the projects by their share of usage.
 */
export function withLineCosts(
  breakdown: UpcomingLineBreakdown,
  line: UpcomingUsageLineItem,
  meter: MeterCatalogEntry
): UpcomingLineBreakdown {
  const actualDays = breakdown.days.filter((day) => day.actual !== null)
  const cumulativeCosts =
    line.quantity_basis === 'total'
      ? deriveCumulativeCosts(
          actualDays.map((day) => day.actual?.usage ?? 0),
          {
            includedQuantity: line.included_quantity,
            unitPrice: line.unit_price,
            priceUnitQuantity: line.price_unit_quantity ?? meter.display_divisor,
          }
        )
      : actualDays.map((_, idx) => (line.amount * (idx + 1)) / actualDays.length)

  let actualIdx = 0
  const days = breakdown.days.map((day) =>
    day.actual ? { ...day, actual: { ...day.actual, cost: cumulativeCosts[actualIdx++] } } : day
  )

  const listed = breakdown.projects.reduce((total, project) => total + project.so_far.usage, 0)
  const totalUsage = listed + (breakdown.others?.so_far.usage ?? 0)
  const share = (usage: number) => (totalUsage > 0 ? usage / totalUsage : 0)
  const usageGrowth =
    line.projection && line.quantity > 0 ? line.projection.usage.point / line.quantity : 1
  const toValues = (usage: number) => ({
    so_far: { usage, cost: line.amount * share(usage) },
    projected: line.projection
      ? { usage: usage * usageGrowth, cost: line.projection.cost.point * share(usage) }
      : null,
  })

  return {
    ...breakdown,
    days,
    projects: breakdown.projects.map((project) => ({
      ...project,
      ...toValues(project.so_far.usage),
    })),
    others: breakdown.others && { ...breakdown.others, ...toValues(breakdown.others.so_far.usage) },
  }
}

export type BreakdownMetric = 'usage' | 'cost'

export interface BreakdownBar {
  t: string
  /** Solid: actual, split at the included quantity for usage. */
  within: number
  over: number
  /** Hatched: projected growth after the watermark, split at the included quantity for usage. */
  projectedWithin: number
  projectedOver: number
  range?: [number, number]
}

/**
 * Bars of the expanded line's chart. After the watermark each bar is the solid so-far value plus
 * the hatched projected growth, with the likely range as a bracket.
 */
export function getBreakdownBars(
  days: UpcomingBreakdownDay[],
  { metric, included }: { metric: BreakdownMetric; included: number | undefined }
): BreakdownBar[] {
  const quota = metric === 'usage' ? included : undefined
  const split = (from: number, to: number) => {
    if (quota === undefined) return { within: Math.max(0, to - from), over: 0 }
    return {
      within: Math.max(0, Math.min(to, quota) - from),
      over: Math.max(0, to - Math.max(from, quota)),
    }
  }
  let lastActual = 0

  return days.map((day) => {
    if (day.actual) lastActual = day.actual[metric]
    if (!day.projected) {
      // Later days without a projection stay empty
      const solid = day.actual ? split(0, lastActual) : { within: 0, over: 0 }
      return { t: day.t, ...solid, projectedWithin: 0, projectedOver: 0 }
    }
    const projected = day.projected[metric]
    const solid = split(0, Math.min(lastActual, projected.point))
    const growth = split(Math.min(lastActual, projected.point), projected.point)
    return {
      t: day.t,
      within: solid.within,
      over: solid.over,
      projectedWithin: growth.within,
      projectedOver: growth.over,
      range: [projected.point - projected.low, projected.high - projected.point],
    }
  })
}

export function getBreakdownCaption(
  line: UpcomingUsageLineItem,
  meter: MeterCatalogEntry,
  periodEnd: string
) {
  const { projection } = line
  if (projection?.method === 'running_rate') {
    return `Charged every hour. Projection assumes the same resources keep running until ${formatChartDate(periodEnd)}.`
  }

  const included = line.included_quantity
  if (included !== undefined) {
    const includedText = formatMeterQuantityText(included, meter, line.quantity_basis)
    const charged =
      line.not_charged_reason === 'spend_cap'
        ? "Usage after that isn't charged while the spend cap is on."
        : 'Everything after that is charged.'
    if (line.quota_used_up_at) {
      return `Included ${includedText} used up on ${formatChartDate(line.quota_used_up_at)}. ${charged}`
    }
    if (projection?.quota_used_up_at) {
      return `Included ${includedText} projected to be used up on ≈ ${formatChartDate(projection.quota_used_up_at)}. ${charged}`
    }
    return `Within the ${includedText} included so far.`
  }

  if (projection?.method === 'peak') return 'Billed on the highest peak of the period.'
  return 'Charged for all usage. The projection follows your usage so far.'
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

export const formatInvoiceDate = (iso: string) => dayjs.utc(iso).format('D MMM')

/** The header bar: solid so far, hatched to the projection, a bracket over the likely range. */
export function getProjectionBar(invoice: Pick<UpcomingInvoice, 'totals'>) {
  const { total, projected } = invoice.totals
  const max = Math.max(projected?.total.high ?? total, total, 0.01)
  const toShare = (value: number) => Math.max(0, Math.min(1, value / max))
  return {
    soFar: toShare(total),
    projected: projected ? toShare(projected.total.point) : null,
    range:
      projected && !isFixedRange(projected.total)
        ? { low: toShare(projected.total.low), high: toShare(projected.total.high) }
        : null,
  }
}

export function getProjectionBarAriaLabel(invoice: Pick<UpcomingInvoice, 'totals'>) {
  const { total, projected } = invoice.totals
  const soFar = `So far ${formatAmount(total)}.`
  if (!projected) return `${soFar} ${NOT_ENOUGH_DATA}.`
  if (isFixedRange(projected.total)) {
    return `${soFar} Projected ${formatApproxAmount(projected.total.point)}.`
  }
  return `${soFar} Projected ${formatApproxAmount(projected.total.point)}, likely between ${formatAmount(projected.total.low)} and ${formatAmount(projected.total.high)}.`
}
