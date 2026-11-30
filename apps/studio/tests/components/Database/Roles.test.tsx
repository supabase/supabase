import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { useState } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { RolePermissionsDialog } from '@/components/interfaces/Database/Roles/RolePermissionsDialog'
import { RoleRow } from '@/components/interfaces/Database/Roles/RoleRow'
import { RolesList } from '@/components/interfaces/Database/Roles/RolesList'
import type { PgRole } from '@/data/database-roles/database-roles-query'
import type { ProjectDetail } from '@/data/projects/project-detail-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

mockAnimationsApi()

const createRole = (id: number, name: string, comment: string | null = null): PgRole => ({
  id,
  name,
  isSuperuser: false,
  canCreateDb: false,
  canCreateRole: false,
  inheritRole: true,
  canLogin: true,
  isReplicationRole: false,
  canBypassRls: false,
  activeConnections: 0,
  connectionLimit: -1,
  validUntil: null,
  config: {},
  comment,
})

const roles = [
  createRole(1, 'postgres'),
  createRole(2, 'supabase_privileged_role'),
  createRole(3, 'supabase_auth_admin'),
  createRole(4, 'custom_role'),
  createRole(5, 'acme_user', '{"_supabase":{"oauth_app_id":"app"}}'),
]

beforeEach(() => {
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () =>
      HttpResponse.json<ProjectDetail>({
        cloud_provider: 'AWS',
        connectionString: null,
        db_host: 'localhost',
        high_availability: false,
        id: 1,
        inserted_at: '2026-01-01T00:00:00Z',
        integration_source: null,
        is_branch_enabled: false,
        is_physical_backups_enabled: false,
        name: 'Test project',
        organization_id: 1,
        ref: 'default',
        region: 'us-east-1',
        restUrl: 'http://localhost:54321',
        status: 'ACTIVE_HEALTHY',
        subscription_id: 'test-subscription',
        updated_at: '2026-01-01T00:00:00Z',
      }),
  })

  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: ({ request }) => {
      const key = new URL(request.url).searchParams.get('key')
      if (key === 'max-connections') {
        return HttpResponse.json<{ max_connections: string }[]>([{ max_connections: '100' }])
      }
      if (key === 'database-roles') {
        return HttpResponse.json<PgRole[]>(roles)
      }
      throw new Error(`Unexpected SQL request: ${key}`)
    },
  })
})

const RoleRowHarness = ({
  role,
  disabled = false,
  onSelectDelete = vi.fn(),
}: {
  role: PgRole
  disabled?: boolean
  onSelectDelete?: (id: string) => void
}) => {
  const [permissionsRoleId, setPermissionsRoleId] = useState<string | null>(null)
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false)

  return (
    <>
      <table>
        <tbody>
          <RoleRow
            role={role}
            disabled={disabled}
            onSelectEdit={(roleId) => {
              setPermissionsRoleId(roleId)
              setIsPermissionsOpen(true)
            }}
            onSelectResetPassword={vi.fn()}
            onSelectDelete={onSelectDelete}
          />
        </tbody>
      </table>
      {permissionsRoleId === role.id.toString() && (
        <RolePermissionsDialog
          role={role}
          open={isPermissionsOpen}
          disabled={disabled}
          onOpenChange={setIsPermissionsOpen}
        />
      )}
    </>
  )
}

