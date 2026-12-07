import dayjs from 'dayjs'

import { getUsageMeterUrl } from '@/components/interfaces/Organization/UsageMeter/UsageMeter.params'
import { getServiceLabel } from '@/data/usage-insights/meter-catalog.utils'
import type {
  InvoiceDetails,
  InvoiceLineItem,
  MeterBreakdown,
  MeterCatalog,
  MeterCatalogEntry,
  UsageLineItem,
} from '@/data/usage-insights/usage-insights.types'
import { formatCurrency } from '@/lib/helpers'

// ---------------------------------------------------------------------------
// Quantities and prices
// ---------------------------------------------------------------------------

/** Display units that count things. Large values are shown compact ("5.8 M"), with no unit label. */
const COUNT_DISPLAY_UNITS = new Set([
  'users',
  'invocations',
  'messages',
  'connections',
  'images',
  'events',
  'objects',
])

const UNIT_ABBREVIATIONS: Record<string, string> = {
  hours: 'h',
  'GB-hours': 'GB-h',
  'IOPS-hours': 'IOPS-h',
  'Mbps-hours': 'Mbps-h',
}

const formatNumber = (value: number, maximumFractionDigits = 0) =>
  value.toLocaleString('en-US', { maximumFractionDigits })

export type QuantityBasis = UsageLineItem['quantity_basis']

export type FormattedQuantity = { value: string; unit: string }

/** Formats a quantity in the meter's base unit using the catalog display unit and divisor. */
export function formatMeterQuantity(
  quantity: number,
  meter: MeterCatalogEntry,
  basis: QuantityBasis = 'total'
): FormattedQuantity {
  const displayValue = quantity / meter.display_divisor

  if (basis === 'unit_hours' && meter.cycle_display_unit) {
    const unit = UNIT_ABBREVIATIONS[meter.cycle_display_unit] ?? meter.cycle_display_unit
    return { value: formatNumber(displayValue), unit }
  }

  const suffix = basis === 'average' ? ' avg' : ''

  if (COUNT_DISPLAY_UNITS.has(meter.display_unit)) {
    if (Math.abs(displayValue) >= 1_000_000) {
      return { value: formatNumber(displayValue / 1_000_000, 2), unit: `M${suffix}` }
    }
    return { value: formatNumber(displayValue), unit: suffix.trim() }
  }

  if (meter.display_unit === 'hours') {
    return { value: formatNumber(displayValue), unit: `h${suffix}` }
  }

  const unit = UNIT_ABBREVIATIONS[meter.display_unit] ?? meter.display_unit
  return { value: formatNumber(displayValue, 1), unit: `${unit}${suffix}` }
}

export const joinQuantity = ({ value, unit }: FormattedQuantity) =>
  unit ? `${value} ${unit}` : value

export const formatMeterQuantityText = (
  quantity: number,
  meter: MeterCatalogEntry,
  basis?: QuantityBasis
) => joinQuantity(formatMeterQuantity(quantity, meter, basis))

/** Unit prices can be fractions of a cent, so they keep up to 4 significant digits. */
export function formatUnitPrice(price: number) {
  if (price >= 1) {
    return price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  }
  return price.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumSignificantDigits: 4,
  })
}

const getPriceUnitSuffix = (line: UsageLineItem, meter: MeterCatalogEntry) => {
  const priceUnitQuantity = line.price_unit_quantity ?? meter.display_divisor
  if (priceUnitQuantity === meter.display_divisor) return ''
  return ` per ${formatMeterQuantityText(priceUnitQuantity, meter)}`
}

/** A line's unit price with its price unit when that isn't one display unit, e.g. `$2.00 per 1 M`. */
export const formatLinePrice = (line: UsageLineItem, meter: MeterCatalogEntry) =>
  `${formatUnitPrice(line.unit_price)}${getPriceUnitSuffix(line, meter)}`

/**
 * The monospace calculation shown when a usage line is expanded, built only from the values the
 * invoice API returns, e.g. `(1,412 − 250 GB included) × $0.09`.
 */
