import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import type { UrlUpdateEvent } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'

import { UsageSummaryPage } from './UsageSummaryPage'
import { createUsageSummaryResponse } from './UsageSummaryPage.fixture'
import { USAGE_CATALOG_FIXTURE } from '@/data/usage-insights/usage-catalog.fixture'
import type { ProfileContextType } from '@/lib/profile'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

mockAnimationsApi()

const LOAD_TIMEOUT = { timeout: 3000 }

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
const PROJECT: ProjectDetailResponse = {
  cloud_provider: 'AWS',
  connectionString: 'postgresql://postgres:password@db.default.supabase.co:5432/postgres',
  db_host: 'db.default.supabase.co',
  dbVersion: 'supabase-postgres-15.1.0',
  high_availability: false,
  id: 1,
  infra_compute_size: 'micro',
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  name: 'Production',
  organization_id: 1,
  ref: 'default',
  region: 'us-east-1',
  restUrl: 'https://default.supabase.co',
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: '2026-01-01T00:00:00.000Z',
}

const renderPage = (organization: Partial<OrganizationResponse>, searchParams = '') => {
  // Feature gates for the invoice links
  mswServer.use(
    http.get('*/api/enabled-features-overrides', () =>
      HttpResponse.json<{ disabled_features: string[] }>({ disabled_features: [] })
    )
  )
  const plan = organization.plan?.id === 'free' ? 'free' : 'pro'
  mswServer.use(
    http.get('*/v2/usage/catalog', () => HttpResponse.json(USAGE_CATALOG_FIXTURE)),
    http.get('*/v2/organizations/:slug/usage/summary', () =>
      HttpResponse.json(
        createUsageSummaryResponse(plan, {
          usageBillingEnabled: organization.usage_billing_enabled ?? true,
        })
      )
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
        createMockOrganizationResponse({ id: 1, slug: 'acme', name: 'Acme', ...organization }),
      ]),
  })
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>()
  customRender(<UsageSummaryPage slug="acme" />, {
    profileContext: PROFILE_CONTEXT,
    authContext: createMockAuthContext(),
    nuqs: { hasMemory: true, searchParams, onUrlUpdate },
  })
  return { getLastUrl: () => onUrlUpdate.mock.lastCall?.[0].searchParams }
}

/** Router links percent-encode the query string. */
const getHref = (link: HTMLElement) => decodeURIComponent(link.getAttribute('href') ?? '')

const PRO = { plan: { id: 'pro' as const, name: 'Pro' }, usage_billing_enabled: true }

describe('UsageSummaryPage on paid plans', () => {
  it('shows the estimated charges in the header and a card with its cost for every meter', async () => {
    renderPage(PRO)

    const cards = await screen.findByRole('list', { name: 'Usage by meter' }, LOAD_TIMEOUT)
    const charges = screen.getByRole('region', { name: 'Estimated usage charges' })
    expect(within(charges).getByText('$177.57')).toBeVisible()
    expect(within(charges).getByText(/^Day \d+ of 31$/)).toBeVisible()
    expect(within(charges).getByText('+ $25 plan fee on invoice')).toBeVisible()
    expect(getHref(within(charges).getByRole('link', { name: 'See upcoming invoice' }))).toBe(
      '/org/acme/upcoming-invoice'
    )
    expect(screen.getByRole('heading', { name: 'Daily estimated cost by meter' })).toBeVisible()

    expect(getHref(within(cards).getByRole('link', { name: 'Uncached egress' }))).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-12-01T00:00:00.000Z&to=2026-12-04T13:00:00.000Z'
    )
    expect(within(cards).getByText('165% · over quota')).toBeVisible()
    expect(within(cards).getAllByText(/^Est\. cost \$/).length).toBeGreaterThan(0)
  })

  it('writes the cumulative chart to the URL', async () => {
    const user = userEvent.setup()
    const { getLastUrl } = renderPage(PRO)
    await screen.findByRole('list', { name: 'Usage by meter' }, LOAD_TIMEOUT)

    await user.click(screen.getByRole('checkbox', { name: 'Cumulative' }))
    expect(getLastUrl()?.get('cum')).toBe('true')
    expect(
      screen.getByRole('heading', { name: 'Cumulative estimated cost by meter' })
    ).toBeVisible()
  })

  it('shows the fair-use status with the spend cap on', async () => {
    renderPage({
      ...PRO,
      usage_billing_enabled: false,
      restriction_status: 'grace_period',
      restriction_data: {
        report_date: '2026-12-02T00:00:00.000Z',
        grace_period_end: '2026-12-27T00:00:00.000Z',
        billing_period_end: '2027-01-01T00:00:00.000Z',
        violations: ['exceed_egress_quota'],
        violation_data: { exceed_egress_quota: { current: 412.5, limit: 250 } },
      },
    })

    await screen.findByRole('list', { name: 'Usage by meter' }, LOAD_TIMEOUT)
    expect(
      await screen.findByRole('heading', { name: /grace period until 27 Dec/ }, LOAD_TIMEOUT)
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Manage spend cap' })).toBeVisible()
  })
})

describe('UsageSummaryPage on the Free plan', () => {
  it('shows a pace card per meter, without any amount in dollars', async () => {
    renderPage({ plan: { id: 'free', name: 'Free' } })

    const cards = await screen.findByRole('list', { name: 'Usage by meter' }, LOAD_TIMEOUT)
    expect(within(cards).getByRole('link', { name: 'Uncached egress' })).toBeVisible()
    expect(within(cards).getAllByText(/^Above pace \d+ of \d+ days$/).length).toBeGreaterThan(0)
    expect(within(cards).getAllByText('of 5 GB').length).toBeGreaterThan(0)
    expect(within(cards).getAllByText(/^even pace /).length).toBeGreaterThan(0)

    expect(screen.queryByRole('heading', { name: /grace period/ })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Estimated usage charges' })
    ).not.toBeInTheDocument()
    expect(document.body.textContent).not.toContain('$')
  })
})
