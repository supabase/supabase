import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components, paths } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { JitDbAccessConfiguration } from './JitDbAccessConfiguration'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { API_URL } from '@/lib/constants'
import { createMockOrganization } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import { allPermissionsFor } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type Configuration =
  paths['/v1/projects/{ref}/jit-access']['get']['responses'][200]['content']['application/json']
type JitList = components['schemas']['JitListAccessResponse_Output']
type Members = components['schemas']['ProjectMembersResponse_Output']

mockAnimationsApi()

beforeEach(() => {
  mockPermissions(allPermissionsFor(['test-org']))
  mswServer.use(
    http.get(`${API_URL}/platform/profile/permissions`, () =>
      HttpResponse.json([
        {
          organization_slug: 'test-org',
          actions: ['%'],
          resources: ['%'],
          condition: null,
          restrictive: false,
          project_refs: [],
        },
      ])
    )
  )
})

function mockAccess({
  state = 'enabled',
  memberCount = 1,
  roleExpiresAt,
}: { state?: 'enabled' | 'disabled'; memberCount?: number; roleExpiresAt?: number } = {}) {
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
    response: () =>
      HttpResponse.json<Configuration>({ state: currentState, appliedSuccessfully: true }),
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
      }),
  })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: () => HttpResponse.json<[]>([]),
  })
  return update
}

async function renderConfiguration() {
  customRender(<JitDbAccessConfiguration />, {
    profileContext: createMockProfileContext(),
    authContext: createMockAuthContext(),
  })
  const toggle = await screen.findByRole('switch')
  await waitFor(() => expect(toggle).toBeEnabled())
  return toggle
}

