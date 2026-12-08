import { QueryClient } from '@tanstack/react-query'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'

import { MembersView } from './MembersView'
import { organizationKeys } from '@/data/organization-members/keys'
import { organizationKeys as organizationKeysV1 } from '@/data/organizations/keys'
import { FGA_PERMISSIONS } from '@/hooks/misc/useCheckPermissionsV2'
import { createMockOrganizationResponse } from '@/tests/helpers'
import { createMockAuthContext } from '@/tests/lib/auth-helpers'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { mockPermissions } from '@/tests/lib/msw-permissions'
import type { PermissionsV2Response } from '@/tests/lib/permissions-fixtures'
import { createMockProfile, createMockProfileContext } from '@/tests/lib/profile-helpers'
import { renderRoute } from '@/tests/lib/route-render'

type OrganizationResponse = components['schemas']['OrganizationResponse_Output']
type OrganizationRoleResponse = components['schemas']['OrganizationRoleResponse_Output']
type OrganizationProjectsResponse = components['schemas']['OrganizationProjectsResponse_Output']
type ListEntitlementsResponse = components['schemas']['ListEntitlementsResponse_Output']
type MemberOutput = components['schemas']['Member_Output']
type InvitationResponse = components['schemas']['InvitationResponse_Output']
type AccessControlPermission = components['schemas']['AccessControlPermission']
type AssignMemberRoleBodyV2 = components['schemas']['AssignMemberRoleBodyV2']
type UpdateMemberRoleBody = components['schemas']['UpdateMemberRoleBody']

const ORG_SLUG = 'test-org'
const OWNER_GOTRUE_ID = 'gotrue-owner'
const MEMBER_GOTRUE_ID = 'gotrue-member'

const ORG_ROLE_IDS = {
  owner: 1,
  administrator: 2,
  developer: 3,
  readOnly: 4,
} as const

const PROJECTS = [
  { id: 1, ref: 'ref_1', name: 'Project 1' },
  { id: 2, ref: 'ref_2', name: 'Project 2' },
  { id: 3, ref: 'ref_3', name: 'Project 3' },
] as const

mockAnimationsApi()
window.HTMLElement.prototype.scrollIntoView = vi.fn()

const buildOrgRole = (
  id: number,
  name: string
): OrganizationRoleResponse['org_scoped_roles'][number] => ({
  id,
  name,
  base_role_id: id,
  description: null,
  projects: [],
})

const buildProjectRole = (
  id: number,
  baseRoleId: number,
  name: string,
  refs: readonly string[]
): OrganizationRoleResponse['project_scoped_roles'][number] => ({
  id,
  name: `${name}_${id}`,
  base_role_id: baseRoleId,
  description: null,
  projects: refs.map((ref) => {
    const project = PROJECTS.find((p) => p.ref === ref)!
    return { ref: project.ref, name: project.name }
  }),
})

const PERMISSIONS_V2_RESPONSE: PermissionsV2Response = {
  organizations: [
    {
      slug: ORG_SLUG,
      role: 'owner',
      permissions: [FGA_PERMISSIONS.ORGANIZATION.MEMBERS_WRITE],
      projects: [],
    },
  ],
}

interface MockServerState {
  memberRoleIds: number[]
  projectScopedRoles: OrganizationRoleResponse['project_scoped_roles'][number][]
  nextRoleId: number
  failAssignOnce?: string
  failDeleteRoleIdOnce?: { roleId: number; message: string }
  failUpdateRoleIdOnce?: { roleId: number; message: string }
  failRolesFetch?: boolean
  onAssignFailSideEffect?: (state: MockServerState) => void
  onUpdateFailSideEffect?: (state: MockServerState) => void
  requests: Array<
    | { type: 'assign'; roleId: number; projects?: readonly string[] }
    | { type: 'delete'; roleId: number }
    | { type: 'update'; roleId: number; projects: readonly string[] }
  >
}

