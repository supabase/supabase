import { describe, expect, it } from 'vitest'

import {
  deriveCumulativeCosts,
  formatBillingPeriod,
  formatMeterQuantityText,
  getCalculationLine,
  getChartBars,
  getChartCaption,
  getIncludedLabel,
  getMeterPageUrl,
  getQuotaCrossingDate,
  getLineServiceLabel,
  getUsagePeriodUrl,
  groupLineItems,
  isOverIncludedQuota,
} from './InvoiceDetails.utils'
import { MOCK_INVOICE_DETAILS, MOCK_METER_CATALOG } from '@/data/usage-insights/usage-insights.mock'
import type { MeterBreakdown, UsageLineItem } from '@/data/usage-insights/usage-insights.types'

const GIB = 1024 ** 3
const catalog = MOCK_METER_CATALOG

const usageLine = (id: string): UsageLineItem => {
  const line = MOCK_INVOICE_DETAILS.line_items.find((item) => item.id === id)
  if (!line || line.type !== 'usage') throw new Error(`Unknown usage line ${id}`)
  return line
}

const period = { start: '2026-10-16T00:00:00Z', end: '2026-11-16T00:00:00Z' }

describe('formatMeterQuantityText', () => {
  it('formats bytes in binary GB', () => {
    expect(formatMeterQuantityText(1_412 * GIB, catalog.egress)).toBe('1,412 GB')
    expect(formatMeterQuantityText(Math.round(31.4 * GIB), catalog.logs_ingested)).toBe('31.4 GB')
  })

  it('formats hours with the short unit', () => {
    expect(formatMeterQuantityText(4_380, catalog.compute_hours)).toBe('4,380 h')
  })

  it('formats counts without a unit, compacting millions', () => {
    expect(formatMeterQuantityText(148_200, catalog.auth_mau)).toBe('148,200')
    expect(formatMeterQuantityText(5_800_000, catalog.function_invocations)).toBe('5.8 M')
  })

  it('applies the quantity basis', () => {
    expect(formatMeterQuantityText(182 * GIB, catalog.storage_size, 'average')).toBe('182 GB avg')
    expect(formatMeterQuantityText(350_400, catalog.disk_size, 'unit_hours')).toBe('350,400 GB-h')
  })
})

describe('getCalculationLine', () => {
  it('subtracts the included quantity before pricing', () => {
    expect(getCalculationLine(usageLine('li_egress_uncached'), catalog.egress)).toBe(
      '(1,412 − 250 GB included) × $0.09'
    )
    expect(getCalculationLine(usageLine('li_auth_mau'), catalog.auth_mau)).toBe(
      '(148,200 − 100,000 included) × $0.00325'
    )
  })

  it('names the price unit when it differs from the display unit', () => {
    expect(
      getCalculationLine(usageLine('li_function_invocations'), catalog.function_invocations)
    ).toBe('(5.8 − 2 M included) × $2.00 per 1 M')
  })

  it('adds the pricing note', () => {
    expect(getCalculationLine(usageLine('li_pitr'), catalog.pitr_hours)).toBe(
      '730 h × $0.137 (7-day retention)'
    )
  })

  it('describes lines priced per SKU', () => {
    expect(getCalculationLine(usageLine('li_compute_primary'), catalog.compute_hours)).toBe(
      '4,380 h across 6 databases, priced by instance size'
    )
  })

  it('falls back to quantity × unit price', () => {
    const line: UsageLineItem = { ...usageLine('li_compute_branches') }
    expect(getCalculationLine(line, catalog.branching_compute_hours)).toBe('1,122 h × $0.01344')
  })
})

describe('line item labels', () => {
  it('flags lines over their included quota', () => {
    expect(isOverIncludedQuota(usageLine('li_egress_uncached'))).toBe(true)
    expect(isOverIncludedQuota(usageLine('li_realtime_messages'))).toBe(false)
    expect(isOverIncludedQuota(usageLine('li_compute_primary'))).toBe(false)
  })

  it('describes the included amount', () => {
    expect(getIncludedLabel(usageLine('li_egress_uncached'), catalog.egress)).toBe(
      '250 GB included'
    )
    expect(getIncludedLabel(usageLine('li_compute_primary'), catalog.compute_hours)).toBe(
      'No included quota'
    )
    expect(getIncludedLabel(usageLine('li_pitr'), catalog.pitr_hours)).toBe('Billed hourly')
    expect(getIncludedLabel(usageLine('li_disk_size'), catalog.disk_size)).toBe(
      '8 GB per database included'
    )
  })

  it('labels add-ons with their project', () => {
    expect(getLineServiceLabel(usageLine('li_pitr'), catalog.pitr_hours)).toBe(
      'Add-on · checkout-api'
    )
    expect(getLineServiceLabel(usageLine('li_egress_uncached'), catalog.egress)).toBe('Networking')
  })
})

