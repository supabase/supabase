import { act, screen, waitFor } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { posthogClient } from 'common'
import { consentState } from 'common/consent-state'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import { Telemetry } from './telemetry'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

const createProjectDetail = (
  overrides: Partial<ProjectDetailResponse> = {}
): ProjectDetailResponse => ({
  id: 1,
  ref: 'abc',
  organization_id: 42,
  name: 'Test Project',
  status: 'ACTIVE_HEALTHY',
  cloud_provider: 'AWS',
  region: 'us-east-1',
  db_host: 'db.abc.supabase.co',
  restUrl: 'https://abc.supabase.co',
  inserted_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  subscription_id: 'subscription-1',
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  high_availability: false,
  integration_source: null,
  infra_compute_size: 'micro',
  connectionString: 'postgresql://postgres:password@db.abc.supabase.co:5432/postgres',
  ...overrides,
})

function SelectedOrgProbe() {
  const { data: organization } = useSelectedOrganizationQuery()
  return <output aria-label="selected-org">{organization?.slug ?? 'pending'}</output>
}

describe('Telemetry (platform pageviews)', () => {
  let capturePageViewSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    const previousHasConsented = consentState.hasConsented
    const previousShowConsentToast = consentState.showConsentToast
    const previousUrl = window.location.pathname + window.location.search

    consentState.hasConsented = true
    consentState.showConsentToast = false

    const initSpy = vi.spyOn(posthogClient, 'init').mockImplementation(() => {})
    const identifySpy = vi.spyOn(posthogClient, 'identify').mockImplementation(() => {})
    const capturePageLeaveSpy = vi
      .spyOn(posthogClient, 'capturePageLeave')
      .mockImplementation(() => {})
    capturePageViewSpy = vi.spyOn(posthogClient, 'capturePageView').mockImplementation(() => {})

    onTestFinished(() => {
      consentState.hasConsented = previousHasConsented
      consentState.showConsentToast = previousShowConsentToast
      window.history.replaceState(null, '', previousUrl)
      initSpy.mockRestore()
      identifySpy.mockRestore()
      capturePageLeaveSpy.mockRestore()
      capturePageViewSpy.mockRestore()
    })

    addAPIMock({
      method: 'post',
      path: '/platform/telemetry/identify',
      response: () => new HttpResponse(null, { status: 201 }),
    })
  })

  it('emits the route organization slug on the initial pageview while organizations are still pending', async () => {
    let releaseOrgs!: () => void
    const orgsGate = new Promise<void>((resolve) => {
      releaseOrgs = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: async () => {
        await orgsGate
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 42, slug: 'acme-org' }),
        ])
      },
    })

    window.history.replaceState(null, '', '/org/acme-org/billing')

    try {
      customRender(<Telemetry />, {
        initialUrl: '/org/acme-org/billing',
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
      })

      await waitFor(() => expect(capturePageViewSpy).toHaveBeenCalledTimes(1))
      expect(capturePageViewSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          $groups: { organization: 'acme-org' },
        })
      )
    } finally {
      releaseOrgs()
    }
  })

  it('emits the resolved organization slug and project ref on project routes once queries settle', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<ProjectDetailResponse>(createProjectDetail()),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () =>
        HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 42, slug: 'resolved-org' }),
        ]),
    })

    window.history.replaceState(null, '', '/project/abc/editor')

    const { router } = customRender(
      <>
        <Telemetry />
        <SelectedOrgProbe />
      </>,
      {
        initialUrl: '/project/abc/editor',
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
      }
    )

    await waitFor(() => {
      expect(screen.getByLabelText('selected-org')).toHaveTextContent('resolved-org')
    })

    capturePageViewSpy.mockClear()
    window.history.replaceState(null, '', '/project/abc/settings')

    await act(async () => {
      await router.navigate({ href: '/project/abc/settings' })
    })

    await waitFor(() => expect(capturePageViewSpy).toHaveBeenCalledTimes(1))
    expect(capturePageViewSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        $groups: { organization: 'resolved-org', project: 'abc' },
      })
    )
  })
})
