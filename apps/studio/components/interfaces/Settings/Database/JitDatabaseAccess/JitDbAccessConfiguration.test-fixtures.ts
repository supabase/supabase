import type { components, paths } from 'api-types'
import { HttpResponse } from 'msw'
import { vi } from 'vitest'

import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { createMockOrganization } from '@/tests/helpers'
import { addAPIMock } from '@/tests/lib/msw'

type Configuration =
  paths['/v1/projects/{ref}/jit-access']['get']['responses'][200]['content']['application/json']
type JitList = components['schemas']['JitListAccessResponse_Output']
type Members = components['schemas']['ProjectMembersResponse_Output']

export function mockAccess({
  state = 'enabled',
  appliedSuccessfully = true,
  memberCount = 1,
  roleExpiresAt,
  parentProjectRef,
}: {
  state?: 'enabled' | 'disabled'
  appliedSuccessfully?: boolean
  memberCount?: number
  roleExpiresAt?: number
  parentProjectRef?: string
} = {}) {
  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: [createMockOrganization({ id: 1, slug: 'test-org' })],
  })
  addAPIMock({ method: 'get', path: '/platform/organizations/:slug/members', response: [] })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/members/invitations',
    response: { invitations: [] },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/oauth/approvals',
    response: { data: [], links: { next: null, prev: null } },
  })
  let currentState = state
  const update = vi.fn<(request: Request) => Promise<Response>>(async (request) => {
    const body = await request.json()
    if (body.state === 'enabled' || body.state === 'disabled') currentState = body.state
    return HttpResponse.json<Configuration>({ state: currentState, appliedSuccessfully: true })
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/jit-access',
    response: () => HttpResponse.json<Configuration>({ state: currentState, appliedSuccessfully }),
  })
  addAPIMock({
    method: 'put',
    path: '/v1/projects/:ref/jit-access',
    response: ({ request }) => update(request),
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit/list',
    response: () =>
      HttpResponse.json<JitList>({
        items: Array.from({ length: memberCount }, (_, index) => ({
          user_id: `member-${index}`,
          primary_email: `member-${index}@example.com`,
          invite_id: null,
          expires_at: null,
          user_roles: [{ role: 'supabase_read_only_user', expires_at: roleExpiresAt }],
        })),
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () =>
      HttpResponse.json<components['schemas']['JitAccessResponse_Output']>({ user_roles: [] }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/members',
    response: () =>
      HttpResponse.json<Members>({
        members: Array.from({ length: memberCount }, (_, index) => ({
          user_id: `member-${index}`,
          primary_email: `member-${index}@example.com`,
          username: `Member ${index}`,
        })),
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () =>
      HttpResponse.json<ProjectDetail>({
        id: 1,
        ref: 'default',
        name: 'Test project',
        organization_id: 1,
        cloud_provider: 'AWS',
        connectionString: '',
        db_host: '',
        high_availability: false,
        inserted_at: '',
        integration_source: '',
        is_branch_enabled: false,
        is_physical_backups_enabled: false,
        region: '',
        restUrl: '',
        status: 'ACTIVE_HEALTHY',
        subscription_id: '',
        updated_at: '',
        dbVersion: '',
        parent_project_ref: parentProjectRef,
      }),
  })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: () => HttpResponse.json<[]>([]),
  })
  return update
}