export function getCalculationLine(line: UsageLineItem, meter: MeterCatalogEntry) {
  const quantity = formatMeterQuantity(line.quantity, meter, line.quantity_basis)
  const quantityText = joinQuantity(quantity)

  if (line.priced_by) {
    const { resource_count, resource_label, sku_label } = line.priced_by
    return `${quantityText} across ${formatNumber(resource_count)} ${resource_label}, priced by ${sku_label}`
  }

  const price = formatLinePrice(line, meter)
  const note = line.pricing_note ? ` (${line.pricing_note})` : ''

  if (line.included_quantity !== undefined) {
    const included = formatMeterQuantity(line.included_quantity, meter, line.quantity_basis)
    const minuend = quantity.unit === included.unit ? quantity.value : quantityText
    return `(${minuend} − ${joinQuantity(included)} included) × ${price}${note}`
  }

  return `${quantityText} × ${price}${note}`
}

export const isOverIncludedQuota = (line: UsageLineItem) =>
  line.included_quantity !== undefined && line.quantity > line.included_quantity

/** The sub-line under a usage line's quantity. */
export function getIncludedLabel(line: UsageLineItem, meter: MeterCatalogEntry | undefined) {
  if (line.included_quantity !== undefined && meter) {
    return `${formatMeterQuantityText(line.included_quantity, meter, line.quantity_basis)} included`
  }
  if (line.allowance_note) return line.allowance_note
  if (meter?.addon && meter.unit === 'hour') return 'Billed hourly'
  return 'No included quota'
}

export function getLineServiceLabel(line: UsageLineItem, meter: MeterCatalogEntry | undefined) {
  if (!meter) return undefined
  if (meter.addon) return `Add-on · ${line.project?.name ?? getServiceLabel(meter.service)}`
  return getServiceLabel(meter.service)
}

/**
 * Meters whose "current usage" is a level rather than a running total (storage size, disk size).
 * Their charts always show per-day levels.
 */
export const isCurrentLevelMeter = (meter: MeterCatalogEntry) =>
  meter.kind === 'counter' && meter.display_aggregation === 'last'

// ---------------------------------------------------------------------------
// Line items
// ---------------------------------------------------------------------------

export type GroupedLineItems = {
  fixed: Extract<InvoiceLineItem, { type: 'fixed' }>[]
  /** Usage lines with a charge, sorted by amount, highest first. */
  usage: UsageLineItem[]
  /** Usage lines with usage but no charge. */
  withinQuota: UsageLineItem[]
  credits: Extract<InvoiceLineItem, { type: 'credit' }>[]
}

export function groupLineItems(lineItems: InvoiceLineItem[]): GroupedLineItems {
  const groups: GroupedLineItems = { fixed: [], usage: [], withinQuota: [], credits: [] }

  for (const item of lineItems) {
    if (item.type === 'fixed') groups.fixed.push(item)
    if (item.type === 'credit') groups.credits.push(item)
    if (item.type === 'usage' && item.amount !== 0) groups.usage.push(item)
    if (item.type === 'usage' && item.amount === 0 && item.quantity > 0) {
      groups.withinQuota.push(item)
    }
  }

  groups.usage.sort((a, b) => b.amount - a.amount)
  return groups
}

export const getMeterForLine = (line: UsageLineItem, catalog: MeterCatalog | undefined) =>
  line.meter ? catalog?.[line.meter] : undefined

/** Statuses where the invoice hasn't been settled, so amounts are still estimates. */
export const isInvoiceOpen = (invoice: Pick<InvoiceDetails, 'status'>) =>
  invoice.status === 'open' || invoice.status === 'issued'

export const isInvoiceUnpaid = (invoice: Pick<InvoiceDetails, 'status'>) =>
  invoice.status === 'open' || invoice.status === 'issued' || invoice.status === 'uncollectible'

export const formatAmount = (amount: number) => formatCurrency(amount) ?? ''

// ---------------------------------------------------------------------------
// Billing period and links
// ---------------------------------------------------------------------------

export type BillingPeriod = { start: string; end: string }

