import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components, platformComponents } from 'api-types'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { ServiceStatus } from './ServiceStatus'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

type ProjectDetail = platformComponents['schemas']['ProjectDetailResponse_Output']
type ServiceHealth = components['schemas']['V1ServiceHealthResponse_Output']

function mockSelectedProject(status: ProjectDetail['status'], parentRef?: string) {
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () =>
      HttpResponse.json<ProjectDetail>({
        ref: 'default',
        parent_project_ref: parentRef,
        name: 'Selected project',
        id: 1,
        organization_id: 1,
        region: 'us-east-1',
        cloud_provider: 'AWS',
        db_host: 'db.example.com',
        restUrl: 'https://example.com',
        subscription_id: 'subscription',
        connectionString: 'postgresql://postgres:password@db.example.com:5432/postgres',
        integration_source: null,
        inserted_at: '2025-01-01T00:00:00Z',
        updated_at: '2025-01-01T00:00:00Z',
        is_branch_enabled: true,
        is_physical_backups_enabled: false,
        high_availability: false,
        status,
      }),
  })
}

async function openServiceStatus() {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  customRender(<ServiceStatus />, { authContext: createMockAuthContext() })
  await user.hover(screen.getByText('Status', { exact: true }))
  await act(() => vi.advanceTimersByTimeAsync(200))
}

describe('ServiceStatus migrations', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(new Date('2025-01-02T00:00:00Z'))

    const names: ServiceHealth['name'][] = ['db', 'rest', 'auth', 'realtime', 'storage']
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/health',
      response: () =>
        HttpResponse.json<ServiceHealth[]>(
          names.map((name) => ({ name, status: 'ACTIVE_HEALTHY', healthy: true }))
        ),
    })
    mswServer.use(
      http.get('https://obuldanrptloktxcffvn.supabase.co/functions/v1/health-check', () =>
        HttpResponse.json<{ healthy: boolean }>({ healthy: true })
      )
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test.each([
    ['ACTIVE_HEALTHY', 'Healthy'],
    ['ACTIVE_UNHEALTHY', 'Unhealthy'],
    ['INIT_FAILED', 'Unhealthy'],
    ['RESTORE_FAILED', 'Unhealthy'],
    ['PAUSE_FAILED', 'Unhealthy'],
    ['COMING_UP', 'Coming up...'],
    ['RESTORING', 'Coming up...'],
    ['UNKNOWN', 'Coming up...'],
  ] as const)('shows %s as %s for a preview project', async (status, label) => {
    mockSelectedProject(status, 'parent-project')
    await openServiceStatus()

    const migrations = await screen.findByRole('link', { name: /migrations/i })
    expect(within(migrations).getByText(label)).toBeVisible()
    expect(migrations).toHaveAttribute('href', '/project/default/branches')
  })

  test('does not show a migrations row on the parent project', async () => {
    mockSelectedProject('ACTIVE_HEALTHY')
    await openServiceStatus()

    await screen.findByRole('link', { name: /database healthy/i })
    expect(screen.queryByRole('link', { name: /migrations/i })).not.toBeInTheDocument()
  })
})
