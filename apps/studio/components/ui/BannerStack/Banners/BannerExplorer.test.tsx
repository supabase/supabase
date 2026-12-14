import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { platformComponents } from 'api-types'
import { consentState } from 'common/consent-state'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest'

import { BannerStackProvider } from '../BannerStackProvider'
import { BannerExplorer } from './BannerExplorer'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { renderRoute } from '@/tests/lib/route-render'

type ProjectDetailResponse = platformComponents['schemas']['ProjectDetailResponse_Output']
type OrganizationResponse = platformComponents['schemas']['OrganizationResponse_Output']

const PROJECT_MOCK: ProjectDetailResponse = {
  id: 1,
  ref: 'proj-123',
  organization_id: 42,
  name: 'Test Project',
  status: 'ACTIVE_HEALTHY',
  cloud_provider: 'AWS',
  region: 'us-east-1',
  db_host: 'db.proj-123.supabase.co',
  restUrl: 'https://proj-123.supabase.co/rest/v1/',
  inserted_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  subscription_id: 'sub_123',
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  high_availability: false,
  integration_source: null,
  connectionString: 'postgresql://postgres@localhost:5432/postgres',
  is_hibernating: false,
}

describe('BannerExplorer', () => {
  let telemetryRequests: Array<{ action: string; groups: Record<string, string> }>

  beforeEach(() => {
    const previousConsent = consentState.hasConsented
    consentState.hasConsented = true
    onTestFinished(() => {
      consentState.hasConsented = previousConsent
    })

    telemetryRequests = []
    addAPIMock({
      method: 'post',
      path: '/platform/telemetry/event',
      response: async ({ request }) => {
        telemetryRequests.push(
          (await request.json()) as { action: string; groups: Record<string, string> }
        )
        return HttpResponse.json<Record<string, never>>({}, { status: 201 })
      },
    })
  })

  it('delays explorer_banner_exposed until the organization resolves and fires only once per page load', async () => {
    let orgRequestStarted!: () => void
    const orgRequested = new Promise<void>((resolve) => {
      orgRequestStarted = resolve
    })
    let resolveOrgs!: () => void
    const orgsGate = new Promise<void>((resolve) => {
      resolveOrgs = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<ProjectDetailResponse>(PROJECT_MOCK),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: async () => {
        orgRequestStarted()
        await orgsGate
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 42, slug: 'acme-org' }),
        ])
      },
    })

    const createBannerRoute = () =>
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: () => (
          <BannerStackProvider>
            <BannerExplorer />
          </BannerStackProvider>
        ),
      })

    const { unmount } = await renderRoute(createBannerRoute(), {
      routeId: '/project/$ref/',
      url: '/project/proj-123',
      authContext: createMockAuthContext(),
      profileContext: createMockProfileContext(),
    })

    await orgRequested
    await act(async () => {})
    expect(telemetryRequests).toEqual([])

    resolveOrgs()

    await waitFor(() => {
      expect(telemetryRequests).toHaveLength(1)
    })
    expect(telemetryRequests[0]).toMatchObject({
      action: 'explorer_banner_exposed',
      groups: { project: 'proj-123', organization: 'acme-org' },
    })

    // Remounting in the same page load must not fire a second exposure event.
    unmount()
    await renderRoute(createBannerRoute(), {
      routeId: '/project/$ref/',
      url: '/project/proj-123',
      authContext: createMockAuthContext(),
      profileContext: createMockProfileContext(),
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Enable Explorer' }))
    })

    await waitFor(() => {
      expect(telemetryRequests).toHaveLength(2)
    })
    expect(telemetryRequests.map((req) => req.action)).toEqual([
      'explorer_banner_exposed',
      'explorer_banner_cta_button_clicked',
    ])
  })
})
