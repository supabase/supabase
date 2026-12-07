import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'

import { UpcomingInvoicePage } from './UpcomingInvoicePage'
import { USAGE_CATALOG_FIXTURE } from '@/data/usage-insights/usage-catalog.fixture'
import type { ProfileContextType } from '@/lib/profile'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

const period = { start: '2026-11-16T00:00:00Z', end: '2026-12-16T00:00:00Z' }
const through = '2026-12-01T13:00:00Z'

const PROFILE_CONTEXT: ProfileContextType = {
  profile: {
    id: 1,
    auth0_id: 'auth0|test',
    gotrue_id: 'gotrue-test',
    username: 'testuser',
    primary_email: 'test@example.com',
    first_name: null,
    last_name: null,
    mobile: null,
    is_alpha_user: false,
    is_sso_user: false,
    disabled_features: [],
    free_project_limit: null,
  },
  error: null,
  isLoading: false,
  isError: false,
  isSuccess: true,
}

// `useParams` is mocked to `{ ref: 'default' }`, so the organization is found through the project
const PROJECT = {
  id: 1,
  ref: 'default',
  name: 'Production',
  organization_id: 1,
  status: 'ACTIVE_HEALTHY',
} as ProjectDetailResponse

const UPCOMING = {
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
            {
              id: 'egress',
              category: 'usage',
              name: 'Egress',
              description: 'Uncached egress',
              meter: 'egress',
              variant: 'uncached',
              period: { start: period.start, end: through },
              quantity: 300,
              included_quantity: 250,
              pricing: { model: 'unit', unit_price: 0.09 },
              amount_before_adjustments: 4.5,
              adjustments_amount: 0,
              amount: 4.5,
              prepaid_credits_applied: 0,
              total: 4.5,
            },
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
}

const meterDay = (date: string, value: number) => ({
  id: date,
  type: 'usage_data_point',
  attributes: {
    timestamp: `${date}T00:00:00Z`,
    value,
    partial: false,
    breakdown: {},
    variants: [],
  },
})

describe('UpcomingInvoicePage', () => {
  it('shows the amounts so far and the projected amounts of the v2 endpoint', async () => {
    mswServer.use(
      http.get('*/v2/usage/catalog', () => HttpResponse.json(USAGE_CATALOG_FIXTURE)),
      http.get('*/v2/organizations/acme/invoices/upcoming', () => HttpResponse.json(UPCOMING)),
      http.get('*/v2/organizations/acme/usage/meters/egress', () =>
        HttpResponse.json({
          data: [meterDay('2026-11-16', 100e9), meterDay('2026-11-17', 200e9)],
          meta: { total: 300e9 },
        })
      ),
      http.get('*/v2/organizations/acme/usage/meters/egress/projects', () =>
        HttpResponse.json({
          data: [
            {
              id: 'abc',
              type: 'usage_project',
              attributes: { name: 'Web', value: 300e9, series: null },
            },
          ],
          links: { next: null, prev: null },
          meta: {},
        })
      )
    )
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<ProjectDetailResponse>(PROJECT),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () =>
        HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({
            id: 1,
            slug: 'acme',
            name: 'Acme',
            plan: { id: 'pro', name: 'Pro' },
            usage_billing_enabled: true,
          }),
        ]),
    })

    customRender(<UpcomingInvoicePage slug="acme" />, {
      profileContext: PROFILE_CONTEXT,
      authContext: createMockAuthContext(),
    })

    // $25 plan fee + $4.50 egress so far, and $6 more projected for egress
    expect((await screen.findAllByText('$29.50')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('≈ $35.50').length).toBeGreaterThan(0)
    expect(screen.queryByText(/Likely between/)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Egress/ }))
    expect(await screen.findByText('Web')).toBeVisible()
  })
})
