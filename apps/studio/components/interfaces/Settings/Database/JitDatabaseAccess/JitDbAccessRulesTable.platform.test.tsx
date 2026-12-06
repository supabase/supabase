import { fireEvent, screen, within } from '@testing-library/react'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'

import type { JitUserRule } from './JitDbAccess.types'
import { JitDbAccessRulesTable } from './JitDbAccessRulesTable'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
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

function renderTable({ canManage = false, users = [otherMember] } = {}) {
  mockProjectGrantContext({
    ref: 'default',
    ...(canManage ? {} : { permissions: NO_PERMISSIONS }),
  })
  const onEditRule = vi.fn()
  customRender(
    <JitDbAccessRulesTable
      users={users}
      canUpdate={canManage}
      onAddRule={vi.fn()}
      onEditRule={onEditRule}
      onDeleteRule={vi.fn()}
    />,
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

test('shows only your access in the table when you cannot manage other members', async () => {
  mockStatus([{ role: 'supabase_read_only_user' }])
  renderTable()

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('You')).toBeInTheDocument()
  expect(within(table).getByText('1 role')).toBeInTheDocument()
  expect(screen.queryByText('supabase_read_only_user')).not.toBeInTheDocument()
  expect(within(table).getByText('Active')).toBeInTheDocument()
  expect(screen.queryByText('other@example.com')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Add member' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument()

  fireEvent.click(within(table).getByRole('button', { name: 'View your access' }))
  expect(await screen.findByText('supabase_read_only_user')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Copy connection string' })).toBeInTheDocument()
})

test('keeps your row visible when no access rule exists', async () => {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () => new HttpResponse<never>(null, { status: 406 }),
  })
  renderTable()

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('No access')).toBeInTheDocument()
  expect(screen.queryByText('No rules yet')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy connection string' })).not.toBeInTheDocument()
})

test('shows expired access in your row without offering a connection string', async () => {
  mockStatus([{ role: 'supabase_read_only_user', expires_at: 1 }])
  renderTable()

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('Expired')).toBeInTheDocument()
  expect(screen.queryByText('Edit your access rule to renew your access.')).not.toBeInTheDocument()
  fireEvent.click(within(table).getByRole('button', { name: 'View your access' }))
  expect(await screen.findByText('supabase_read_only_user')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy connection string' })).not.toBeInTheDocument()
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
