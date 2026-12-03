import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import type { UrlUpdateEvent } from 'nuqs/adapters/testing'
import { describe, expect, it, vi } from 'vitest'

import { UsageSummaryPage } from './UsageSummaryPage'
import type { ProfileContextType } from '@/lib/profile'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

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
  it('shows the cost ledger with a Docs button and meter link on every line item', async () => {
    renderPage(PRO)

    const table = await screen.findByRole('table', {}, LOAD_TIMEOUT)
    expect(screen.getAllByText('$177.57').length).toBeGreaterThan(0)
    expect(screen.getByText('4 line items')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Daily estimated cost' })).toBeVisible()

    const docs = within(table).getByRole('link', { name: 'Docs: Egress (uncached)' })
    expect(docs).toHaveAttribute('target', '_blank')
    const name = within(table).getByRole('link', { name: 'Egress (uncached)' })
    expect(getHref(name)).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-11-16T00:00:00.000Z&to=2026-12-01T13:00:00.000Z'
    )
    // No control is nested inside the line item link
    expect(within(name).queryAllByRole('link')).toHaveLength(0)
    expect(within(table).getByText('Compute credits')).toBeVisible()
    expect(within(table).getByText('Excludes the $25 Pro plan fee and taxes')).toBeVisible()
  })

  it('writes the chart grouping and the line item filter to the URL', async () => {
    const user = userEvent.setup()
    const { getLastUrl } = renderPage(PRO)
    const table = await screen.findByRole('table', {}, LOAD_TIMEOUT)

    await user.click(screen.getByRole('radio', { name: 'Project' }))
    expect(getLastUrl()?.get('group')).toBe('project')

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

  it('shows quotas as text on Enterprise, with the quota card last', async () => {
    renderPage({ plan: { id: 'enterprise', name: 'Enterprise' }, usage_billing_enabled: true })

    await screen.findByRole('table', {}, LOAD_TIMEOUT)
    const cardHeadings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(cardHeadings.slice(0, 3)).toEqual([
      'Estimated usage charges',
      'Largest cost driver',
      'Over included quota',
    ])
    expect(screen.getByText('165% of 250 GB')).toBeVisible()
  })
})

describe('UsageSummaryPage on the Free plan', () => {
  it('shows the fair-use status and quota cards, without any amount in dollars', async () => {
    renderPage({ plan: { id: 'free', name: 'Free' } })

    expect(
      await screen.findByRole(
        'heading',
        { name: 'Your organization is in a grace period until 30 Dec' },
        LOAD_TIMEOUT
      )
    ).toBeVisible()
    const steps = screen.getByRole('list', { name: 'Fair-use steps' })
    expect(within(steps).getAllByRole('listitem')[1]).toHaveAttribute('aria-current', 'step')
    expect(screen.getByRole('link', { name: 'Upgrade to Pro' })).toBeVisible()
    expect(getHref(screen.getByRole('link', { name: "What's driving egress" }))).toBe(
      '/org/acme/usage/egress?sku=uncached&from=2026-11-22T00:00:00.000Z&to=2026-12-01T13:00:00.000Z'
    )

    // Over quota first, then by share of quota used
    const cards = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(cards.slice(0, 2)).toEqual(['Egress (uncached)', 'Database size · habit-tracker'])
    expect(screen.getByText('136% · over quota')).toBeVisible()
    expect(screen.getByText('All projects · 2 of 2 active')).toBeVisible()

    expect(document.body.textContent).not.toContain('$')
  })
})