describe('groupLineItems', () => {
  it('sorts charged usage lines by amount and separates lines within quota', () => {
    const groups = groupLineItems(MOCK_INVOICE_DETAILS.line_items)
    const amounts = groups.usage.map((line) => line.amount)

    expect(amounts).toEqual([...amounts].sort((a, b) => b - a))
    expect(groups.usage).toHaveLength(11)
    expect(groups.withinQuota.map((line) => line.id)).toEqual([
      'li_realtime_messages',
      'li_realtime_peak_connections',
      'li_auth_sso_mau',
      'li_image_transformations',
    ])
    expect(groups.fixed).toHaveLength(2)
    expect(groups.credits).toHaveLength(1)
  })

  it('adds up to the invoice totals', () => {
    const groups = groupLineItems(MOCK_INVOICE_DETAILS.line_items)
    const sum = (items: { amount: number }[]) =>
      Math.round(items.reduce((total, item) => total + item.amount, 0) * 100) / 100

    expect(sum(groups.fixed)).toBe(MOCK_INVOICE_DETAILS.totals.fixed)
    expect(sum(groups.usage)).toBe(MOCK_INVOICE_DETAILS.totals.usage)
    expect(sum(groups.credits)).toBe(MOCK_INVOICE_DETAILS.totals.credits)
  })
})

describe('getQuotaCrossingDate', () => {
  const days = [
    { date: '2026-10-16', cumulative_usage: 100 },
    { date: '2026-10-17', cumulative_usage: 250 },
    { date: '2026-10-18', cumulative_usage: 251 },
  ]

  it('returns the first day the running total goes past the included quantity', () => {
    expect(getQuotaCrossingDate(days, 250)).toBe('2026-10-18')
  })

  it('returns null when the quota is never exceeded or there is none', () => {
    expect(getQuotaCrossingDate(days, 1_000)).toBeNull()
    expect(getQuotaCrossingDate(days, undefined)).toBeNull()
  })
})

describe('deriveCumulativeCosts', () => {
  it('only charges usage above the included quantity', () => {
    expect(
      deriveCumulativeCosts([100 * GIB, 250 * GIB, 300 * GIB], {
        includedQuantity: 250 * GIB,
        unitPrice: 0.09,
        priceUnitQuantity: GIB,
      })
    ).toEqual([0, 0, 4.5])
  })

  it('is proportional to usage without an included quantity', () => {
    expect(deriveCumulativeCosts([24, 48], { unitPrice: 0.01344, priceUnitQuantity: 1 })).toEqual([
      24 * 0.01344,
      48 * 0.01344,
    ])
  })
})

describe('breakdown chart', () => {
  const breakdown: MeterBreakdown = {
    meter: 'egress',
    sku: 'uncached',
    from: period.start,
    to: period.end,
    interval: 'day',
    days: [
      { date: '2026-10-16', usage: 200 * GIB, cumulative_usage: 200 * GIB },
      { date: '2026-10-17', usage: 100 * GIB, cumulative_usage: 300 * GIB },
    ],
    projects: [],
    others: null,
    included_quantity: 250 * GIB,
    unit_price: 0.09,
  }

  it('splits running-total bars at the included quantity', () => {
    const bars = getChartBars(breakdown, catalog.egress, {
      metric: 'usage',
      accumulation: 'running_total',
    })
    expect(bars.map(({ within, over }) => ({ within, over }))).toEqual([
      { within: 200 * GIB, over: 0 },
      { within: 250 * GIB, over: 50 * GIB },
    ])
  })

  it('derives costs when the API returns none', () => {
    const bars = getChartBars(breakdown, catalog.egress, {
      metric: 'cost',
      accumulation: 'running_total',
    })
    expect(bars.map((bar) => bar.total)).toEqual([0, 4.5])
  })

  it('describes when the included quota was used up', () => {
    expect(getChartCaption(breakdown, catalog.egress)).toBe(
      'Included 250 GB used up on 17 Oct. Charges start from that day.'
    )
  })

  it('describes current-level meters above quota every day', () => {
    const storage: MeterBreakdown = {
      ...breakdown,
      meter: 'storage_size',
      days: [
        { date: '2026-10-16', usage: 180 * GIB, cumulative_usage: 180 * GIB },
        { date: '2026-10-17', usage: 184 * GIB, cumulative_usage: 364 * GIB },
      ],
      included_quantity: 100 * GIB,
    }
    expect(getChartCaption(storage, catalog.storage_size)).toBe(
      'Above the 100 GB included every day of the period. Billed on the average.'
    )
  })

  it('describes hourly meters without a quota', () => {
    const compute = { ...breakdown, included_quantity: undefined }
    expect(getChartCaption(compute, catalog.compute_hours)).toBe(
      'Charged for every hour, no included quota.'
    )
  })
})

describe('links', () => {
  it('carries the invoice period to the usage page', () => {
    expect(getUsagePeriodUrl('acme', period)).toBe('/org/acme/usage?from=2026-10-16&to=2026-11-16')
  })

  it('carries the meter, sku and period to the meter page', () => {
    expect(getMeterPageUrl('acme', { meter: 'egress', sku: 'uncached', period })).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-10-16T00:00:00Z&to=2026-11-16T00:00:00Z'
    )
    expect(getMeterPageUrl('acme', { meter: 'compute_hours', sku: null, period })).toBe(
      '/org/acme/usage/compute_hours?from=2026-10-16T00:00:00Z&to=2026-11-16T00:00:00Z'
    )
  })

  it('formats the billing period', () => {
    expect(formatBillingPeriod(period)).toBe('16 Oct – 16 Nov 2026')
    expect(
      formatBillingPeriod({ start: '2026-12-16T00:00:00Z', end: '2027-01-16T00:00:00Z' })
    ).toBe('16 Dec 2026 – 16 Jan 2027')
  })
})