export function formatBillingPeriod({ start, end }: BillingPeriod) {
  const startDate = dayjs.utc(start)
  const endDate = dayjs.utc(end)
  if (startDate.year() === endDate.year()) {
    return `${startDate.format('D MMM')} – ${endDate.format('D MMM YYYY')}`
  }
  return `${startDate.format('D MMM YYYY')} – ${endDate.format('D MMM YYYY')}`
}

/** Short form for chart titles, e.g. "16 Oct – 16 Nov". */
export const formatBillingPeriodShort = ({ start, end }: BillingPeriod) =>
  `${dayjs.utc(start).format('D MMM')} – ${dayjs.utc(end).format('D MMM')}`

export const getBillingPeriodDays = ({ start, end }: BillingPeriod) =>
  Math.max(1, dayjs.utc(end).diff(dayjs.utc(start), 'day'))

const toDateParam = (value: string) => dayjs.utc(value).format('YYYY-MM-DD')

/** Org usage page, filtered to the invoice's billing period. */
export function getUsagePeriodUrl(slug: string, period: BillingPeriod) {
  const params = new URLSearchParams({
    from: toDateParam(period.start),
    to: toDateParam(period.end),
  })
  return `/org/${slug}/usage?${params.toString()}`
}

/** Single-meter page, with the meter (and SKU) preselected over the invoice's billing period. */
export const getMeterPageUrl = (
  slug: string,
  { meter, sku, period }: { meter: string; sku: string | null; period: BillingPeriod }
) => getUsageMeterUrl(slug, meter, { sku: sku ? [sku] : [], from: period.start, to: period.end })

// ---------------------------------------------------------------------------
// Breakdown chart
// ---------------------------------------------------------------------------

export type ChartMetric = 'usage' | 'cost'
export type ChartAccumulation = 'running_total' | 'per_day'

/** First day on which the running total went past the included quantity, or `null`. */
export function getQuotaCrossingDate(
  days: Pick<MeterBreakdown['days'][number], 'date' | 'cumulative_usage'>[],
  includedQuantity: number | undefined
) {
  if (includedQuantity === undefined) return null
  return days.find((day) => day.cumulative_usage > includedQuantity)?.date ?? null
}

/**
 * Running cost per day when the backend didn't price the breakdown. Charges only start once the
 * included quantity is used up: `max(0, cumulative − included) × rate`. Without an included
 * quantity, cost is proportional to usage.
 */
export function deriveCumulativeCosts(
  cumulativeUsages: number[],
  {
    includedQuantity = 0,
    unitPrice,
    priceUnitQuantity,
  }: { includedQuantity?: number; unitPrice: number; priceUnitQuantity: number }
) {
  const rate = unitPrice / priceUnitQuantity
  return cumulativeUsages.map((cumulative) => Math.max(0, cumulative - includedQuantity) * rate)
}

/**
 * The usage API serves usage, not charges. The line's own pricing prices the days (see
 * `getCosts`), and its amount is split between the projects by their share of the usage.
 */
export function withLineCosts(breakdown: MeterBreakdown, line: UsageLineItem): MeterBreakdown {
  const listed = breakdown.projects.reduce((total, project) => total + project.usage, 0)
  const totalUsage = listed + (breakdown.others?.usage ?? 0)
  const costOf = (usage: number) => (totalUsage > 0 ? (line.amount * usage) / totalUsage : 0)

  return {
    ...breakdown,
    included_quantity: line.included_quantity,
    unit_price: line.unit_price,
    price_unit_quantity: line.price_unit_quantity,
    projects: breakdown.projects.map((project) => ({ ...project, cost: costOf(project.usage) })),
    others: breakdown.others && { ...breakdown.others, cost: costOf(breakdown.others.usage) },
  }
}

export type ChartBar = {
  date: string
  /** Portion up to the included quantity (or the whole value when there's no quota split). */
  within: number
  /** Portion above the included quantity. */
  over: number
  total: number
}

const toDailyValues = (cumulative: number[]) =>
  cumulative.map((value, idx) => value - (idx === 0 ? 0 : cumulative[idx - 1]))

