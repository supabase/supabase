import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import type { UrlUpdateEvent } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'

import { UsageSummaryPage } from './UsageSummaryPage'
import { createEgressMeterResponse, createUsageSummaryResponse } from './UsageSummaryPage.fixture'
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
    ),
    http.get('*/v2/organizations/:slug/usage/meters/:meter', () =>
      HttpResponse.json(createEgressMeterResponse(plan))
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
  it('shows the estimated charges in the header and a meter link on every line item', async () => {
    renderPage(PRO)

    const table = await screen.findByRole('table', {}, LOAD_TIMEOUT)
    const charges = screen.getByRole('region', { name: 'Estimated usage charges' })
    expect(within(charges).getByText('$177.57')).toBeVisible()
    expect(within(charges).getByText(/^Day \d+ of 31$/)).toBeVisible()
    expect(within(charges).getByText('+ $25 plan fee on invoice')).toBeVisible()
    expect(getHref(within(charges).getByRole('link', { name: 'See upcoming invoice' }))).toBe(
      '/org/acme/upcoming-invoice'
    )
    expect(getHref(within(charges).getByRole('link', { name: 'See past invoices' }))).toBe(
      '/org/acme/billing#invoices'
    )
    expect(screen.getByRole('heading', { name: 'Daily estimated cost by meter' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument()

    const name = within(table).getByRole('link', { name: 'Uncached egress' })
    expect(getHref(name)).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-12-01T00:00:00.000Z&to=2026-12-04T13:00:00.000Z'
    )
    expect(within(table).getByRole('link', { name: 'Open Uncached egress' })).toBeVisible()
    const docs = within(table).getByRole('link', { name: 'Docs: Uncached egress' })
    expect(docs).toHaveAttribute('target', '_blank')
    expect(within(table).getByText('Excludes the $25 Pro plan fee and taxes')).toBeVisible()
  })

  it('writes the cumulative chart and the line item filter to the URL', async () => {
    const user = userEvent.setup()
    const { getLastUrl } = renderPage(PRO)
    const table = await screen.findByRole('table', {}, LOAD_TIMEOUT)

    // The chart is always by meter
    expect(screen.queryByRole('radio', { name: 'Project' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Cumulative' }))
    expect(getLastUrl()?.get('cum')).toBe('true')
    expect(
      screen.getByRole('heading', { name: 'Cumulative estimated cost by meter' })
    ).toBeVisible()

    const toggle = screen.getByRole('button', { name: 'Only over quota or with cost' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await user.click(toggle)
    expect(getLastUrl()?.get('issues')).toBe('1')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    // Within-quota lines without cost are hidden, and so are the groups left empty
    expect(
      within(table).queryByRole('link', { name: 'Monthly active users' })
    ).not.toBeInTheDocument()
    expect(
      within(table).queryByRole('rowgroup', { name: 'Realtime & Auth' })
    ).not.toBeInTheDocument()
    expect(within(table).getByRole('link', { name: 'Uncached egress' })).toBeVisible()
  })

  it("shows the fair-use status and doesn't charge over-quota lines with the spend cap on", async () => {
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

    await screen.findByRole('table', {}, LOAD_TIMEOUT)
    expect(
      await screen.findByRole('heading', { name: /grace period until 27 Dec/ }, LOAD_TIMEOUT)
    ).toBeVisible()
    expect(screen.getAllByText('· not charged').length).toBe(1)
    expect(screen.getByRole('link', { name: 'Manage spend cap' })).toBeVisible()
  })

  it('shows the quota and the cycle chart on Enterprise too, without a progress bar', async () => {
    renderPage({ plan: { id: 'enterprise', name: 'Enterprise' }, usage_billing_enabled: true })

    await screen.findByRole('table', {}, LOAD_TIMEOUT)
    expect(screen.getByRole('region', { name: 'Estimated usage charges' })).toBeVisible()
    expect(screen.queryByText(/The tick on each quota bar/)).not.toBeInTheDocument()
    expect(screen.getByText('165%')).toBeVisible()
    expect(screen.getAllByText('of 250 GB').length).toBeGreaterThan(0)
    expect(
      screen.getByRole('img', { name: /^Uncached egress: .*165% of 250 GB after/ })
    ).toBeVisible()
  })
})

describe('UsageSummaryPage on the Free plan', () => {
  it('shows the quotas table grouped by status, without any amount in dollars', async () => {
    renderPage({ plan: { id: 'free', name: 'Free' } })

    const table = await screen.findByRole('table', { name: 'Quotas' }, LOAD_TIMEOUT)
    // No summary cards, no chart: header, quotas table, footer
    expect(screen.queryByRole('heading', { name: 'Quotas this cycle' })).not.toBeInTheDocument()

    // Over, close, then within quota. Each group lists its quotas by share used.
    const groups = within(table)
      .getAllByRole('rowgroup')
      .filter((group) => group.hasAttribute('aria-label'))
    expect(groups.map((group) => group.getAttribute('aria-label'))).toEqual([
      'Over quota',
      'Close to quota (80% or more)',
      'Within quota',
    ])
    expect(within(groups[0]).getByText('1 quota')).toBeVisible()
    expect(within(groups[0]).getByRole('link', { name: 'Uncached egress' })).toBeVisible()
    expect(within(groups[0]).getByText('Over quota', { selector: 'div' })).toBeVisible()
    expect(within(groups[1]).getByRole('link', { name: 'Database size' })).toBeVisible()
    expect(getHref(within(table).getByRole('link', { name: 'Open Uncached egress' }))).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-12-01T00:00:00.000Z&to=2026-12-04T13:00:00.000Z'
    )
    expect(within(table).getByRole('link', { name: 'Docs: Uncached egress' })).toBeVisible()
    expect(within(table).getByText('136%')).toBeVisible()
    expect(within(table).getAllByText('of 5 GB').length).toBeGreaterThan(0)
    expect(
      within(table).getByRole('img', { name: /^Uncached egress:.* after \d+ of \d+ days$/ })
    ).toBeVisible()

    // The fair-use status isn't shown on Free plans for now
    expect(screen.queryByRole('heading', { name: /grace period/ })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Estimated usage charges' })
    ).not.toBeInTheDocument()
    expect(document.body.textContent).not.toContain('$')
  })

  it('only shows quotas that are over or near, and writes the filter to the URL', async () => {
    const user = userEvent.setup()
    const { getLastUrl } = renderPage({ plan: { id: 'free', name: 'Free' } })
    const table = await screen.findByRole('table', { name: 'Quotas' }, LOAD_TIMEOUT)
    expect(within(table).getByRole('rowgroup', { name: 'Within quota' })).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Only over or near quota' }))
    expect(getLastUrl()?.get('issues')).toBe('1')
    expect(within(table).queryByRole('rowgroup', { name: 'Within quota' })).not.toBeInTheDocument()
    expect(within(table).getByRole('rowgroup', { name: 'Over quota' })).toBeVisible()
    expect(
      within(table).getByRole('rowgroup', { name: 'Close to quota (80% or more)' })
    ).toBeVisible()
  })
})
