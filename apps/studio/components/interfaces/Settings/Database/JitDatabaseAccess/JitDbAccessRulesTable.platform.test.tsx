import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { expect, test, vi } from 'vitest'

import type { JitUserRule } from './JitDbAccess.types'
import { mockAccess } from './JitDbAccessConfiguration.test-fixtures'
import { JitDbAccessConnectionString } from './JitDbAccessInfo'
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
  fireEvent.click(within(table).getByRole('button', { name: 'View access' }))
  const sheet = await screen.findByRole('dialog')
  expect(await within(sheet).findByRole('textbox', { name: 'Connection string' })).toHaveValue(
    'postgresql://supabase_read_only_user:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
  )
  expect(screen.queryByRole('button', { name: 'Save rule' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Create rule' })).not.toBeInTheDocument()
  expect(privilegedRequest).not.toHaveBeenCalled()
})

test('shows a request-access message without a synthetic row for a limited member', async () => {
  addAPIMock({
    method: 'get',
    path: '/v1/projects/:ref/database/jit',
    response: () => new HttpResponse<never>(null, { status: 406 }),
  })
  renderTable({ withSheet: true })
  expect(await screen.findByText(/You don’t have database token access/)).toBeInTheDocument()
  expect(screen.queryByText('test@example.com')).not.toBeInTheDocument()
  expect(screen.queryByText('You')).not.toBeInTheDocument()
  expect(screen.queryByText('No rules yet')).not.toBeInTheDocument()
})

test('shows expired access in your row without offering a connection string', async () => {
  mockStatus([{ role: 'supabase_read_only_user', expires_at: 1 }])
  renderTable({ withSheet: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('test@example.com')).toBeInTheDocument()
  expect(within(table).getByText('Expired')).toBeInTheDocument()
  expect(screen.queryByText('Edit your access rule to renew your access.')).not.toBeInTheDocument()
  fireEvent.click(within(table).getByRole('button', { name: 'View access' }))
  const sheet = await screen.findByRole('dialog')
  expect(await within(sheet).findByText('supabase_read_only_user')).toBeInTheDocument()
  expect(
    within(sheet).queryByRole('textbox', { name: 'Connection string' })
  ).not.toBeInTheDocument()
})

test('keeps other member rules editable for a manager', async () => {
  mockStatus([{ role: 'supabase_read_only_user' }])
  const { onEditRule } = renderTable({ canManage: true })

  const table = await screen.findByRole('table')
  expect(within(table).queryByText('You')).not.toBeInTheDocument()
  expect(within(table).queryByRole('button', { name: 'View access' })).not.toBeInTheDocument()
  fireEvent.pointerDown(within(table).getByRole('button', { name: 'More actions' }), {
    button: 0,
    ctrlKey: false,
  })
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }))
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

test('shows IP restrictions and selects the active role for a single read-only connection string', async () => {
  mockStatus([
    {
      role: 'supabase_read_only_user',
      allowed_networks: { allowed_cidrs: [{ cidr: '192.0.2.0/24' }] },
    },
    { role: 'reporting_reader' },
    { role: 'expired_reader', expires_at: 1 },
  ])
  renderTable({ withSheet: true })

  const table = await screen.findByRole('table')
  expect(within(table).getByText('3 roles')).toBeInTheDocument()
  expect(within(table).getByText('2 active · 1 IP')).toBeInTheDocument()
  fireEvent.click(within(table).getByRole('button', { name: 'View access' }))
  const sheet = await screen.findByRole('dialog')
  const field = within(sheet).getByRole('textbox', { name: 'Connection string' })
  expect(within(sheet).getAllByRole('textbox', { name: 'Connection string' })).toHaveLength(1)
  expect(field).toHaveValue(
    'postgresql://supabase_read_only_user:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
  )
  fireEvent.click(within(sheet).getByRole('combobox', { name: 'Connect as' }))
  const options = await screen.findByRole('listbox')
  expect(within(options).queryByRole('option', { name: 'expired_reader' })).not.toBeInTheDocument()
  fireEvent.click(within(options).getByRole('option', { name: 'reporting_reader' }))
  expect(field).toHaveValue(
    'postgresql://reporting_reader:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
  )
  expect(within(sheet).getAllByRole('button', { name: 'Copy' })).toHaveLength(1)
  expect(within(sheet).getByText('192.0.2.0/24')).toBeInTheDocument()
})

test('uses the shared pooler session endpoint with SSL and token authentication', async () => {
  mockStatus([{ role: 'supabase_read_only_user' }])
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/config/supavisor',
    response: () =>
      HttpResponse.json<components['schemas']['SupavisorConfigResponse_Output'][]>([
        {
          connection_string:
            'postgresql://postgres.default:[YOUR-DATABASE-PASSWORD]@aws-1-test.pooler.supabase.com:6543/postgres',
          connectionString:
            'postgresql://postgres.default:[YOUR-DATABASE-PASSWORD]@aws-1-test.pooler.supabase.com:6543/postgres',
          database_type: 'PRIMARY',
          db_host: 'aws-1-test.pooler.supabase.com',
          db_name: 'postgres',
          db_port: 6543,
          db_user: 'postgres.default',
          default_pool_size: 15,
          identifier: 'pooler',
          is_using_scram_auth: true,
          max_client_conn: 200,
          pool_mode: 'transaction',
        },
      ]),
  })
  renderTable({ withSheet: true })
  const table = await screen.findByRole('table')
  fireEvent.click(within(table).getByRole('button', { name: 'View access' }))
  const sheet = await screen.findByRole('dialog')
  fireEvent.click(within(sheet).getByRole('combobox', { name: 'Connection method' }))
  fireEvent.click(
    within(await screen.findByRole('listbox')).getByRole('option', {
      name: 'Shared pooler (session mode)',
    })
  )
  const field = await within(sheet).findByRole('textbox', { name: 'Connection string' })
  await waitFor(() =>
    expect(field).toHaveValue(
      'postgresql://supabase_read_only_user.default:[ACCOUNT_ACCESS_TOKEN]@aws-1-test.pooler.supabase.com:5432/postgres?sslmode=require&options=-c%20jit%3Dtrue'
    )
  )
  const parsed = new URL(field.getAttribute('value') ?? '')
  expect(decodeURIComponent(parsed.username)).toBe('supabase_read_only_user.default')
  expect(parsed.hostname).toBe('aws-1-test.pooler.supabase.com')
  expect(parsed.port).toBe('5432')
  expect(parsed.searchParams.get('sslmode')).toBe('require')
  expect(parsed.searchParams.get('options')).toBe('-c jit=true')
  expect(within(sheet).getByRole('button', { name: 'Copy' })).toBeInTheDocument()
})

