import { fireEvent, screen, within } from '@testing-library/react'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'

import type { JitUserRule } from './JitDbAccess.types'
import { mockAccess } from './JitDbAccessConfiguration.test-fixtures'
import { JitDbAccessRuleSheet } from './JitDbAccessRuleSheet'
import { JitDbAccessRulesTable } from './JitDbAccessRulesTable'
import { API_URL } from '@/lib/constants'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { NO_PERMISSIONS } from '@/tests/lib/permissions-fixtures'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockAnimationsApi()

type AccessStatus = components['schemas']['JitAccessResponse_Output']

const currentUserId = '00000000-0000-0000-0000-000000000000'
const otherMember: JitUserRule = {
  id: 'other-member',
  memberId: 'other-member',
  email: 'other@example.com',
  name: 'Other member',
  grants: [],
  status: { active: 0, expired: 0, activeIp: 0, expiredIp: 0 },
}

function renderTable({ canManage = false, users = [otherMember], withSheet = false } = {}) {
  mockProjectGrantContext({
    ref: 'default',
    ...(canManage ? {} : { permissions: NO_PERMISSIONS }),
  })
  const onEditRule = vi.fn()
  customRender(
    <>
      <JitDbAccessRulesTable
        users={users}
        canUpdate={canManage}
        onAddRule={vi.fn()}
        onEditRule={onEditRule}
        onDeleteRule={vi.fn()}
      />
      {withSheet && (
        <JitDbAccessRuleSheet
          memberOptions={[]}
          membersWithRules={new Set()}
          availableMembersForAddCount={0}
        />
      )}
    </>,
    {
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  )
  return { onEditRule }
}

function mockStatus(userRoles: AccessStatus['user_roles']) {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () =>
      HttpResponse.json<AccessStatus>({ user_id: currentUserId, user_roles: userRoles }),
  })
}

test('opens your read-only access sheet without exposing other members or management actions', async () => {
  mockStatus([{ role: 'supabase_read_only_user' }])
  const privilegedRequest = vi.fn(() =>
    HttpResponse.json<APIErrorBody>({ message: 'Not allowed' }, { status: 403 })
  )
  mswServer.use(
    http.get(`${API_URL}/v1/projects/:ref/database/jit/list`, privilegedRequest),
    http.get(`${API_URL}/platform/projects/:ref/members`, privilegedRequest),
    http.post(`${API_URL}/platform/pg-meta/:ref/query`, privilegedRequest)
  )
  renderTable({ withSheet: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('You')).toBeInTheDocument()
  expect(within(table).getByText('1 role')).toBeInTheDocument()
  expect(screen.queryByText('supabase_read_only_user')).not.toBeInTheDocument()
  expect(within(table).getByText('Active')).toBeInTheDocument()
  expect(screen.queryByText('other@example.com')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Add member' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument()

  expect(screen.queryByRole('button', { name: 'View your access' })).not.toBeInTheDocument()
  fireEvent.click(within(table).getByText('test@example.com'))
  expect(await screen.findByText('supabase_read_only_user')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Save rule' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Create rule' })).not.toBeInTheDocument()
  expect(privilegedRequest).not.toHaveBeenCalled()
})

test('keeps your row visible when no access rule exists', async () => {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () => new HttpResponse<never>(null, { status: 406 }),
  })
  renderTable({ withSheet: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('No access')).toBeInTheDocument()
  expect(screen.queryByText('No rules yet')).not.toBeInTheDocument()
  fireEvent.click(within(table).getByText('test@example.com'))
  expect(await screen.findByRole('dialog')).toHaveTextContent(
    'You don’t have database token access'
  )
  expect(screen.queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument()
})

test('shows expired access in your row without offering a connection string', async () => {
  mockStatus([{ role: 'supabase_read_only_user', expires_at: 1 }])
  renderTable({ withSheet: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('Expired')).toBeInTheDocument()
  expect(screen.queryByText('Edit your access rule to renew your access.')).not.toBeInTheDocument()
  fireEvent.click(within(table).getByText('test@example.com'))
  expect(await screen.findByText('supabase_read_only_user')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument()
})

test('keeps other member rules editable for a manager', async () => {
  mockStatus([{ role: 'supabase_read_only_user' }])
  const { onEditRule } = renderTable({ canManage: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('You')).toBeInTheDocument()
  fireEvent.click(within(table).getByText('other@example.com'))
  expect(onEditRule).toHaveBeenCalledWith(otherMember)
})

test('shows a failed personal status request instead of claiming you have no access', async () => {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () => HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 500 }),
  })
  renderTable()

  expect(await screen.findByText('Failed to retrieve member access status')).toBeInTheDocument()
  expect(screen.queryByText('No access')).not.toBeInTheDocument()
  expect(screen.queryByText('No rules yet')).not.toBeInTheDocument()
})

test('keeps connection copying in your editable member sheet', async () => {
  mockAccess()
  mockProjectGrantContext({ ref: 'default' })
  mockStatus([{ role: 'supabase_read_only_user' }])
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit/list',
    response: () =>
      HttpResponse.json<components['schemas']['JitListAccessResponse_Output']>({
        items: [
          {
            user_id: currentUserId,
            primary_email: 'test@example.com',
            invite_id: null,
            expires_at: null,
            user_roles: [{ role: 'supabase_read_only_user' }],
          },
        ],
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/members',
    response: () =>
      HttpResponse.json<components['schemas']['ProjectMembersResponse_Output']>({
        members: [
          { user_id: currentUserId, primary_email: 'test@example.com', username: 'test-user' },
        ],
      }),
  })
  customRender(
    <JitDbAccessRuleSheet
      memberOptions={[{ id: currentUserId, email: 'test@example.com' }]}
      membersWithRules={new Set([currentUserId])}
      availableMembersForAddCount={0}
    />,
    {
      nuqs: { searchParams: { jit_edit: currentUserId }, hasMemory: true },
      profileContext: createMockProfileContext(),
      authContext: createMockAuthContext(),
    }
  )
  const sheet = await screen.findByRole('dialog')
  expect(
    within(sheet).getByRole('heading', { name: 'Edit member access rule' })
  ).toBeInTheDocument()
  expect(within(sheet).getByRole('button', { name: 'Save rule' })).toBeInTheDocument()
  expect(await within(sheet).findByRole('button', { name: 'Copy' })).toBeInTheDocument()
})

test('shows IP restrictions and separate connection strings for each active personal role', async () => {
  mockStatus([
    {
      role: 'supabase_read_only_user',
      allowed_networks: { allowed_cidrs: [{ cidr: '192.0.2.0/24' }] },
    },
    { role: 'reporting_reader' },
  ])
  renderTable({ withSheet: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('2 roles')).toBeInTheDocument()
  expect(within(table).getByText('Active · IP')).toBeInTheDocument()
  fireEvent.click(within(table).getByRole('button', { name: /Open member access rule for/ }))
  const sheet = await screen.findByRole('dialog')
  const fields = within(sheet).getAllByRole('textbox', { name: 'Connection string' })
  expect(fields).toHaveLength(2)
  expect(fields[0]).toHaveValue(
    'postgres://supabase_read_only_user:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres'
  )
  expect(fields[1]).toHaveValue(
    'postgres://reporting_reader:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres'
  )
  expect(within(sheet).getAllByRole('button', { name: 'Copy' })).toHaveLength(2)
  expect(within(sheet).getByText('192.0.2.0/24')).toBeInTheDocument()
})