function setupServer(initialState: Omit<MockServerState, 'requests' | 'nextRoleId'>) {
  const state: MockServerState = {
    ...initialState,
    memberRoleIds: [...initialState.memberRoleIds],
    projectScopedRoles: initialState.projectScopedRoles.map((r) => ({
      ...r,
      projects: [...r.projects],
    })),
    nextRoleId: 200,
    requests: [],
  }

  const orgScopedRoles: OrganizationRoleResponse['org_scoped_roles'] = [
    buildOrgRole(ORG_ROLE_IDS.owner, 'Owner'),
    buildOrgRole(ORG_ROLE_IDS.administrator, 'Administrator'),
    buildOrgRole(ORG_ROLE_IDS.developer, 'Developer'),
    buildOrgRole(ORG_ROLE_IDS.readOnly, 'Read-only'),
  ]

  addAPIMock({
    method: 'get',
    path: '/platform/organizations',
    response: () =>
      HttpResponse.json<OrganizationResponse[]>([
        createMockOrganizationResponse({ id: 1, slug: ORG_SLUG, name: 'Test Org' }),
      ]),
  })

  addAPIMock({
    method: 'get',
    path: '/platform/profile/permissions',
    response: () => HttpResponse.json<AccessControlPermission[]>([]),
  })

  mockPermissions(PERMISSIONS_V2_RESPONSE)

  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/members',
    response: () =>
      HttpResponse.json<MemberOutput[]>([
        {
          gotrue_id: OWNER_GOTRUE_ID,
          avatar_url: null,
          is_sso_user: false,
          metadata: {},
          mfa_enabled: true,
          primary_email: 'owner@example.com',
          role_ids: [ORG_ROLE_IDS.owner],
          username: 'owner',
        },
        {
          gotrue_id: MEMBER_GOTRUE_ID,
          avatar_url: null,
          is_sso_user: false,
          metadata: {},
          mfa_enabled: false,
          primary_email: 'member@example.com',
          role_ids: [...state.memberRoleIds],
          username: 'member',
        },
      ]),
  })

  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/members/invitations',
    response: () => HttpResponse.json<InvitationResponse>({ invitations: [] }),
  })

  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/roles',
    response: () => {
      if (state.failRolesFetch) {
        return HttpResponse.json<APIErrorBody>({ message: 'Roles unavailable' }, { status: 403 })
      }
      return HttpResponse.json<OrganizationRoleResponse>({
        org_scoped_roles: orgScopedRoles,
        project_scoped_roles: state.projectScopedRoles.map((r) => ({
          ...r,
          projects: [...r.projects],
        })),
      })
    },
  })

  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/projects',
    response: () =>
      HttpResponse.json<OrganizationProjectsResponse>({
        pagination: { count: PROJECTS.length, limit: 96, offset: 0 },
        projects: PROJECTS.map((p) => ({
          ref: p.ref,
          name: p.name,
          cloud_provider: 'AWS',
          region: 'us-east-1',
          status: 'ACTIVE_HEALTHY',
          integration_source: null,
          is_branch: false,
          databases: [],
          inserted_at: '2026-01-01T00:00:00Z',
        })),
      }),
  })

  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/entitlements',
    response: () =>
      HttpResponse.json<ListEntitlementsResponse>({
        entitlements: [
          {
            config: { enabled: true },
            feature: { key: 'project_scoped_roles', type: 'boolean' },
            hasAccess: true,
            type: 'boolean',
          },
        ],
      }),
  })

  addAPIMock({
    method: 'patch',
    path: '/platform/organizations/:slug/members/:gotrue_id',
    response: async ({ request }) => {
      const body = (await request.json()) as AssignMemberRoleBodyV2
      state.requests.push({
        type: 'assign',
        roleId: body.role_id,
        projects: body.role_scoped_projects,
      })

      if (state.failAssignOnce) {
        const message = state.failAssignOnce
        state.failAssignOnce = undefined
        state.onAssignFailSideEffect?.(state)
        return HttpResponse.json<APIErrorBody>({ message }, { status: 400 })
      }

      if (body.role_scoped_projects && body.role_scoped_projects.length > 0) {
        const alreadyExists = state.projectScopedRoles.some(
          (r) => r.base_role_id === body.role_id && state.memberRoleIds.includes(r.id)
        )
        if (alreadyExists) {
          return HttpResponse.json<APIErrorBody>(
            { message: 'Role already assigned to member' },
            { status: 400 }
          )
        }
        const baseRole = orgScopedRoles.find((r) => r.id === body.role_id)!
        const newRoleId = state.nextRoleId++
        state.projectScopedRoles.push(
          buildProjectRole(newRoleId, body.role_id, baseRole.name, body.role_scoped_projects)
        )
        state.memberRoleIds.push(newRoleId)
      } else {
        state.memberRoleIds = [body.role_id]
        state.projectScopedRoles = []
      }

      return new HttpResponse(null, { status: 200 })
    },
  })

  addAPIMock({
    method: 'delete',
    path: '/platform/organizations/:slug/members/:gotrue_id/roles/:role_id',
    response: ({ params }) => {
      const roleId = Number(params.role_id)
      state.requests.push({ type: 'delete', roleId })

      if (state.failDeleteRoleIdOnce?.roleId === roleId) {
        const { message } = state.failDeleteRoleIdOnce
        state.failDeleteRoleIdOnce = undefined
        return HttpResponse.json<APIErrorBody>({ message }, { status: 500 })
      }

      if (!state.memberRoleIds.includes(roleId)) {
        return HttpResponse.json<APIErrorBody>(
          { message: 'Could not find provided role' },
          { status: 404 }
        )
      }

      state.memberRoleIds = state.memberRoleIds.filter((id) => id !== roleId)
      state.projectScopedRoles = state.projectScopedRoles.filter((r) => r.id !== roleId)
      return new HttpResponse(null, { status: 200 })
    },
  })

  addAPIMock({
    method: 'put',
    path: '/platform/organizations/:slug/members/:gotrue_id/roles/:role_id',
    response: async ({ params, request }) => {
      const roleId = Number(params.role_id)
      const body = (await request.json()) as UpdateMemberRoleBody
      const refs = body.role_scoped_projects ?? []
      state.requests.push({ type: 'update', roleId, projects: refs })

      if (state.failUpdateRoleIdOnce?.roleId === roleId) {
        const { message } = state.failUpdateRoleIdOnce
        state.failUpdateRoleIdOnce = undefined
        state.onUpdateFailSideEffect?.(state)
        return HttpResponse.json<APIErrorBody>({ message }, { status: 500 })
      }

      const roleIndex = state.projectScopedRoles.findIndex((r) => r.id === roleId)
      if (roleIndex === -1) {
        return HttpResponse.json<APIErrorBody>(
          { message: 'Could not find provided role' },
          { status: 404 }
        )
      }

      state.projectScopedRoles[roleIndex] = {
        ...state.projectScopedRoles[roleIndex],
        projects: refs.map((ref) => {
          const project = PROJECTS.find((p) => p.ref === ref)!
          return { ref: project.ref, name: project.name }
        }),
      }
      return new HttpResponse(null, { status: 200 })
    },
  })

  return state
}