describe('RoleRow', () => {
  test.each(['postgres', 'pg_database_owner', 'pg_read_all_data', 'pg_write_all_data'])(
    'disables Delete for the system role %s',
    async (name) => {
      const onSelectDelete = vi.fn()
      customRender(<RoleRowHarness role={createRole(1, name)} onSelectDelete={onSelectDelete} />)

      await userEvent.click(screen.getByRole('button', { name: `${name} actions` }))
      const deleteItem = await screen.findByRole('menuitem', { name: 'Delete' })
      expect(deleteItem).toBeAriaDisabled()
      fireEvent.click(deleteItem)
      expect(onSelectDelete).not.toHaveBeenCalled()
    }
  )

  test('explains why Delete is disabled for a system role', async () => {
    customRender(<RoleRowHarness role={createRole(1, 'postgres')} />)

    await userEvent.click(screen.getByRole('button', { name: 'postgres actions' }))
    expect(await screen.findByRole('menuitem', { name: 'Delete' })).toHaveAccessibleDescription(
      'System roles cannot be deleted.'
    )
    expect(screen.getByText('System roles cannot be deleted.')).toBeVisible()
  })

  test('keeps the postgres permission editor available', async () => {
    customRender(<RoleRowHarness role={createRole(1, 'postgres')} />)

    const row = screen.getByRole('row', { name: /postgres/ })
    row.focus()
    await userEvent.keyboard('{Enter}')
    const loginSwitch = await screen.findByRole('switch', { name: 'Can log in' })
    expect(loginSwitch).not.toBeDisabled()
    await userEvent.click(loginSwitch)
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled()
  })

  test('allows selecting a custom role for deletion', async () => {
    const onSelectDelete = vi.fn()
    customRender(
      <RoleRowHarness role={createRole(4, 'custom_role')} onSelectDelete={onSelectDelete} />
    )

    await userEvent.click(screen.getByRole('button', { name: 'custom_role actions' }))
    const deleteItem = await screen.findByRole('menuitem', { name: 'Delete' })
    expect(deleteItem).not.toBeAriaDisabled()
    await userEvent.click(deleteItem)
    expect(onSelectDelete).toHaveBeenCalledWith('4')
  })

  test('keeps disabled roles read-only', async () => {
    customRender(<RoleRowHarness disabled role={createRole(4, 'custom_role')} />)

    expect(screen.queryByRole('button', { name: 'custom_role actions' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('row', { name: /custom_role/ }))
    expect(screen.getByRole('switch', { name: 'Can log in' })).toBeChecked()
    for (const permission of screen.getAllByRole('switch')) {
      expect(permission).toBeDisabled()
    }
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Role permissions' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
  })
})

describe('RolesList', () => {
  test('clears the active connections filter when no roles match', async () => {
    customRender(<RolesList />)

    await screen.findByRole('row', { name: /custom_role/ })
    const projectRoles = screen.getByRole('region', { name: 'Project database roles' })
    const managedRoles = screen.getByRole('region', { name: 'Roles managed by Supabase' })
    expect(
      projectRoles.compareDocumentPosition(managedRoles) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'All roles' }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Active roles only' }))

    expect(projectRoles).not.toBeInTheDocument()
    expect(managedRoles).not.toBeInTheDocument()
    expect(screen.getByText('No results found')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.getByRole('region', { name: 'Project database roles' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Roles managed by Supabase' })).toBeInTheDocument()
  })

  test('sorts project roles from the column heading', async () => {
    customRender(<RolesList />)

    const table = within(screen.getByRole('table', { name: 'Project database roles' }))
    const customRole = await table.findByRole('row', { name: /custom_role/ })
    const postgresRole = table.getByRole('row', { name: /postgres/ })
    const sortByRole = table.getByRole('button', { name: 'Role' })

    await userEvent.click(sortByRole)
    await userEvent.click(sortByRole)

    expect(table.getByRole('columnheader', { name: 'Role' })).toHaveAttribute(
      'aria-sort',
      'descending'
    )
    expect(
      postgresRole.compareDocumentPosition(customRole) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy()
  })

  test('separates protected service roles from the project administrator and custom roles', async () => {
    customRender(<RolesList />)

    const serviceRoles = within(screen.getByRole('region', { name: 'Roles managed by Supabase' }))
    const projectRoles = within(screen.getByRole('region', { name: 'Project database roles' }))
    expect(await serviceRoles.findByText('supabase_privileged_role')).toBeInTheDocument()
    expect(serviceRoles.getByText('supabase_auth_admin')).toBeInTheDocument()
    expect(serviceRoles.getByText('acme_user')).toBeInTheDocument()
    expect(serviceRoles.queryByText('postgres')).not.toBeInTheDocument()
    expect(projectRoles.getByRole('row', { name: /postgres/ })).toBeInTheDocument()
    expect(projectRoles.getByRole('row', { name: /custom_role/ })).toBeInTheDocument()
    expect(
      serviceRoles.queryByRole('button', { name: 'supabase_privileged_role actions' })
    ).not.toBeInTheDocument()
  })

  test('opens the deletion confirmation for a custom role', async () => {
    customRender(<RolesList />)

    await userEvent.click(await screen.findByRole('button', { name: 'custom_role actions' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    const confirmation = await screen.findByRole('alertdialog', { name: 'Delete role' })
    expect(confirmation).toHaveAccessibleDescription(
      'Deleting “custom_role” also revokes its membership in other roles. This cannot be undone.'
    )
    await userEvent.click(within(confirmation).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  test('keeps the permissions dialog open when filters hide the row', async () => {
    customRender(<RolesList />)

    await userEvent.click(await screen.findByRole('row', { name: /custom_role/ }))
    const loginSwitch = await screen.findByRole('switch', { name: 'Can log in' })
    await userEvent.click(loginSwitch)
    expect(loginSwitch).not.toBeChecked()

    // Dialog overlays block pointer events; change still applies the search filter.
    fireEvent.change(screen.getByRole('textbox', { name: 'Search roles', hidden: true }), {
      target: { value: 'zzz-no-match' },
    })

    expect(screen.queryByRole('row', { name: /custom_role/ })).not.toBeInTheDocument()
    expect(screen.getByRole('dialog', { name: 'Role permissions' })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Can log in' })).not.toBeChecked()
  })
})
