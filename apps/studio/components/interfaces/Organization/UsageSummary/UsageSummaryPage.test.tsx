import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import type { UrlUpdateEvent } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'

import { UsageSummaryPage } from './UsageSummaryPage'
import type { ProfileContextType } from '@/lib/profile'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

mockAnimationsApi()

/** The mocked usage API takes 400 ms per request. */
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
    expect(within(charges).getByText('Day 16 of 30')).toBeVisible()
    expect(within(charges).getByText('+ $25 plan fee on invoice')).toBeVisible()
    expect(
      within(charges).getByText(
        'The tick on each quota bar below marks how far into the cycle you are.'
      )
    ).toBeVisible()
    expect(getHref(within(charges).getByRole('link', { name: 'See upcoming invoice' }))).toBe(
      '/org/acme/upcoming-invoice'
    )
    expect(getHref(within(charges).getByRole('link', { name: 'See past invoices' }))).toBe(
      '/org/acme/billing#invoices'
    )
    expect(screen.getByRole('heading', { name: 'Daily estimated cost by meter' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Export' })).not.toBeInTheDocument()

    const name = within(table).getByRole('link', { name: 'Egress (uncached)' })
    expect(getHref(name)).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-11-16T00:00:00.000Z&to=2026-12-01T13:00:00.000Z'
    )
    // Docs live on the meter page, not next to the meter link
    expect(within(table).queryByRole('link', { name: /Docs/ })).not.toBeInTheDocument()
    expect(within(table).getByText('Compute credits')).toBeVisible()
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

    await user.click(screen.getByRole('checkbox', { name: 'Only over quota or with cost' }))
    expect(getLastUrl()?.get('focus')).toBe('true')
    // Within-quota lines without cost are hidden
    expect(
      within(table).queryByRole('link', { name: 'Monthly active users' })
    ).not.toBeInTheDocument()
    expect(within(table).getByRole('link', { name: 'Egress (uncached)' })).toBeVisible()
  })

  it("shows the fair-use status and doesn't charge over-quota lines with the spend cap on", async () => {
    renderPage({ ...PRO, usage_billing_enabled: false })

    await screen.findByRole('table', {}, LOAD_TIMEOUT)
    expect(
      await screen.findByRole('heading', { name: /grace period until 27 Dec/ }, LOAD_TIMEOUT)
    ).toBeVisible()
    expect(screen.getAllByText('Not charged · spend cap on').length).toBe(4)
    expect(screen.getByRole('link', { name: 'Manage spend cap' })).toBeVisible()
  })

  it('shows quotas as text on Enterprise, without the quota bar note', async () => {
    renderPage({ plan: { id: 'enterprise', name: 'Enterprise' }, usage_billing_enabled: true })

    await screen.findByRole('table', {}, LOAD_TIMEOUT)
    expect(screen.getByRole('region', { name: 'Estimated usage charges' })).toBeVisible()
    expect(screen.queryByText(/The tick on each quota bar/)).not.toBeInTheDocument()
    expect(screen.getByText('165% of 250 GB')).toBeVisible()
  })
})

describe('UsageSummaryPage on the Free plan', () => {
  it('shows quota cards that open their meter, without any amount in dollars', async () => {
    renderPage({ plan: { id: 'free', name: 'Free' } })

    // Over quota first, then by share of quota used
    expect(
      await screen.findByRole('heading', { name: 'Quotas this cycle' }, LOAD_TIMEOUT)
    ).toBeVisible()
    const cards = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(cards.slice(0, 2)).toEqual(['Egress (uncached)', 'Database size · habit-tracker'])
    expect(getHref(screen.getByRole('link', { name: 'Egress (uncached)' }))).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-11-22T00:00:00.000Z&to=2026-12-01T13:00:00.000Z'
    )
    expect(screen.getByText('136% · over quota')).toBeVisible()
    expect(screen.getByText('All projects · 2 of 2 active')).toBeVisible()

    // The fair-use status isn't shown on Free plans for now
    expect(screen.queryByRole('heading', { name: /grace period/ })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Estimated usage charges' })
    ).not.toBeInTheDocument()
    expect(document.body.textContent).not.toContain('$')
  })
})
