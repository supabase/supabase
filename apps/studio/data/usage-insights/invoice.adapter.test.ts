import { describe, expect, it } from 'vitest'

import { toInvoiceDetails, type InvoiceResponse } from './invoice-details.adapter'
import { toMeterBreakdown, type UsageMeterResponse } from './meter-breakdown.adapter'
import { toMeterCatalog } from './meter-catalog.adapter'
import { toUpcomingInvoice, type UpcomingInvoiceResponse } from './upcoming-invoice.adapter'
import { toUpcomingLineBreakdown } from './upcoming-line-breakdown.adapter'
import { USAGE_CATALOG_FIXTURE } from './usage-catalog.fixture'

const catalog = toMeterCatalog({
  ...USAGE_CATALOG_FIXTURE,
  data: USAGE_CATALOG_FIXTURE.data.map((meter) =>
    // Database size is billed on the average size over the cycle
    meter.id === 'db_size'
      ? {
          ...meter,
          attributes: {
            ...meter.attributes,
            price_unit: { unit: 'GB', conversion: 'divide_by_cycle_hours' },
          },
        }
      : meter
  ),
})

type InvoiceLine = InvoiceResponse['data']['attributes']['line_items'][number]

const period = { start: '2026-11-16T00:00:00Z', end: '2026-12-16T00:00:00Z' }

const line = (overrides: Partial<InvoiceLine>): InvoiceLine => ({
  id: 'line',
  category: 'usage',
  name: 'Line',
  description: '',
  meter: null,
  variant: null,
  period,
  quantity: 0,
  included_quantity: null,
  pricing: null,
  amount_before_adjustments: 0,
  adjustments_amount: 0,
  amount: 0,
  prepaid_credits_applied: 0,
  total: 0,
  ...overrides,
})

const invoiceResponse = (lines: InvoiceLine[]): InvoiceResponse => ({
  data: {
    id: 'in_1',
    type: 'invoice',
    attributes: {
      number: 'INV-1',
      status: 'paid',
      currency: 'USD',
      invoice_date: '2026-12-16T00:00:00Z',
      invoice_pdf: null,
      amount_due: 0,
      amount_refunded: 0,
      credit_notes_applied: 0,
      prepaid_credits_applied: 5,
      subtotal: 100,
      total: 108,
      payment_details: null,
      line_items: lines,
    },
  },
})

describe('toInvoiceDetails', () => {
  it("converts the price unit to the meter's base unit and prices by the pricing model", () => {
    const invoice = toInvoiceDetails(
      invoiceResponse([
        line({
          id: 'egress',
          meter: 'egress',
          variant: 'uncached',
          quantity: 412.6,
          included_quantity: 250,
          pricing: { model: 'unit', unit_price: 0.09 },
          amount: 14.63,
        }),
        line({
          id: 'db',
          meter: 'db_size',
          variant: 'default',
          quantity: 12,
          pricing: { model: 'unit', unit_price: 0.125 },
          amount: 1.5,
        }),
      ]),
      catalog
    )

    const [egress, db] = invoice.line_items
    expect(egress).toMatchObject({
      type: 'usage',
      meter: 'egress',
      sku: 'uncached',
      quantity: 412_600_000_000,
      included_quantity: 250_000_000_000,
      quantity_basis: 'total',
      unit_price: 0.09,
    })
    expect(db).toMatchObject({ quantity: 12_000_000_000, quantity_basis: 'average' })
  })

  it('splits fixed and usage totals, and shows the prepaid credits as a credit line', () => {
    const invoice = toInvoiceDetails(
      invoiceResponse([
        line({ id: 'plan', category: 'fixed', name: 'Pro plan', quantity: 1, amount: 25 }),
        line({ id: 'egress', meter: 'egress', variant: 'uncached', quantity: 1, amount: 75 }),
      ]),
      catalog
    )

    expect(invoice.totals).toEqual({ fixed: 25, usage: 75, credits: -5, tax: 8, total: 108 })
    expect(invoice.line_items.map((item) => item.type)).toEqual(['fixed', 'usage', 'credit'])
    expect(invoice.line_items[0]).toMatchObject({ fixed_kind: 'plan' })
    expect(invoice).toMatchObject({
      status: 'paid',
      period_start: period.start,
      period_end: period.end,
    })
  })
})