/** Daily and running costs, from the API if it priced the breakdown, otherwise derived. */
function getCosts(breakdown: MeterBreakdown, meter: MeterCatalogEntry) {
  const hasApiCosts = breakdown.days.every(
    (day) => day.cost !== undefined && day.cumulative_cost !== undefined
  )
  if (hasApiCosts) {
    return {
      daily: breakdown.days.map((day) => day.cost ?? 0),
      cumulative: breakdown.days.map((day) => day.cumulative_cost ?? 0),
    }
  }
  if (breakdown.unit_price === undefined) return null

  const cumulative = deriveCumulativeCosts(
    breakdown.days.map((day) => day.cumulative_usage),
    {
      includedQuantity: breakdown.included_quantity,
      unitPrice: breakdown.unit_price,
      priceUnitQuantity: breakdown.price_unit_quantity ?? meter.display_divisor,
    }
  )
  return { daily: toDailyValues(cumulative), cumulative }
}

export function getChartBars(
  breakdown: MeterBreakdown,
  meter: MeterCatalogEntry,
  { metric, accumulation }: { metric: ChartMetric; accumulation: ChartAccumulation }
): ChartBar[] {
  const isCurrentLevel = isCurrentLevelMeter(meter)
  const isRunningTotal = accumulation === 'running_total' && !isCurrentLevel

  if (metric === 'cost') {
    const costs = getCosts(breakdown, meter)
    const values = (isRunningTotal ? costs?.cumulative : costs?.daily) ?? []
    return breakdown.days.map((day, idx) => {
      const value = values[idx] ?? 0
      return { date: day.date, within: value, over: 0, total: value }
    })
  }

  const included = breakdown.included_quantity
  const shouldSplitAtQuota = included !== undefined && (isRunningTotal || isCurrentLevel)

  return breakdown.days.map((day) => {
    const value = isRunningTotal ? day.cumulative_usage : day.usage
    if (!shouldSplitAtQuota || included === undefined) {
      return { date: day.date, within: value, over: 0, total: value }
    }
    return {
      date: day.date,
      within: Math.min(value, included),
      over: Math.max(0, value - included),
      total: value,
    }
  })
}

/** Whether the dashed "{quota} included" line applies to the current chart settings. */
export const shouldShowQuotaLine = (
  meter: MeterCatalogEntry,
  includedQuantity: number | undefined,
  { metric, accumulation }: { metric: ChartMetric; accumulation: ChartAccumulation }
) =>
  includedQuantity !== undefined &&
  metric === 'usage' &&
  (accumulation === 'running_total' || isCurrentLevelMeter(meter))

export const formatChartDate = (date: string) => dayjs.utc(date).format('D MMM')

export function getChartCaption(breakdown: MeterBreakdown, meter: MeterCatalogEntry) {
  const included = breakdown.included_quantity

  if (included === undefined) {
    if (meter.unit === 'hour' || isCurrentLevelMeter(meter)) {
      return 'Charged for every hour, no included quota.'
    }
    return 'No included quota. All usage is charged.'
  }

  const includedText = formatMeterQuantityText(included, meter)

  if (isCurrentLevelMeter(meter)) {
    const daysAbove = breakdown.days.filter((day) => day.usage > included).length
    if (daysAbove === breakdown.days.length) {
      return `Above the ${includedText} included every day of the period. Billed on the average.`
    }
    if (daysAbove === 0) return `Within the ${includedText} included every day of the period.`
    return `Above the ${includedText} included on ${daysAbove} of ${breakdown.days.length} days. Billed on the average.`
  }

  const crossingDate = getQuotaCrossingDate(breakdown.days, included)
  if (!crossingDate) return `Within the ${includedText} included for the whole period.`
  return `Included ${includedText} used up on ${formatChartDate(crossingDate)}. Charges start from that day.`
}

export function getChartTitle(
  { metric, accumulation }: { metric: ChartMetric; accumulation: ChartAccumulation },
  meter: MeterCatalogEntry,
  period: BillingPeriod
) {
  const subject = metric === 'usage' ? 'Usage' : 'Charges'
  const isRunningTotal = accumulation === 'running_total' && !isCurrentLevelMeter(meter)
  const accumulationLabel = isRunningTotal ? ', running total' : ' per day'
  return `${subject}${accumulationLabel}, ${formatBillingPeriodShort(period)}`
}
