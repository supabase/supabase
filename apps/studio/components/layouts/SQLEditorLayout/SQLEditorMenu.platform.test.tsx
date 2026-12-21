import { act, screen, waitFor } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { SQLEditorMenu } from './SQLEditorMenu'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']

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

describe('SQLEditorMenu', () => {
  // The permission check waits for project details, and clicking before it resolves would show a
  // misleading "insufficient permissions" toast instead of opening a new query.
  test('keeps New query disabled until project details have loaded', async () => {
    mockProjectGrantContext({ ref: 'default' })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/folders',
      response: { data: { folders: [], contents: [] } },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/content/count',
      response: { private: 0, shared: 0, favorites: 0 },
    })

    // The button must also wait for project details, not only the permissions and organizations
    // requests, so hold project details back until those two have been answered.
    const answered = new Set<string>()
    const prerequisitesAnswered = new Promise<void>((resolve) => {
      const handleResponse = ({ request }: { request: Request }) => {
        const { pathname } = new URL(request.url)
        if (pathname.endsWith('/platform/profile/permissions/v2')) answered.add('permissions')
        if (pathname.endsWith('/platform/organizations')) answered.add('organizations')
        if (answered.size === 2) {
          mswServer.events.removeListener('response:mocked', handleResponse)
          resolve()
        }
      }
      mswServer.events.on('response:mocked', handleResponse)
    })

    let releaseProject: () => void = () => {}
    const projectGate = new Promise<void>((resolve) => {
      releaseProject = resolve
    })
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: async () => {
        await projectGate
        return HttpResponse.json<ProjectDetailResponse>(PROJECT)
      },
    })

    customRender(<SQLEditorMenu />, {
      authContext: createMockAuthContext(),
      profileContext: createMockProfileContext(),
    })

    const newQueryButton = await screen.findByRole('button', { name: 'Create a new query' })
    expect(newQueryButton).toBeDisabled()

    await act(() => prerequisitesAnswered)
    expect(newQueryButton).toBeDisabled()

    releaseProject()

    await waitFor(() => expect(newQueryButton).toBeEnabled())
  })
})
