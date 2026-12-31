import { waitFor } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { useStatusNotices } from './useStatusNotices'
import { BASE_PATH } from '@/lib/constants'
import type { StatusPageResponse } from '@/lib/status-page/status-page.schema'
import { createMockOrganizationResponse, createMockProjectDetailResponse } from '@/tests/helpers'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrgProject = components['schemas']['OrganizationProjectsResponse_Output']['projects'][number]
type DatabaseDetail = components['schemas']['DatabaseDetailResponse_Output']

const { route } = vi.hoisted(() => ({
  route: { ref: undefined as string | undefined, pattern: '' },
}))

vi.mock(import('@/hooks/misc/useRoutePattern'), () => ({ useRoutePattern: () => route.pattern }))

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useFlag: () => false,
    useIsLoggedIn: () => true,
    useParams: () => ({ ref: route.ref, slug: 'org-a' }),
  }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, IS_PLATFORM: true }
})

const PROJECT = {
  cloud_provider: 'AWS',
  inserted_at: '2026-01-01T00:00:00.000Z',
  integration_source: null,
  name: 'project-a',
  ref: 'project-a',
  region: 'us-east-1',
  status: 'ACTIVE_HEALTHY',
} as const

const buildIncident = (region: string): StatusPageResponse['ongoing_incidents'][number] => ({
  id: region,
  name: `Errors in ${region}`,
  url: 'https://status.supabase.com/incidents/inc-1',
  last_update_at: '2026-01-01T00:00:00Z',
  last_update_message: null,
  affected_components: [
    { id: region, name: region, group_name: null, current_status: 'partial_outage' },
  ],
  status: 'investigating',
  current_worst_impact: 'partial_outage',
  visible: true,
  show_banner: true,
})

const buildDatabase = (identifier: string, region: string): DatabaseDetail => ({
  cloud_provider: 'AWS',
  connectionString: null,
  connection_string_read_only: null,
  db_host: 'localhost',
  db_name: 'postgres',
  db_port: 5432,
  db_user: 'postgres',
  identifier,
  inserted_at: '2026-01-01T00:00:00.000Z',
  region,
  restUrl: 'https://example.com',
  size: 't4g.small',
  status: 'ACTIVE_HEALTHY',
})

const DASHBOARD_INCIDENT = {
  ...buildIncident('dashboard'),
  affected_components: [
    { id: 'dashboard', name: 'Dashboard', group_name: null, current_status: 'partial_outage' },
  ],
} satisfies StatusPageResponse['ongoing_incidents'][number]

const toMaintenance = (
  incident: StatusPageResponse['ongoing_incidents'][number]
): StatusPageResponse['in_progress_maintenances'][number] => ({
  ...incident,
  status: 'maintenance_in_progress',
  started_at: '2026-01-01T00:00:00Z',
})

const renderNotices = ({
  databasesRequest = 'success',
  incidents = ['us-east-1', 'eu-west-1', 'ap-south-1'].map(buildIncident),
  maintenances = [],
}: {
  databasesRequest?: 'success' | 'error' | 'pending'
  incidents?: StatusPageResponse['ongoing_incidents']
  maintenances?: StatusPageResponse['in_progress_maintenances']
} = {}) => {
  mswServer.use(
    http.get(`${BASE_PATH}/api/status-page`, () =>
      HttpResponse.json<StatusPageResponse>({
        page_title: 'Supabase status',
        page_url: 'https://status.supabase.com/',
        ongoing_incidents: incidents,
        in_progress_maintenances: maintenances,
        scheduled_maintenances: [],
      })
    )
  )
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: [createMockOrganizationResponse({ id: 1, slug: 'org-a' })],
  })
  // the organization has a project in each region, so every incident reaches the organization
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/projects',
    response: {
      pagination: { count: 3, limit: 100, offset: 0 },
      projects: ['us-east-1', 'eu-west-1', 'ap-south-1'].map((region): OrgProject => ({
        ...PROJECT,
        ref: `project-${region}`,
        region,
        is_branch: false,
        databases: [
          {
            cloud_provider: 'AWS',
            identifier: region,
            region,
            status: 'ACTIVE_HEALTHY',
            type: 'PRIMARY',
          },
        ],
      })),
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: createMockProjectDetailResponse({ ref: 'project-a' }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/databases',
    response: async () => {
      if (databasesRequest === 'pending') await delay('infinite')
      return databasesRequest === 'error'
        ? HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 400 })
        : HttpResponse.json<DatabaseDetail[]>([
            buildDatabase('project-a', 'us-east-1'),
            buildDatabase('project-a-replica', 'eu-west-1'),
          ])
    },
  })
  const { result } = customRenderHook(() => useStatusNotices(), {
    profileContext: createMockProfileContext(),
  })
  return () => result.current.map(({ title }) => title)
}

describe('useStatusNotices on a project page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    route.ref = 'project-a'
    route.pattern = '/project/$ref'
  })

  test('keeps the incidents that reach the primary database or a read replica', async () => {
    const getTitles = renderNotices()
    await waitFor(() => expect(getTitles()).toEqual(['Errors in us-east-1', 'Errors in eu-west-1']))
  })

  test('shows the maintenance of the project when another region has an incident', async () => {
    const getTitles = renderNotices({
      incidents: [buildIncident('ap-south-1')],
      maintenances: [toMaintenance(buildIncident('us-east-1'))],
    })
    await waitFor(() => expect(getTitles()).toEqual(['Scheduled maintenance in progress']))
  })

  test('shows the incident of the primary region before the read replicas load', async () => {
    const getTitles = renderNotices({ databasesRequest: 'pending' })
    await waitFor(() => expect(getTitles()).toEqual(['Errors in us-east-1']))
  })

  test('shows every incident when the database regions cannot load', async () => {
    const getTitles = renderNotices({ databasesRequest: 'error' })
    await waitFor(() => expect(getTitles()).toHaveLength(3))
  })
})

describe('useStatusNotices on an organization page', () => {
  const incidents = [buildIncident('us-east-1'), DASHBOARD_INCIDENT]

  beforeEach(() => {
    window.localStorage.clear()
    route.ref = undefined
  })

  test('shows every incident on the Projects page', async () => {
    route.pattern = '/org/$slug'
    const getTitles = renderNotices({ incidents })
    await waitFor(() => expect(getTitles()).toEqual(['Errors in us-east-1', 'Errors in dashboard']))
  })

  test('shows only the incidents of the dashboard on the other pages', async () => {
    route.pattern = '/org/$slug/usage'
    const getTitles = renderNotices({ incidents })
    await waitFor(() => expect(getTitles()).toEqual(['Errors in dashboard']))
  })

  test('shows the maintenance of the dashboard when only a region has an incident', async () => {
    route.pattern = '/org/$slug/usage'
    const getTitles = renderNotices({
      incidents: [buildIncident('us-east-1')],
      maintenances: [toMaintenance(DASHBOARD_INCIDENT)],
    })
    await waitFor(() => expect(getTitles()).toEqual(['Scheduled maintenance in progress']))
  })
})
