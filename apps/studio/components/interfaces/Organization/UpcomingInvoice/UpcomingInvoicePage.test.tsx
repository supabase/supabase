import { screen } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { UpcomingInvoicePage } from './UpcomingInvoicePage'
import type { ProfileContextType } from '@/lib/profile'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

mockAnimationsApi()

/** The mocked upcoming invoice takes 300 ms. */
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

const renderPage = (organization: Partial<OrganizationResponse>) => {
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
  customRender(<UpcomingInvoicePage slug="acme" />, {
    profileContext: PROFILE_CONTEXT,
    authContext: createMockAuthContext(),
  })
}

describe('UpcomingInvoicePage', () => {
  it('shows so far and the projection, marked as an estimate', async () => {
    renderPage({ plan: { id: 'pro', name: 'Pro' }, usage_billing_enabled: true })

    expect(await screen.findByText('Estimate', undefined, LOAD_TIMEOUT)).toBeInTheDocument()
    // In the header and in the totals
    expect(screen.getAllByText('$202.57')).toHaveLength(2)
    expect(screen.getByRole('img', { name: /Projected ≈ \$398\.12/ })).toBeInTheDocument()
    expect(screen.getByRole('note')).toBeInTheDocument()
    expect(screen.getByText('Spend cap off')).toBeInTheDocument()
    expect(screen.getByText('same, not projected')).toBeInTheDocument()
    // Lines within their included quota aren't listed
    expect(screen.queryByText(/within included quota/)).not.toBeInTheDocument()
    // Quota badges only show with the spend cap on
    expect(screen.queryByText('Over included quota')).not.toBeInTheDocument()
  })

  it('warns that usage over quotas is not charged with the spend cap on', async () => {
    renderPage({ plan: { id: 'pro', name: 'Pro' }, usage_billing_enabled: false })

    expect(await screen.findByText('Spend cap on', undefined, LOAD_TIMEOUT)).toBeInTheDocument()
    expect(
      screen.getByText("Usage over included quotas isn't charged while the spend cap is on")
    ).toBeInTheDocument()
    expect(screen.getAllByText('Projected to go over · not charged').length).toBeGreaterThan(0)
  })

  it("says it isn't available on the Free plan", async () => {
    renderPage({ plan: { id: 'free', name: 'Free' } })

    expect(
      await screen.findByText("Upcoming invoice isn't available on the Free plan")
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open Usage' })).toHaveAttribute(
      'href',
      '/org/acme/usage'
    )
  })
})
