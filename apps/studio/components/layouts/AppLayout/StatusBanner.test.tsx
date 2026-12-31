import { QueryClient } from '@tanstack/react-query'
import { fireEvent, screen, waitFor } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { StatusBanner } from './StatusBanner'
import { platformKeys } from '@/data/platform/keys'
import { BASE_PATH } from '@/lib/constants'
import type { StatusPageResponse } from '@/lib/status-page/status-page.schema'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type OrganizationProjectsResponse = components['schemas']['OrganizationProjectsResponse_Output']
type OrgProject = OrganizationProjectsResponse['projects'][number]
type OrgDatabase = OrgProject['databases'][number]

function mockProject(
  ref: string,
  databases: Array<{ region: string; type: 'PRIMARY' | 'READ_REPLICA' }>
): OrgProject {
  return {
    cloud_provider: 'AWS',
    databases: databases.map(({ region, type }): OrgDatabase => ({
      cloud_provider: 'AWS',
      identifier: ref,
      region,
      status: 'ACTIVE_HEALTHY',
      type,
    })),
    inserted_at: new Date().toISOString(),
    integration_source: null,
    is_branch: false,
    name: ref,
    ref,
    region: databases[0]?.region ?? 'us-east-1',
    status: 'ACTIVE_HEALTHY',
  }
}

function buildStatusPage(overrides: Partial<StatusPageResponse> = {}): StatusPageResponse {
  return {
    page_title: 'Supabase status',
    page_url: 'https://status.supabase.com/',
    ongoing_incidents: [],
    in_progress_maintenances: [],
    scheduled_maintenances: [],
    ...overrides,
  }
}

function buildIncident(
  overrides: Partial<StatusPageResponse['ongoing_incidents'][number]> = {}
): StatusPageResponse['ongoing_incidents'][number] {
  return {
    id: 'inc-1',
    name: 'Elevated errors',
    url: 'https://status.supabase.com/incidents/inc-1',
    last_update_at: '2026-01-01T00:00:00Z',
    last_update_message: null,
    affected_components: [],
    status: 'investigating',
    current_worst_impact: 'full_outage',
    visible: true,
    show_banner: true,
    ...overrides,
  }
}

const INCIDENT_TITLE = 'We are investigating a technical issue'
const MAINTENANCE_TITLE = 'Scheduled maintenance in progress'

const mockOrgProjectEndpoints = () => {
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: () =>
      HttpResponse.json<OrganizationResponse[]>([
        createMockOrganizationResponse({ slug: 'org-a' }),
      ]),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/projects',
    response: () =>
      HttpResponse.json<OrganizationProjectsResponse>({
        pagination: { count: 1, limit: 100, offset: 0 },
        projects: [mockProject('project-a', [{ region: 'us-east-1', type: 'PRIMARY' }])],
      }),
  })
}

const { mockUseFlag } = vi.hoisted(() => ({
  mockUseFlag: vi.fn(),
}))

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useFlag: mockUseFlag }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, IS_PLATFORM: true }
})

describe('StatusBanner', () => {
  beforeEach(() => {
    mockUseFlag.mockReturnValue(false)
    window.localStorage.clear()
  })

  test('renders nothing while orgs are loading', async () => {
    mswServer.use(
      http.get(`${BASE_PATH}/api/status-page`, () =>
        HttpResponse.json<StatusPageResponse>(
          buildStatusPage({ ongoing_incidents: [buildIncident()] })
        )
      )
    )
    const { promise: orgsRequested, resolve: releaseOrgsResponse } = Promise.withResolvers<void>()
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: async () => {
        await orgsRequested
        return HttpResponse.json<OrganizationResponse[]>([
          createMockOrganizationResponse({ slug: 'org-a' }),
        ])
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/projects',
      response: () =>
        HttpResponse.json<OrganizationProjectsResponse>({
          pagination: { count: 1, limit: 100, offset: 0 },
          projects: [mockProject('project-a', [{ region: 'us-east-1', type: 'PRIMARY' }])],
        }),
    })

    customRender(<StatusBanner />, { profileContext: createMockProfileContext() })

    expect(screen.queryByText(INCIDENT_TITLE)).not.toBeInTheDocument()

    releaseOrgsResponse()

    await waitFor(() => {
      expect(screen.getByText(INCIDENT_TITLE)).toBeInTheDocument()
    })
  })

  test('an incident has no dismiss button and leaves when it ends', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

    mswServer.use(
      http.get(`${BASE_PATH}/api/status-page`, () =>
        HttpResponse.json<StatusPageResponse>(
          buildStatusPage({ ongoing_incidents: [buildIncident({ id: 'inc-1' })] })
        )
      )
    )
    mockOrgProjectEndpoints()

    customRender(<StatusBanner />, { profileContext: createMockProfileContext(), queryClient })

    await screen.findByText(INCIDENT_TITLE)
    expect(screen.queryByRole('button', { name: 'Dismiss banner' })).not.toBeInTheDocument()

    mswServer.use(
      http.get(`${BASE_PATH}/api/status-page`, () =>
        HttpResponse.json<StatusPageResponse>(buildStatusPage())
      )
    )

    await queryClient.invalidateQueries({ queryKey: platformKeys.statusPage() })

    await waitFor(() => {
      expect(screen.queryByText(INCIDENT_TITLE)).not.toBeInTheDocument()
    })
  })

  test('dismissing a maintenance persists its key, and a new maintenance brings the banner back', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const mockMaintenance = (id: string) =>
      mswServer.use(
        http.get(`${BASE_PATH}/api/status-page`, () =>
          HttpResponse.json<StatusPageResponse>(
            buildStatusPage({
              in_progress_maintenances: [
                {
                  ...buildIncident({ id }),
                  status: 'maintenance_in_progress',
                  started_at: '2026-01-01T00:00:00Z',
                },
              ],
            })
          )
        )
      )
    mockMaintenance('maint-1')
    mockOrgProjectEndpoints()

    customRender(<StatusBanner />, { profileContext: createMockProfileContext(), queryClient })

    await screen.findByText(MAINTENANCE_TITLE)

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss banner' }))

    await waitFor(() => {
      expect(screen.queryByText(MAINTENANCE_TITLE)).not.toBeInTheDocument()
    })
    expect(JSON.parse(window.localStorage.getItem('status-banner-dismissed-keys') ?? '[]')).toEqual(
      ['maintenance:maint-1']
    )

    mockMaintenance('maint-2')

    await queryClient.invalidateQueries({ queryKey: platformKeys.statusPage() })

    await waitFor(() => {
      expect(screen.getByText(MAINTENANCE_TITLE)).toBeInTheDocument()
    })
  })

  test('the emergency override renders without fetching anything', async () => {
    mockUseFlag.mockImplementation((name: string) => name === 'ongoingIncident')

    customRender(<StatusBanner />, { profileContext: createMockProfileContext() })

    expect(await screen.findByText(INCIDENT_TITLE)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Dismiss banner' })).not.toBeInTheDocument()
  })
})