test.each(['unavailable', 'error'])(
  'keeps direct connections usable when shared pooler configuration is %s',
  async (state) => {
    mockStatus([{ role: 'supabase_read_only_user' }])
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref/config/supavisor',
      response: () =>
        state === 'error'
          ? HttpResponse.json<APIErrorBody>({ message: 'Forbidden' }, { status: 403 })
          : HttpResponse.json<components['schemas']['SupavisorConfigResponse_Output'][]>([]),
    })
    renderTable({ withSheet: true })
    const table = await screen.findByRole('table')
    fireEvent.click(within(table).getByRole('button', { name: 'View access' }))
    const sheet = await screen.findByRole('dialog')
    fireEvent.click(within(sheet).getByRole('combobox', { name: 'Connection method' }))
    fireEvent.click(
      within(await screen.findByRole('listbox')).getByRole('option', {
        name: 'Shared pooler (session mode)',
      })
    )
    expect(await within(sheet).findByText('Connection string unavailable.')).toBeInTheDocument()
    expect(
      within(sheet).queryByRole('textbox', { name: 'Connection string' })
    ).not.toBeInTheDocument()
    expect(within(sheet).queryByText(/Replace.*ACCOUNT_ACCESS_TOKEN/)).not.toBeInTheDocument()
    expect(within(sheet).queryByRole('button', { name: 'Copy' })).not.toBeInTheDocument()
    fireEvent.click(within(sheet).getByRole('combobox', { name: 'Connection method' }))
    fireEvent.click(
      within(await screen.findByRole('listbox')).getByRole('option', { name: 'Direct connection' })
    )
    expect(await within(sheet).findByRole('button', { name: 'Copy' })).toBeInTheDocument()
    expect(within(sheet).getByRole('textbox', { name: 'Connection string' })).toHaveValue(
      'postgresql://supabase_read_only_user:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
    )
  }
)

test('shows the normal empty state for a manager with no saved access rules', async () => {
  mockStatus([])
  renderTable({ canManage: true, users: [], withSheet: true })
  expect(await screen.findByText('No rules yet')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Add member' })).toBeInTheDocument()
  expect(screen.queryByText('test@example.com')).not.toBeInTheDocument()
  expect(screen.queryByText('You')).not.toBeInTheDocument()
  expect(screen.queryByText('No access')).not.toBeInTheDocument()
})

test('marks your saved access rule with You for a manager', async () => {
  mockStatus([{ role: 'supabase_read_only_user' }])
  renderTable({
    canManage: true,
    users: [
      { ...otherMember, id: currentUserId, memberId: currentUserId, email: 'test@example.com' },
    ],
  })
  const table = await screen.findByRole('table')
  expect(within(table).getByText('You')).toBeInTheDocument()
})

test('builds the direct token URI from the public host when the internal connection string is encrypted', async () => {
  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () =>
      HttpResponse.json<components['schemas']['ProjectDetailResponse_Output']>({
        cloud_provider: 'AWS',
        connectionString: 'encrypted-internal-value',
        db_host: 'db.default.supabase.co',
        dbVersion: '17.6',
        high_availability: false,
        id: 1,
        inserted_at: '',
        integration_source: null,
        is_branch_enabled: false,
        is_physical_backups_enabled: false,
        name: 'Test',
        organization_id: 1,
        ref: 'default',
        region: 'us-east-1',
        restUrl: '',
        status: 'ACTIVE_HEALTHY',
        subscription_id: '',
        updated_at: '',
      }),
  })
  customRender(<JitDbAccessConnectionString {...{ role: 'reader' }} />, {
    profileContext: createMockProfileContext(),
    authContext: createMockAuthContext(),
  })
  expect(await screen.findByRole('textbox', { name: 'Connection string' })).toHaveValue(
    'postgresql://reader:[ACCOUNT_ACCESS_TOKEN]@db.default.supabase.co:5432/postgres?sslmode=require'
  )
})
