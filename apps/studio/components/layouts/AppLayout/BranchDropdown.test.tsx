import { QueryClient } from '@tanstack/react-query'
import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'

import { BranchDropdown } from './BranchDropdown'
import { BASE_PATH } from '@/lib/constants'
import type { StatusPageResponse } from '@/lib/status-page/status-page.schema'
import { createMockProjectDetailResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { allPermissionsFor } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useFlag: () => false,
    useIsLoggedIn: () => true,
    useParams: () => ({ ref: 'project-a' }),
  }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, IS_PLATFORM: true }
})

test('shows the incident and sends no new requests when the organizations cannot load', async () => {
  const onOrganizations = vi.fn()
  mswServer.use(
    http.get(`${BASE_PATH}/api/status-page`, () =>
      HttpResponse.json<StatusPageResponse>({
        page_title: 'Supabase status',
        page_url: 'https://status.supabase.com/',
        ongoing_incidents: [
          {
            id: 'incident',
            name: 'Elevated errors',
            url: 'https://status.supabase.com/incidents/incident',
            last_update_at: '2026-01-01T00:00:00Z',
            last_update_message: null,
            affected_components: [],
            status: 'investigating',
            current_worst_impact: 'full_outage',
            visible: true,
            show_banner: true,
          },
        ],
        in_progress_maintenances: [],
        scheduled_maintenances: [],
      })
    )
  )
  mockPermissions(allPermissionsFor(['org-a']))
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: createMockProjectDetailResponse({ ref: 'project-a' }),
  })
  addAPIMock({ method: 'get', path: '/platform/projects/:ref/databases', response: [] })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: () => {
      onOrganizations()
      return HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
    },
  })
  customRender(<BranchDropdown />, {
    profileContext: createMockProfileContext(),
    queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  })

  expect(await screen.findByText('Failed to load branches')).toBeInTheDocument()
  expect(await screen.findByRole('button', { name: /^system status: /i })).toBeInTheDocument()
  expect(onOrganizations).toHaveBeenCalledTimes(1)
})
