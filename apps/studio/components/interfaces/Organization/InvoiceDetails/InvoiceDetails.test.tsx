import { screen, within } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'

import { InvoiceDetails } from './InvoiceDetails'
import { USAGE_CATALOG_FIXTURE } from '@/data/usage-insights/usage-catalog.fixture'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']

const period = { start: '2026-11-16T00:00:00Z', end: '2026-12-16T00:00:00Z' }

const INVOICE = {
  data: {
    id: 'in_1',
    type: 'invoice',
    attributes: {
      number: 'INV-0042',
      status: 'paid',
      currency: 'USD',
      invoice_date: period.end,
      invoice_pdf: null,
      amount_due: 0,
      amount_refunded: 0,
      credit_notes_applied: 0,
      prepaid_credits_applied: 0,
      subtotal: 39.63,
      total: 39.63,
      payment_details: null,
      line_items: [
        {
          id: 'plan',
          category: 'fixed',
          name: 'Pro plan',
          description: 'Pro plan',
          meter: null,
          variant: null,
          period,
          quantity: 1,
          included_quantity: null,
          pricing: { model: 'unit', unit_price: 25 },
          amount_before_adjustments: 25,
          adjustments_amount: 0,
          amount: 25,
          prepaid_credits_applied: 0,
          total: 25,
        },
        {
          id: 'egress',
          category: 'usage',
          name: 'Egress',
          description: 'Uncached egress',
          meter: 'egress',
          variant: 'uncached',
          period,
          quantity: 412.6,
          included_quantity: 250,
          pricing: { model: 'unit', unit_price: 0.09 },
          amount_before_adjustments: 14.63,
          adjustments_amount: 0,
          amount: 14.63,
          prepaid_credits_applied: 0,
          total: 14.63,
        },
      ],
    },
  },
}

describe('InvoiceDetails', () => {
  it('shows the invoice from the v2 endpoint with its quantity in the meter unit', async () => {
    mswServer.use(
      http.get('*/v2/usage/catalog', () => HttpResponse.json(USAGE_CATALOG_FIXTURE)),
      http.get('*/v2/organizations/acme/invoices/in_1', () => HttpResponse.json(INVOICE))
    )
    // The selected organization is looked up through the project, which isn't needed here
    mswServer.use(
      http.get('*/platform/projects/:ref', () => HttpResponse.json(null, { status: 404 }))
    )
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () =>
        HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 1, slug: 'acme', name: 'Acme' }),
        ]),
    })

    customRender(<InvoiceDetails slug="acme" invoiceId="in_1" />)

    expect(await screen.findByText('Invoice INV-0042')).toBeVisible()
    expect(screen.getByText('412.6 GB')).toBeVisible()
    expect(screen.getByText('250 GB included')).toBeVisible()
    const totals = screen.getByText('Fixed charges', { selector: 'dt' }).closest('dl')
    expect(totals).not.toBeNull()
    expect(within(totals as HTMLElement).getByText('$25.00')).toBeVisible()
  })
})
