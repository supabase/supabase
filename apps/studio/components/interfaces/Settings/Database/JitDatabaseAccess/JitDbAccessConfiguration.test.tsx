import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { components, paths } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { JitDbAccessConfiguration } from './JitDbAccessConfiguration'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type Configuration =
  paths['/v1/projects/{ref}/jit-access']['get']['responses'][200]['content']['application/json']
type JitList = components['schemas']['JitListAccessResponse_Output']
type Members = components['schemas']['ProjectMembersResponse_Output']

mockAnimationsApi()

function mockAccess({
  state = 'enabled',
  memberCount = 1,
  roleExpiresAt,
}: { state?: 'enabled' | 'disabled'; memberCount?: number; roleExpiresAt?: number } = {}) {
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
  customRender(<JitDbAccessConfiguration />, { profileContext: createMockProfileContext() })
  const toggle = await screen.findByRole('switch')
  await waitFor(() => expect(toggle).toBeEnabled())
  return toggle
}

describe('Temporary access confirmations', () => {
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
    expect(dialog).toHaveTextContent('1 member with active access rules')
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
    customRender(<JitDbAccessConfiguration />, { profileContext: createMockProfileContext() })
    const toggle = await screen.findByRole('switch', { name: 'Token access' })
    await waitFor(() => expect(toggle).toHaveAttribute('aria-busy', 'false'))
    expect(screen.getByText('Failed to load temporary access rules')).toBeInTheDocument()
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