describe('toUpcomingInvoice', () => {
  const organization = { planId: 'pro', planName: 'Pro', isSpendCapEnabled: true } as const
  const through = '2026-12-01T13:00:00Z'

  const response = (): UpcomingInvoiceResponse =>
    ({
      data: {
        id: 'upcoming',
        type: 'upcoming_invoice',
        attributes: {
          billing_cycle_start: period.start,
          billing_cycle_end: period.end,
          current_costs: {
            fixed_fees: {
              line_items: [
                {
                  name: 'Pro plan',
                  description: 'Pro plan fee',
                  period,
                  pre_tax_amount: 25,
                  pre_tax_amount_before_discount: 25,
                },
              ],
            },
            usage: {
              line_items: [
                line({
                  id: 'egress',
                  meter: 'egress',
                  variant: 'uncached',
                  quantity: 300,
                  included_quantity: 250,
                  pricing: { model: 'unit', unit_price: 0.09 },
                  amount: 4.5,
                  period: { start: period.start, end: through },
                }),
              ],
            },
          },
          projected_costs: {
            projected_in_remaining_cycle: 6,
            usage: {
              line_items: [
                {
                  meter: 'egress',
                  variant: 'uncached',
                  name: 'Egress',
                  description: '',
                  period,
                  pre_tax_amount: 6,
                  pre_tax_amount_before_discount: 6,
                  quantity: 100,
                  unit_price_desc: '$0.09 / GB',
                },
              ],
            },
          },
          prepaid_credits: { kind: 'without_forecast', actual_withdrawn_in_elapsed_cycle: 0 },
        },
      },
    }) as unknown as UpcomingInvoiceResponse

  it('adds the projection of a line to what it has so far, without any range', () => {
    const invoice = toUpcomingInvoice(response(), catalog, organization)
    const usage = invoice.line_items.find((item) => item.type === 'usage')

    expect(usage).toMatchObject({
      quantity: 300_000_000_000,
      amount: 4.5,
      not_charged_reason: 'spend_cap',
      projection: {
        usage: { point: 400_000_000_000, low: 400_000_000_000, high: 400_000_000_000 },
        cost: { point: 10.5, low: 10.5, high: 10.5 },
      },
    })
    expect(invoice.totals.projected?.total).toEqual({ point: 25 + 10.5, low: 35.5, high: 35.5 })
    expect(invoice.totals).toMatchObject({ fixed: 25, usage: 4.5, total: 29.5 })
  })

  it('reads the watermark from the end of the usage lines', () => {
    const invoice = toUpcomingInvoice(response(), catalog, organization)
    expect(invoice).toMatchObject({
      data_through: new Date(through).toISOString(),
      complete_days: 15,
      plan: { id: 'pro', name: 'Pro' },
      spend_cap_enabled: true,
    })
  })
})

describe('meter breakdown', () => {
  const day = (date: string, value: number) => ({
    id: date,
    type: 'usage_data_point' as const,
    attributes: {
      timestamp: `${date}T00:00:00Z`,
      value,
      partial: false,
      breakdown: {},
      variants: [],
    },
  })
  const meterResponse = (total: number): UsageMeterResponse => ({
    data: [day('2026-11-16', 10), day('2026-11-17', 30)],
    meta: { total } as UsageMeterResponse['meta'],
  })
  const projects = (next: string | null) =>
    ({
      data: [
        {
          id: 'abc',
          type: 'usage_project',
          attributes: { name: 'Web', value: 25, series: null },
        },
        {
          id: 'def',
          type: 'usage_project',
          attributes: { name: null, value: 5, series: null },
        },
      ],
      links: { next, prev: null },
    }) as never

  it('runs the total over summed meters, and sums the rest into others only with more pages', () => {
    const entry = catalog['egress']
    const window = { sku: null, from: period.start, to: period.end }

    const withMore = toMeterBreakdown(
      { meter: meterResponse(50), projects: projects('/next') },
      entry,
      window
    )
    expect(withMore.days).toEqual([
      { date: '2026-11-16', usage: 10, cumulative_usage: 10 },
      { date: '2026-11-17', usage: 30, cumulative_usage: 40 },
    ])
    expect(withMore.projects.map((project) => project.name)).toEqual(['Web', 'def'])
    expect(withMore.others).toEqual({ count: null, usage: 20, cost: 0 })

    const complete = toMeterBreakdown(
      { meter: meterResponse(30), projects: projects(null) },
      entry,
      window
    )
    expect(complete.others).toBeNull()
  })

  it('keeps levels as their daily value, and fills the whole period for the upcoming invoice', () => {
    const breakdown = toMeterBreakdown(
      { meter: meterResponse(30), projects: projects(null) },
      catalog['db_size'],
      { sku: null, from: period.start, to: period.end }
    )
    expect(breakdown.days.map((entry) => entry.cumulative_usage)).toEqual([10, 30])

    const upcoming = toUpcomingLineBreakdown(breakdown, {
      lineId: 'db',
      periodStart: period.start,
      periodEnd: period.end,
    })
    expect(upcoming.days).toHaveLength(30)
    expect(upcoming.days.filter((entry) => entry.actual !== null)).toHaveLength(2)
    expect(upcoming.days[2].actual).toBeNull()
    expect(upcoming.projects[0].so_far.usage).toBe(25)
  })
})