async function renderMembersView() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const TeamRoute = createRoute({
    getParentRoute: () => createRootRoute(),
    path: 'team',
    component: () => (
      <MembersView
        searchString=""
        mfaFilter="all"
        roleNames={[]}
        totalNumOrgProjects={PROJECTS.length}
      />
    ),
  })
  const rendered = await renderRoute(TeamRoute, {
    routeId: '/_app/org/$slug/team',
    url: `/org/${ORG_SLUG}/team`,
    queryClient,
    authContext: createMockAuthContext(),
    profileContext: createMockProfileContext({
      profile: createMockProfile({
        gotrue_id: OWNER_GOTRUE_ID,
        primary_email: 'owner@example.com',
        username: 'owner',
      }),
    }),
  })
  return { ...rendered, queryClient }
}

function getPanelProjectRow(panel: HTMLElement, projectName: string) {
  return within(panel).getByRole('group', { name: projectName })
}

describe('MembersView Manage access partial failure handling', () => {
  let toastErrorSpy: ReturnType<typeof vi.spyOn>
  let toastSuccessSpy: ReturnType<typeof vi.spyOn>

  beforeAll(() => {
    // MembersView virtualizes rows with @tanstack/react-virtual; jsdom reports 0x0 elements
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 600 })
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 1000 })
  })

  afterAll(() => {
    // @ts-expect-error -- restoring jsdom's default zero-size getters
    delete HTMLElement.prototype.offsetHeight
    // @ts-expect-error -- restoring jsdom's default zero-size getters
    delete HTMLElement.prototype.offsetWidth
  })

  beforeEach(() => {
    toastErrorSpy = vi.spyOn(toast, 'error').mockImplementation(() => '')
    toastSuccessSpy = vi.spyOn(toast, 'success').mockImplementation(() => '')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('refreshes roles, shows a single error toast, and retries only remaining changes when delete succeeds and update fails', async () => {
    const user = userEvent.setup()
    const server = setupServer({
      memberRoleIds: [101, 102],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1', 'ref_2']),
        buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_3']),
      ],
      failUpdateRoleIdOnce: { roleId: 101, message: 'Update failed' },
    })

    await renderMembersView()

    const manageButton = await screen.findByRole('button', { name: 'Manage access' })
    await user.click(manageButton)

    const panel = await screen.findByRole('dialog')
    expect(within(panel).getByText('Project 1')).toBeInTheDocument()
    expect(within(panel).getByText('Project 2')).toBeInTheDocument()
    expect(within(panel).getByText('Project 3')).toBeInTheDocument()

    // Remove Project 3 (deletes role 102) and Project 2 (updates role 101 to [ref_1])
    await user.click(within(getPanelProjectRow(panel, 'Project 3')).getByRole('button'))
    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))

    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))
    const confirmButton = await screen.findByRole('button', { name: 'Update roles' })
    fireEvent.click(confirmButton)

    // Confirmation modal closes after failure and only one error toast is shown
    await waitFor(() => {
      expect(screen.queryByText('Confirm to change roles of member')).not.toBeInTheDocument()
    })
    expect(toastErrorSpy).toHaveBeenCalledTimes(1)
    expect(toastErrorSpy).toHaveBeenCalledWith('Failed to update role: Update failed')

    // Panel stays open and refreshes to the current server roles:
    // Project 3 was already deleted; Project 1 and Project 2 remain
    expect(within(panel).queryByText('Project 3')).not.toBeInTheDocument()
    expect(within(panel).getByText('Project 1')).toBeInTheDocument()
    expect(within(panel).getByText('Project 2')).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Save roles' })).toBeDisabled()

    // The Team table row behind the panel also reflects the partial update (2 projects left)
    expect(screen.getByText('2 projects')).toBeInTheDocument()

    // Retry only the remaining change (removing Project 2)
    server.requests.length = 0
    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))
    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Update roles' }))

    await waitFor(() => {
      expect(toastSuccessSpy).toHaveBeenCalledWith('Successfully updated role for member')
    })

    // Only the remaining PUT is sent; the already-deleted role 102 is not deleted again
    expect(server.requests).toEqual([{ type: 'update', roleId: 101, projects: ['ref_1'] }])
  })

  test('refreshes newly assigned roles from member data when assign succeeds and delete fails', async () => {
    const user = userEvent.setup()
    const server = setupServer({
      memberRoleIds: [101, 102],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1']),
        buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_2']),
      ],
      failDeleteRoleIdOnce: { roleId: 102, message: 'Delete failed' },
    })

    await renderMembersView()

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')

    // Change Project 1 from Developer to Read-only (assigns new role + deletes 101)
    // and remove Project 2 (deletes 102, which fails)
    const project1Row = getPanelProjectRow(panel, 'Project 1')
    await user.click(within(project1Row).getByRole('combobox'))
    const listbox = await screen.findByRole('listbox')
    await user.click(within(listbox).getByRole('option', { name: /Read-only/ }))

    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))

    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Update roles' }))

    await waitFor(() => {
      expect(screen.queryByText('Confirm to change roles of member')).not.toBeInTheDocument()
    })
    expect(toastErrorSpy).toHaveBeenCalledTimes(1)
    expect(toastErrorSpy).toHaveBeenCalledWith('Failed to update role: Delete failed')

    // Panel reflects the newly created Read-only role on Project 1 and remaining Admin on Project 2
    expect(within(getPanelProjectRow(panel, 'Project 1')).getByRole('combobox')).toHaveTextContent(
      'Read-only'
    )
    expect(within(getPanelProjectRow(panel, 'Project 2')).getByRole('combobox')).toHaveTextContent(
      'Administrator'
    )

    // Retrying only deletes role 102 without re-sending the already-completed assign or delete 101
    server.requests.length = 0
    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))
    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Update roles' }))

    await waitFor(() => {
      expect(toastSuccessSpy).toHaveBeenCalledWith('Successfully updated role for member')
    })

    expect(server.requests).toEqual([{ type: 'delete', roleId: 102 }])
  })

  test('shows a single error toast and refreshes roles when an org-scoped role save fails', async () => {
    const user = userEvent.setup()
    setupServer({
      memberRoleIds: [ORG_ROLE_IDS.developer],
      projectScopedRoles: [],
      failAssignOnce: 'Role conflict',
      onAssignFailSideEffect: (state) => {
        // Simulate server state having changed externally to Read-only
        state.memberRoleIds = [ORG_ROLE_IDS.readOnly]
      },
    })

    await renderMembersView()

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')

    const roleSelect = within(panel).getByRole('combobox')
    expect(roleSelect).toHaveTextContent('Developer')

    await user.click(roleSelect)
    const listbox = await screen.findByRole('listbox')
    await user.click(within(listbox).getByRole('option', { name: /Administrator/ }))

    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Update roles' }))

    await waitFor(() => {
      expect(screen.queryByText('Confirm to change roles of member')).not.toBeInTheDocument()
    })
    expect(toastErrorSpy).toHaveBeenCalledTimes(1)
    expect(toastErrorSpy).toHaveBeenCalledWith('Failed to update role: Role conflict')
    expect(within(panel).getByRole('combobox')).toHaveTextContent('Read-only')
  })

  test('preserves unsaved edits in the panel when cancelling the confirmation modal', async () => {
    const user = userEvent.setup()
    setupServer({
      memberRoleIds: [101, 102],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1']),
        buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_2']),
      ],
    })

    await renderMembersView()

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')

    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))
    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))

    expect(await screen.findByText('Confirm to change roles of member')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    await waitFor(() => {
      expect(screen.queryByText('Confirm to change roles of member')).not.toBeInTheDocument()
    })

    expect(within(panel).queryByText('Project 2')).not.toBeInTheDocument()
    expect(within(panel).getByText('Project 1')).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Save roles' })).toBeEnabled()
  })

  test('closes the panel instead of showing stale roles when post-save refresh fails', async () => {
    const user = userEvent.setup()
    setupServer({
      memberRoleIds: [101, 102],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1', 'ref_2']),
        buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_3']),
      ],
      failUpdateRoleIdOnce: { roleId: 101, message: 'Update failed' },
      onUpdateFailSideEffect: (state) => {
        // Subsequent refresh of organization roles fails
        state.failRolesFetch = true
      },
    })

    await renderMembersView()

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')

    await user.click(within(getPanelProjectRow(panel, 'Project 3')).getByRole('button'))
    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))
    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Update roles' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(toastErrorSpy).toHaveBeenCalledTimes(1)
    expect(toastErrorSpy).toHaveBeenCalledWith('Failed to update role: Update failed')
    expect(await screen.findByText('Failed to retrieve organization roles')).toBeInTheDocument()
  })

  test('confirms before discarding unsaved edits when closing the panel and closes immediately when clean', async () => {
    const user = userEvent.setup()
    setupServer({
      memberRoleIds: [101, 102],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1']),
        buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_2']),
      ],
    })

    await renderMembersView()

    // Clean panel closes immediately with no discard confirmation
    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const cleanPanel = await screen.findByRole('dialog')
    await user.click(within(cleanPanel).getByRole('button', { name: 'Cancel' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument()

    // Dirty panel prompts before discarding; "Keep editing" preserves the draft
    await user.click(screen.getByRole('button', { name: 'Manage access' }))
    const dirtyPanel = await screen.findByRole('dialog')
    await user.click(within(getPanelProjectRow(dirtyPanel, 'Project 2')).getByRole('button'))
    await user.click(within(dirtyPanel).getByRole('button', { name: 'Cancel' }))

    expect(await screen.findByText('Unsaved changes')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep editing' }))

    await waitFor(() => {
      expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument()
    })
    expect(within(dirtyPanel).queryByText('Project 2')).not.toBeInTheDocument()
    expect(within(dirtyPanel).getByRole('button', { name: 'Save roles' })).toBeEnabled()

    // Confirming "Discard changes" closes the panel and resets the draft for the next open
    await user.click(within(dirtyPanel).getByRole('button', { name: 'Cancel' }))
    expect(await screen.findByText('Unsaved changes')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Discard changes' }))

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: 'Manage access' }))
    const reopenedPanel = await screen.findByRole('dialog')
    expect(within(reopenedPanel).getByText('Project 2')).toBeInTheDocument()
  })

  test('blocks saving and requires reload when a background refresh changes roles mid-edit', async () => {
    const user = userEvent.setup()
    const server = setupServer({
      memberRoleIds: [101],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1', 'ref_2']),
      ],
    })

    const { queryClient } = await renderMembersView()

    const triggerBackgroundRefresh = async () => {
      await act(async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: organizationKeys.rolesV2(ORG_SLUG) }),
          queryClient.invalidateQueries({ queryKey: organizationKeysV1.members(ORG_SLUG) }),
        ])
      })
    }

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')

    // Remove Project 2 to enter a dirty draft state
    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))
    expect(within(panel).getByRole('button', { name: 'Save roles' })).toBeEnabled()

    // A background refresh with identical server roles does not flag a conflict
    await triggerBackgroundRefresh()
    expect(
      within(panel).queryByText('Roles changed while you were editing')
    ).not.toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Save roles' })).toBeEnabled()

    // Another admin assigns Administrator on Project 3 while this panel has unsaved edits
    server.memberRoleIds.push(102)
    server.projectScopedRoles.push(
      buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_3'])
    )
    await triggerBackgroundRefresh()

    expect(
      await within(panel).findByText('Roles changed while you were editing')
    ).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Save roles' })).toBeDisabled()

    // Reloading resets the draft to the refreshed server roles including Project 3
    await user.click(within(panel).getByRole('button', { name: 'Reload roles' }))
    expect(
      within(panel).queryByText('Roles changed while you were editing')
    ).not.toBeInTheDocument()
    expect(within(panel).getByText('Project 1')).toBeInTheDocument()
    expect(within(panel).getByText('Project 2')).toBeInTheDocument()
    expect(within(panel).getByText('Project 3')).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: 'Save roles' })).toBeDisabled()
  })

  test('disables confirmation when external role changes arrive while the confirmation modal is open', async () => {
    const user = userEvent.setup()
    const server = setupServer({
      memberRoleIds: [101],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1', 'ref_2']),
      ],
    })

    const { queryClient } = await renderMembersView()

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')

    await user.click(within(getPanelProjectRow(panel, 'Project 2')).getByRole('button'))
    await user.click(within(panel).getByRole('button', { name: 'Save roles' }))

    const confirmButton = await screen.findByRole('button', { name: 'Update roles' })
    expect(confirmButton).toBeEnabled()

    // Another admin adds Project 3 while the confirmation modal is open
    server.memberRoleIds.push(102)
    server.projectScopedRoles.push(
      buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_3'])
    )
    await act(async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: organizationKeys.rolesV2(ORG_SLUG) }),
        queryClient.invalidateQueries({ queryKey: organizationKeysV1.members(ORG_SLUG) }),
      ])
    })

    expect(await screen.findByText('Roles changed while you were editing')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Update roles' })).toBeDisabled()
  })

  test('treats a reverted project-scoped role change as unchanged', async () => {
    const user = userEvent.setup()
    const server = setupServer({
      memberRoleIds: [101, 102],
      projectScopedRoles: [
        buildProjectRole(101, ORG_ROLE_IDS.developer, 'Developer', ['ref_1']),
        buildProjectRole(102, ORG_ROLE_IDS.administrator, 'Administrator', ['ref_2']),
      ],
    })

    const selectProjectRole = async (panel: HTMLElement, projectName: string, roleName: RegExp) => {
      await user.click(within(getPanelProjectRow(panel, projectName)).getByRole('combobox'))
      const listbox = await screen.findByRole('listbox')
      await user.click(within(listbox).getByRole('option', { name: roleName }))
    }

    await renderMembersView()

    await user.click(await screen.findByRole('button', { name: 'Manage access' }))
    const panel = await screen.findByRole('dialog')
    const saveButton = within(panel).getByRole('button', { name: 'Save roles' })
    expect(saveButton).toBeDisabled()

    // Change Project 1 Developer -> Administrator, then revert back to Developer
    await selectProjectRole(panel, 'Project 1', /Administrator/)
    expect(saveButton).toBeEnabled()

    await selectProjectRole(panel, 'Project 1', /Developer/)
    expect(saveButton).toBeDisabled()

    // Reverting clears the dirty draft, so Cancel closes without a discard prompt
    await user.click(within(panel).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument()

    // Reverting Project 1 while changing Project 2 only confirms and saves Project 2
    await user.click(screen.getByRole('button', { name: 'Manage access' }))
    const reopenedPanel = await screen.findByRole('dialog')

    await selectProjectRole(reopenedPanel, 'Project 2', /Read-only/)
    await selectProjectRole(reopenedPanel, 'Project 1', /Administrator/)
    await selectProjectRole(reopenedPanel, 'Project 1', /Developer/)

    await user.click(within(reopenedPanel).getByRole('button', { name: 'Save roles' }))
    const confirmDialog = await screen.findByRole('dialog', {
      name: 'Confirm to change roles of member',
    })
    expect(within(confirmDialog).getByText(/Updating 1 role/)).toBeInTheDocument()
    expect(within(confirmDialog).getByText('Project 2')).toBeInTheDocument()
    expect(within(confirmDialog).queryByText('Project 1')).not.toBeInTheDocument()

    fireEvent.click(within(confirmDialog).getByRole('button', { name: 'Update roles' }))

    await waitFor(() => {
      expect(toastSuccessSpy).toHaveBeenCalledWith('Successfully updated role for member')
    })
    expect(server.requests).toEqual([
      { type: 'assign', roleId: ORG_ROLE_IDS.readOnly, projects: ['ref_2'] },
      { type: 'delete', roleId: 102 },
    ])
  })
})
