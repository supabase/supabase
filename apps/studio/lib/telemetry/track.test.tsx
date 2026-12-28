import { QueryClient } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { platformComponents } from 'api-types'
import { gotrueClient, useFramework } from 'common'
import { consentState } from 'common/consent-state'
import { delay, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'

import { useTrack } from './track'
import { StudioFrameworkProvider } from '@/components/interfaces/App/StudioFrameworkProvider'
import { projectKeys } from '@/data/projects/keys'
import { useSelectedOrganizationQuery } from '@/hooks/misc/useSelectedOrganization'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { ProfileProvider } from '@/lib/profile'
import { parseSearch, stringifySearch } from '@/lib/router-search-params'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext, createMockSession } from '@/tests/lib/auth-helpers'
import { CustomWrapper } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { RenderedRouteContext } from '@/tests/lib/route-aware-hooks'
import { renderRoute } from '@/tests/lib/route-render'

type ProjectDetailResponse = platformComponents['schemas']['ProjectDetailResponse_Output']
type OrganizationResponse = platformComponents['schemas']['OrganizationResponse_Output']
type ProfileResponse = platformComponents['schemas']['ProfileResponse_Output']
type ProjectWakeResponse = platformComponents['schemas']['ProjectWakeResponse_Output']

type RecordedTelemetryRequest = {
  action: string
  pathname: string
  groups: Record<string, string>
  custom_properties: Record<string, unknown>
}

const createProjectMock = (
  overrides: Partial<ProjectDetailResponse> = {}
): ProjectDetailResponse => ({
  id: 1,
  ref: 'resolved-ref',
  organization_id: 42,
  name: 'Test Project',
  status: 'ACTIVE_HEALTHY',
  cloud_provider: 'AWS',
  region: 'us-east-1',
  db_host: 'db.resolved-ref.supabase.co',
  restUrl: 'https://resolved-ref.supabase.co/rest/v1/',
  inserted_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  subscription_id: 'sub_123',
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  high_availability: false,
  integration_source: null,
  connectionString: 'postgresql://postgres@localhost:5432/postgres',
  is_hibernating: false,
  ...overrides,
})

function Probe() {
  const track = useTrack()
  const { pathname } = useFramework()
  return (
    <>
      <output aria-label="framework pathname">{pathname}</output>
      <button tabIndex={0} onClick={() => track('help_button_clicked')}>
        Track
      </button>
    </>
  )
}

const createProbeRoute = (path: string) =>
  createRoute({ getParentRoute: () => createRootRoute(), path, component: Probe })

