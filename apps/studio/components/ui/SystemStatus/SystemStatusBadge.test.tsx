import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen } from '@testing-library/react'
import { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { SystemStatusBadge } from './SystemStatusBadge'
import { platformKeys } from '@/data/platform/keys'
import { setStatusPageMock } from '@/lib/status-page/status-page-mock'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type OrganizationProjectsResponse = components['schemas']['OrganizationProjectsResponse_Output']

// The mock store only works in local/staging builds and reads the env at import time
vi.hoisted(() => {
  process.env.NEXT_PUBLIC_ENVIRONMENT = 'local'
})

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useFlag: vi.fn().mockReturnValue(false) }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, IS_PLATFORM: true }
})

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
        projects: [
          {
            cloud_provider: 'AWS',
            databases: [
              {
                cloud_provider: 'AWS',
                identifier: 'project-a',
                region: 'us-east-1',
                status: 'ACTIVE_HEALTHY',
                type: 'PRIMARY',
              },
            ],
            inserted_at: new Date().toISOString(),
            integration_source: null,
            is_branch: false,
            name: 'project-a',
            ref: 'project-a',
            region: 'us-east-1',
            status: 'ACTIVE_HEALTHY',
          },
        ],
      }),
  })
}

describe('SystemStatusBadge', () => {
  beforeEach(() => {
    window.localStorage.clear()
    mockOrgProjectEndpoints()
  })

  afterEach(() => {
    setStatusPageMock(null)
  })

  test('stays visible when the status page cannot be reached', async () => {
    setStatusPageMock('error')

    customRender(<SystemStatusBadge />, { profileContext: createMockProfileContext() })

    expect(
      await screen.findByRole('button', { name: 'System status: unavailable' })
    ).toBeInTheDocument()
  })

  test('follows the dev toolbar mock from operational to an incident', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    setStatusPageMock('operational')

    customRender(<SystemStatusBadge />, {
      profileContext: createMockProfileContext(),
      queryClient,
    })

    await screen.findByRole('button', { name: 'System status: all systems operational' })

    await act(async () => {
      setStatusPageMock('incident')
      await queryClient.resetQueries({ queryKey: platformKeys.statusPage() })
    })

    fireEvent.click(await screen.findByRole('button', { name: 'Incident' }))
    expect(await screen.findByText('Elevated API error rates')).toBeInTheDocument()
  })
})