describe('Temporary access confirmations', () => {
  test('loads every approval and grant page, showing only this project’s organization token grants', async () => {
    mockAccess()
    const approval = (id: string, access: string) => ({
      id,
      type: 'oauth_app',
      attributes: {
        app: { name: id, icon: null, created_by: null },
        last_approved_at: '',
        target: 'organization',
        org_grant: {
          grant_id: `${id}-org`,
          approved_scopes: [`database_token_access:${access}`],
          approved_at: '',
        },
      },
    })
    mswServer.use(
      http.get(`${API_URL}/platform/organizations/:slug/oauth/approvals`, ({ request }) =>
        HttpResponse.json({
          data: new URL(request.url).searchParams.has('page[after]')
            ? [approval('All projects', 'write'), approval('Other project', 'read')]
            : [approval('Scoped app', 'read')],
          links: {
            next: new URL(request.url).searchParams.has('page[after]') ? null : '?page[after]=more',
            prev: null,
          },
        })
      )
    )
    mswServer.use(
      http.get(
        `${API_URL}/platform/organizations/:slug/oauth/approvals/:app_id/grants`,
        ({ params, request }) => {
          const id = String(params.app_id)
          const isLast = new URL(request.url).searchParams.has('page[after]')
          return HttpResponse.json({
            data: [
              {
                id: isLast ? `${id}-org` : 'member-grant',
                type: 'oauth_grant',
                attributes: {
                  kind: isLast ? 'organization_bound' : 'member_bound',
                  user: null,
                  approved_at: '',
                  approved_scopes: [
                    `database_token_access:${id === 'All projects' ? 'write' : 'read'}`,
                  ],
                  projects:
                    id === 'All projects'
                      ? null
                      : [
                          {
                            ref: id === 'Other project' ? 'another' : 'default',
                            name: 'Test project',
                          },
                        ],
                },
              },
            ],
            links: { next: isLast ? null : '?page[after]=grant', prev: null },
          })
        }
      )
    )
    await renderConfiguration()
    const apps = screen.getByRole('table', { name: 'Apps' })
    expect(within(apps).getByText('Scoped app')).toBeInTheDocument()
    expect(within(apps).getByText('All projects')).toBeInTheDocument()
    expect(within(apps).queryByText('Other project')).not.toBeInTheDocument()
    expect(within(apps).getByText('Read and write')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'OAuth Apps' })).toHaveAttribute(
      'href',
      '/org/test-org/apps'
    )
    await userEvent.click(within(apps).getByRole('button', { name: 'Manage Scoped app' }))
    expect(await screen.findByRole('menuitem', { name: 'View access' })).toHaveAttribute(
      'href',
      '/org/test-org/apps?access_app=Scoped+app'
    )
  })

  test('explains why token access cannot change when app permissions are unavailable', async () => {
    mockAccess({ state: 'disabled' })
    mswServer.use(http.get(`${API_URL}/platform/profile/permissions`, () => HttpResponse.json([])))
    customRender(<JitDbAccessConfiguration />, {
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    })
    expect(await screen.findByText(/view authorized apps/)).toBeInTheDocument()
    expect(await screen.findByRole('switch')).toBeDisabled()
    expect(screen.queryByText('No apps authorized')).not.toBeInTheDocument()
  })

  test('blocks an enable while app access is pending or failed and includes apps after retry', async () => {
    mockAccess({ state: 'disabled', memberCount: 0 })
    let finish: (() => void) | undefined
    const pending = new Promise<void>((resolve) => {
      finish = resolve
    })
    let failed = false
    mswServer.use(
      http.get(`${API_URL}/platform/organizations/:slug/oauth/approvals`, async () => {
        if (!failed) {
          failed = true
          await pending
          return HttpResponse.json<APIErrorBody>({ message: 'Apps unavailable' }, { status: 500 })
        }
        return HttpResponse.json({
          data: [
            {
              id: 'partner',
              type: 'oauth_app',
              attributes: {
                app: { name: 'Example Partner', icon: null, created_by: null },
                last_approved_at: '',
                target: 'organization',
                org_grant: {
                  grant_id: 'partner-org',
                  approved_scopes: ['database_token_access:write'],
                  approved_at: '',
                },
              },
            },
          ],
          links: { next: null, prev: null },
        })
      })
    )
    mswServer.use(
      http.get(`${API_URL}/platform/organizations/:slug/oauth/approvals/:app_id/grants`, () =>
        HttpResponse.json({
          data: [
            {
              id: 'partner-org',
              type: 'oauth_grant',
              attributes: {
                kind: 'organization_bound',
                user: null,
                approved_at: '',
                approved_scopes: ['database_token_access:write'],
                projects: null,
              },
            },
          ],
          links: { next: null, prev: null },
        })
      )
    )
    customRender(<JitDbAccessConfiguration />, {
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    })
    expect(await screen.findByText('Loading authorized apps...')).toBeInTheDocument()
    expect(screen.getByRole('switch')).toBeDisabled()
    expect(screen.queryByText('No apps authorized')).not.toBeInTheDocument()
    await act(async () => finish?.())
    expect(await screen.findByText('Failed to load authorized apps')).toBeInTheDocument()
    expect(screen.getByRole('switch')).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Retry apps' }))
    await waitFor(() => expect(screen.getByRole('switch')).toBeEnabled())
    fireEvent.click(screen.getByRole('switch'))
    const dialog = await screen.findByRole('alertdialog')
    expect(dialog).toHaveTextContent('1 authorized app')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Who will regain access?' }))
    expect(within(dialog).getByText('Example Partner')).toBeInTheDocument()
  })

  test.each([
    {
      state: 'disabled',
      description:
        'Allow database connections using access tokens. No members currently have active access rules.',
    },
    {
      state: 'enabled',
      description:
        'Block new database connections using access tokens. Existing connections stay open.',
    },
  ] as const)(
    'explains the change when token access is $state and all rules have expired',
    async ({ state, description }) => {
      mockAccess({ state, roleExpiresAt: 1 })
      const toggle = await renderConfiguration()
      if (state === 'enabled') await waitFor(() => expect(toggle).toBeChecked())

      fireEvent.click(toggle)

      const dialog = await screen.findByRole('alertdialog')
      expect(within(dialog).getByText(description)).toBeInTheDocument()
      expect(
        within(dialog).queryByRole('button', { name: 'Who will regain access?' })
      ).not.toBeInTheDocument()
    }
  )

  test('cancels disabling without changing access and confirms through the real mutation', async () => {
    const update = mockAccess()
    const toggle = await renderConfiguration()
    await waitFor(() => expect(toggle).toBeChecked())
    fireEvent.click(toggle)
    const dialog = await screen.findByRole('alertdialog')
    expect(dialog).toHaveTextContent('1 member')
    expect(dialog).toHaveTextContent('Existing connections stay open.')
    expect(update).not.toHaveBeenCalled()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(toggle).toBeChecked()
    expect(update).not.toHaveBeenCalled()
    fireEvent.click(toggle)
    fireEvent.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Disable' })
    )
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(toggle).not.toBeChecked()
  })

  test('shows all 100 current members before enabling and confirms the update', async () => {
    const update = mockAccess({ state: 'disabled', memberCount: 100 })
    const toggle = await renderConfiguration()
    fireEvent.click(toggle)
    const dialog = await screen.findByRole('alertdialog')
    expect(dialog).toHaveTextContent('100 members open new database connections')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Who will regain access?' }))
    expect(within(dialog).getByText('member-99@example.com')).toBeInTheDocument()
    expect(update).not.toHaveBeenCalled()
    fireEvent.click(within(dialog).getByRole('button', { name: /^Enable$/ }))
    await waitFor(() => expect(update).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(toggle).toBeChecked()
  })

  test('explains a failed member list before allowing disabled access to be enabled', async () => {
    const update = mockAccess({ state: 'disabled' })
    addAPIMock({
      method: 'get',
      path: '/v1/projects/:ref/database/jit/list',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Member list unavailable' }, { status: 500 }),
    })
    customRender(<JitDbAccessConfiguration />, {
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    })
    const toggle = await screen.findByRole('switch', { name: 'Token access' })
    await waitFor(() => expect(toggle).toHaveAttribute('aria-busy', 'false'))
    expect(screen.getByText('Failed to load member access rules')).toBeInTheDocument()
    expect(toggle).not.toBeChecked()
    expect(toggle).toBeDisabled()
    fireEvent.click(toggle)
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(update).not.toHaveBeenCalled()
  })

  test('keeps the dialog open while saving and after a failure so the user can retry', async () => {
    mockAccess()
    let failRequest: (() => void) | undefined
    const pending = new Promise<void>((resolve) => {
      failRequest = resolve
    })
    let hasFailed = false
    addAPIMock({
      method: 'put',
      path: '/v1/projects/:ref/jit-access',
      response: async () => {
        if (!hasFailed) {
          hasFailed = true
          await pending
          return HttpResponse.json<APIErrorBody>(
            { message: 'Access update failed' },
            { status: 500 }
          )
        }
        return HttpResponse.json<Configuration>({ state: 'disabled', appliedSuccessfully: true })
      },
    })
    const toggle = await renderConfiguration()
    await waitFor(() => expect(toggle).toBeChecked())
    fireEvent.click(toggle)
    const dialog = await screen.findByRole('alertdialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Disable' }))
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeDisabled()
    )
    expect(dialog).toHaveTextContent('Disable token access')
    await act(async () => failRequest?.())
    expect(await within(dialog).findByText('Access update failed')).toBeInTheDocument()
    expect(toggle).toBeChecked()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Disable' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
  })
})