describe('useTrack', () => {
  let telemetryRequests: RecordedTelemetryRequest[]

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
        telemetryRequests.push((await request.json()) as RecordedTelemetryRequest)
        return HttpResponse.json<Record<string, never>>({}, { status: 201 })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 }),
    })
  })

  it.each([
    {
      name: 'a dynamic route',
      path: '$id',
      routeId: '/project/$ref/sql/$id',
      url: '/project/abc/sql/123',
      expected: '/project/[ref]/sql/[id]',
    },
    {
      name: 'an index route',
      path: '/',
      routeId: '/project/$ref/',
      url: '/project/abc',
      expected: '/project/[ref]',
    },
  ])(
    'sends the framework route pattern as the pathname on $name',
    async ({ path, routeId, url, expected }) => {
      await renderRoute(createProbeRoute(path), { routeId, url })

      expect(screen.getByLabelText('framework pathname')).toHaveTextContent(expected)

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Track' }))
      })

      await waitFor(() => {
        expect(telemetryRequests).toMatchObject([
          { action: 'help_button_clicked', pathname: expected },
        ])
      })
    }
  )

  it('buffers project-page events while profile, project, and org queries resolve, then flushes with both groups', async () => {
    let resolveProfile!: () => void
    const profileGate = new Promise<void>((resolve) => {
      resolveProfile = resolve
    })
    let resolveProject!: () => void
    const projectGate = new Promise<void>((resolve) => {
      resolveProject = resolve
    })
    let resolveOrgs!: () => void
    const orgsGate = new Promise<void>((resolve) => {
      resolveOrgs = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/profile',
      response: async () => {
        await profileGate
        return HttpResponse.json<ProfileResponse>({
          id: 1,
          auth0_id: 'auth0|1',
          primary_email: 'user@example.com',
          username: 'tester',
          first_name: 'Test',
          last_name: 'User',
          mobile: null,
          is_alpha_user: false,
          is_sso_user: false,
          gotrue_id: '00000000-0000-0000-0000-000000000000',
          free_project_limit: 2,
          disabled_features: [],
        })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/profile/permissions',
      response: [],
    })
    addAPIMock({
      method: 'get',
      path: '/platform/profile/permissions/v2',
      response: { organizations: [] },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: async () => {
        await projectGate
        return HttpResponse.json<ProjectDetailResponse>(
          createProjectMock({ ref: 'proj-a', organization_id: 42 })
        )
      },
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

    await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: () => (
          <ProfileProvider>
            <Probe />
          </ProfileProvider>
        ),
      }),
      {
        routeId: '/project/$ref/',
        url: '/project/proj-a',
        authContext: createMockAuthContext(),
      }
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })
    expect(telemetryRequests).toEqual([])

    // Project resolving while profile/orgs are still pending must keep the event buffered.
    resolveProject()
    await act(async () => {})
    expect(telemetryRequests).toEqual([])

    // Profile resolving before organizations finishes must also keep the event buffered.
    resolveProfile()
    await act(async () => {})
    expect(telemetryRequests).toEqual([])

    resolveOrgs()

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0]).toMatchObject({
      action: 'help_button_clicked',
      pathname: '/project/[ref]',
      groups: { project: 'proj-a', organization: 'acme-org' },
    })
  })

  it('preserves each event snapshot and attributes the right org across sub-route and project navigation', async () => {
    let resolveOrgs!: () => void
    const orgsGate = new Promise<void>((resolve) => {
      resolveOrgs = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) => {
        if (params.ref === 'proj-a') {
          return HttpResponse.json<ProjectDetailResponse>(
            createProjectMock({ ref: 'proj-a', organization_id: 1 })
          )
        }
        return HttpResponse.json<ProjectDetailResponse>(
          createProjectMock({ ref: 'proj-b', organization_id: 2 })
        )
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: async () => {
        await orgsGate
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 1, slug: 'org-a' }),
          createMockOrganizationResponse({ id: 2, slug: 'org-b' }),
        ])
      },
    })

    const rootRoute = createRootRoute({
      component: () => (
        <RenderedRouteContext.Provider value={true}>
          <StudioFrameworkProvider>
            <Outlet />
          </StudioFrameworkProvider>
        </RenderedRouteContext.Provider>
      ),
    })
    const projectRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: 'project/$ref',
      component: Outlet,
    })
    const homeRoute = createRoute({
      getParentRoute: () => projectRoute,
      path: '/',
      component: Probe,
    })
    const sqlRoute = createRoute({
      getParentRoute: () => projectRoute,
      path: 'sql/$id',
      component: Probe,
    })
    const router = createRouter({
      routeTree: rootRoute.addChildren([projectRoute.addChildren([homeRoute, sqlRoute])]),
      history: createMemoryHistory({ initialEntries: ['/project/proj-a'] }),
      parseSearch,
      stringifySearch,
    })

    await act(() => router.load())
    render(<RouterProvider router={router} />, {
      wrapper: ({ children }) => (
        <CustomWrapper
          router={router}
          authContext={createMockAuthContext()}
          profileContext={createMockProfileContext()}
        >
          {children}
        </CustomWrapper>
      ),
    })

    const originalUrl = window.location.pathname + window.location.search
    onTestFinished(() => {
      window.history.replaceState(null, '', originalUrl)
    })

    // Fire on /project/proj-a while orgs are pending, navigate within proj-a, then switch to proj-b.
    window.history.replaceState(null, '', '/project/proj-a')
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })
    window.history.replaceState(null, '', '/project/proj-a/sql/9')
    await act(() =>
      router.navigate({ to: '/project/$ref/sql/$id', params: { ref: 'proj-a', id: '9' } })
    )
    expect(screen.getByLabelText('framework pathname')).toHaveTextContent('/project/[ref]/sql/[id]')

    window.history.replaceState(null, '', '/project/proj-b')
    await act(() => router.navigate({ to: '/project/$ref', params: { ref: 'proj-b' } }))
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })
    window.history.replaceState(null, '', '/project/proj-b/sql/5')
    await act(() =>
      router.navigate({ to: '/project/$ref/sql/$id', params: { ref: 'proj-b', id: '5' } })
    )
    expect(telemetryRequests).toEqual([])

    resolveOrgs()

    await waitFor(() => expect(telemetryRequests).toHaveLength(2))
    expect(telemetryRequests).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          action: 'help_button_clicked',
          pathname: '/project/[ref]',
          page_url: 'http://localhost:3000/project/proj-a',
          groups: { project: 'proj-a', organization: 'org-a' },
          custom_properties: expect.objectContaining({
            feature_area: 'other',
            resource_type: 'project',
            entry_source: 'other',
          }),
        }),
        expect.objectContaining({
          action: 'help_button_clicked',
          pathname: '/project/[ref]',
          page_url: 'http://localhost:3000/project/proj-b',
          groups: { project: 'proj-b', organization: 'org-b' },
          custom_properties: expect.objectContaining({
            feature_area: 'other',
            resource_type: 'project',
            entry_source: 'other',
          }),
        }),
      ])
    )
  })

  it.each([
    { name: 'project detail errors', projectStatus: 500, orgsStatus: 200 },
    { name: 'organizations errors', projectStatus: 200, orgsStatus: 500 },
  ])(
    'flushes immediately with the URL project ref when $name',
    async ({ projectStatus, orgsStatus }) => {
      addAPIMock({
        method: 'get',
        path: '/platform/projects/:ref',
        response: () =>
          projectStatus === 200
            ? HttpResponse.json<ProjectDetailResponse>(createProjectMock({ ref: 'err-proj' }))
            : HttpResponse.json<APIErrorBody>({ message: 'Server error' }, { status: 500 }),
      })
      addAPIMock({
        method: 'get',
        path: '/platform/organizations',
        response: () =>
          orgsStatus === 200
            ? HttpResponse.json<OrganizationResponse[]>([
                createMockOrganizationResponse({ id: 42, slug: 'acme-org' }),
              ])
            : HttpResponse.json<APIErrorBody>({ message: 'Server error' }, { status: 500 }),
      })

      await renderRoute(createProbeRoute('/'), {
        routeId: '/project/$ref/',
        url: '/project/err-proj',
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
      })

      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: 'Track' }))
      })

      await waitFor(() => expect(telemetryRequests).toHaveLength(1))
      expect(telemetryRequests[0].groups).toEqual({ project: 'err-proj' })
    }
  )

  it('drops buffered events if consent is revoked before flush', async () => {
    let resolveOrgs!: () => void
    const orgsGate = new Promise<void>((resolve) => {
      resolveOrgs = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () =>
        HttpResponse.json<ProjectDetailResponse>(
          createProjectMock({ ref: 'revoked-proj', organization_id: 42 })
        ),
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

    function RevokeProbe() {
      const track = useTrack()
      const { data: org } = useSelectedOrganizationQuery()
      return (
        <>
          <output aria-label="org loaded">{org?.slug ?? 'pending'}</output>
          <button tabIndex={0} onClick={() => track('help_button_clicked')}>
            Track
          </button>
        </>
      )
    }

    await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: RevokeProbe,
      }),
      {
        routeId: '/project/$ref/',
        url: '/project/revoked-proj',
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
      }
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })
    consentState.hasConsented = false
    resolveOrgs()

    await waitFor(() => {
      expect(screen.getByLabelText('org loaded')).toHaveTextContent('acme-org')
    })
    await act(async () => {})
    expect(telemetryRequests).toEqual([])
  })

  it('falls back immediately to the URL organization slug on org pages while the organizations query is pending', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: async () => {
        await delay('infinite')
        return HttpResponse.json<OrganizationResponse[]>([])
      },
    })

    await renderRoute(createProbeRoute('general'), {
      routeId: '/_app/org/$slug/general',
      url: '/org/pending-org/general',
      authContext: createMockAuthContext(),
      profileContext: createMockProfileContext(),
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].groups).toEqual({ organization: 'pending-org' })
  })

  it.each([
    {
      name: 'project wildcard placeholder',
      path: '/',
      routeId: '/project/$ref/',
      url: '/project/_',
    },
    {
      name: 'new-project wildcard placeholder',
      path: '$slug',
      routeId: '/new/$slug',
      url: '/new/_',
    },
    {
      name: 'last-visited-org redirect placeholder',
      path: '$slug',
      routeId: '/new/$slug',
      url: '/new/last-visited-org',
    },
    {
      name: 'new-project redirect placeholder',
      path: '$slug',
      routeId: '/new/$slug',
      url: '/new/new-project',
    },
  ])('does not send placeholder URL params as groups ($name)', async ({ path, routeId, url }) => {
    await renderRoute(createProbeRoute(path), { routeId, url })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].groups).toEqual({})
  })

  it('prefers resolved query data over URL params and lets groupOverrides win last', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<ProjectDetailResponse>(createProjectMock()),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () =>
        HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 42, slug: 'resolved-org' }),
        ]),
    })

    function PrecedenceProbe() {
      const track = useTrack()
      const { data: project } = useSelectedProjectQuery()
      const { data: org } = useSelectedOrganizationQuery()
      return (
        <>
          <output aria-label="queries ready">
            {project?.ref && org?.slug ? 'ready' : 'loading'}
          </output>
          <button tabIndex={0} onClick={() => track('help_button_clicked')}>
            Track Default
          </button>
          <button
            tabIndex={0}
            onClick={() =>
              track('help_button_clicked', undefined, {
                project: 'override-ref',
                organization: 'override-org',
              })
            }
          >
            Track Override
          </button>
        </>
      )
    }

    await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: PrecedenceProbe,
      }),
      {
        routeId: '/project/$ref/',
        url: '/project/url-ref',
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
      }
    )

    await waitFor(() => {
      expect(screen.getByLabelText('queries ready')).toHaveTextContent('ready')
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track Default' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].groups).toEqual({
      project: 'resolved-ref',
      organization: 'resolved-org',
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track Override' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(2))
    expect(telemetryRequests[1].groups).toEqual({
      project: 'override-ref',
      organization: 'override-org',
    })
  })

  it("attaches an overridden project's own organization, not the page's, without waking or caching it", async () => {
    let wakeCount = 0
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) =>
        HttpResponse.json<ProjectDetailResponse>(
          params.ref === 'proj-a'
            ? createProjectMock({ ref: 'proj-a', organization_id: 1, is_hibernating: true })
            : createProjectMock({ ref: 'proj-b', organization_id: 2 })
        ),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/projects/:ref/wake',
      response: () => {
        wakeCount += 1
        return HttpResponse.json<ProjectWakeResponse>({
          connection_string: null,
          connection_string_read_only: null,
        })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () =>
        HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 1, slug: 'org-a' }),
          createMockOrganizationResponse({ id: 2, slug: 'org-b' }),
        ]),
    })

    function OtherProjectProbe() {
      const track = useTrack()
      const { data: org } = useSelectedOrganizationQuery()
      return (
        <>
          <output aria-label="page org">{org?.slug ?? 'loading'}</output>
          <button
            tabIndex={0}
            onClick={() => track('help_button_clicked', undefined, { project: 'proj-a' })}
          >
            Track Other Project
          </button>
        </>
      )
    }

    await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: OtherProjectProbe,
      }),
      {
        routeId: '/project/$ref/',
        url: '/project/proj-b',
        authContext: createMockAuthContext(),
        profileContext: createMockProfileContext(),
        queryClient,
      }
    )

    await waitFor(() => expect(screen.getByLabelText('page org')).toHaveTextContent('org-b'))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track Other Project' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].groups).toEqual({ project: 'proj-a', organization: 'org-a' })
    expect(wakeCount).toBe(0)
    expect(queryClient.getQueryState(projectKeys.detail('proj-a'))).toBeUndefined()
  })

  it('does not attach page organization when groupOverrides clears project to undefined', async () => {
    let orgFetchCount = 0
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: async () => {
        await delay('infinite')
        return HttpResponse.json<ProjectDetailResponse>(
          createProjectMock({ ref: 'proj-123', organization_id: 42 })
        )
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () => {
        orgFetchCount += 1
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 42, slug: 'acme-org' }),
        ])
      },
    })

    function ClearProjectProbe() {
      const track = useTrack()
      return (
        <button
          tabIndex={0}
          onClick={() => track('help_button_clicked', undefined, { project: undefined })}
        >
          Track Cleared
        </button>
      )
    }

    await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: ClearProjectProbe,
      }),
      {
        routeId: '/project/$ref/',
        url: '/project/proj-123',
        authContext: createMockAuthContext(),
      }
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track Cleared' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].groups).toEqual({})
    expect(orgFetchCount).toBe(0)
  })

  it('attaches organization on cold project load while AuthProvider is still hydrating', async () => {
    let orgFetchCount = 0
    let resolveSession!: () => void
    const sessionGate = new Promise<void>((resolve) => {
      resolveSession = resolve
    })
    const getSessionSpy = vi.spyOn(gotrueClient, 'getSession').mockImplementation(async () => {
      await sessionGate
      return {
        data: { session: createMockSession({ access_token: 'hydrated-token' }) },
        error: null,
      }
    })
    onTestFinished(() => {
      resolveSession()
      getSessionSpy.mockRestore()
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () =>
        HttpResponse.json<ProjectDetailResponse>(
          createProjectMock({ ref: 'proj-cold', organization_id: 77 })
        ),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () => {
        orgFetchCount += 1
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 77, slug: 'hydrated-org' }),
        ])
      },
    })

    await renderRoute(createProbeRoute('/'), {
      routeId: '/project/$ref/',
      url: '/project/proj-cold',
      authContext: {
        session: null,
        error: null,
        isLoading: true,
        refreshSession: async () => null,
      },
    })

    await waitFor(() => expect(getSessionSpy).toHaveBeenCalledTimes(1))

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })
    await waitFor(() => expect(getSessionSpy).toHaveBeenCalledTimes(2))
    expect(orgFetchCount).toBe(0)
    expect(telemetryRequests).toEqual([])

    resolveSession()

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(orgFetchCount).toBe(1)
    expect(telemetryRequests[0].groups).toEqual({
      project: 'proj-cold',
      organization: 'hydrated-org',
    })
  })

  it('does not fetch organizations when auth has finished loading as logged out', async () => {
    let orgFetchCount = 0
    const getSessionSpy = vi.spyOn(gotrueClient, 'getSession').mockResolvedValue({
      data: { session: null },
      error: null,
    })
    onTestFinished(() => {
      getSessionSpy.mockRestore()
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () =>
        HttpResponse.json<ProjectDetailResponse>(
          createProjectMock({ ref: 'proj-logged-out', organization_id: 77 })
        ),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: () => {
        orgFetchCount += 1
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ id: 77, slug: 'should-not-load' }),
        ])
      },
    })

    await renderRoute(createProbeRoute('/'), {
      routeId: '/project/$ref/',
      url: '/project/proj-logged-out',
      authContext: {
        session: null,
        error: null,
        isLoading: false,
        refreshSession: async () => null,
      },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Track' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].groups).toEqual({ project: 'proj-logged-out' })
    expect(orgFetchCount).toBe(0)
  })

  it('attaches shared properties across routes alongside event-specific properties on M0 events', async () => {
    function SharedPropertiesProbe() {
      const track = useTrack()
      return (
        <>
          <button
            tabIndex={0}
            onClick={() =>
              track('api_key_created', { keyType: 'publishable', source: 'create_dialog' })
            }
          >
            API Key Created
          </button>
          <button
            tabIndex={0}
            onClick={() =>
              track('project_lifecycle_action_submitted', {
                action: 'pause',
                source: 'settings_general',
              })
            }
          >
            Lifecycle Submitted
          </button>
          <button
            tabIndex={0}
            onClick={() =>
              track('home_project_credential_copied', { credentialType: 'publishable_key' })
            }
          >
            Credential Copied
          </button>
        </>
      )
    }

    const { unmount } = await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: 'api-keys',
        component: SharedPropertiesProbe,
      }),
      {
        routeId: '/project/$ref/settings/api-keys',
        url: '/project/proj-1/settings/api-keys',
      }
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'API Key Created' }))
      fireEvent.click(screen.getByRole('button', { name: 'Lifecycle Submitted' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(2))
    expect(telemetryRequests).toMatchObject([
      {
        action: 'api_key_created',
        custom_properties: {
          feature_area: 'Settings',
          resource_type: 'key',
          entry_source: 'other',
          keyType: 'publishable',
          source: 'create_dialog',
        },
      },
      {
        action: 'project_lifecycle_action_submitted',
        custom_properties: {
          feature_area: 'Settings',
          resource_type: 'project',
          entry_source: 'other',
          action: 'pause',
          source: 'settings_general',
        },
      },
    ])

    unmount()
    telemetryRequests.length = 0

    await renderRoute(
      createRoute({
        getParentRoute: () => createRootRoute(),
        path: '/',
        component: SharedPropertiesProbe,
      }),
      {
        routeId: '/project/$ref/',
        url: '/project/proj-1',
      }
    )

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Credential Copied' }))
    })

    await waitFor(() => expect(telemetryRequests).toHaveLength(1))
    expect(telemetryRequests[0].custom_properties).toMatchObject({
      feature_area: 'other',
      resource_type: 'project',
      entry_source: 'other',
      credentialType: 'publishable_key',
    })
  })
})
