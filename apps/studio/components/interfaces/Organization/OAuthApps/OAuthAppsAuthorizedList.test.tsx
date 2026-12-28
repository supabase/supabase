import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockAnimationsApi, mockIntersectionObserver } from 'jsdom-testing-mocks'
import merge from 'lodash/merge'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { PartialDeep } from 'type-fest'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { OAuthAppsAuthorizedList } from '@/components/interfaces/Organization/OAuthApps/OAuthAppsAuthorizedList'
import { OAuthApproval, OAuthApprovalsData } from '@/data/oauth-apps/oauth-apps-approvals-query'
import { OAuthAppMemberGrantsData } from '@/data/oauth-apps/oauth-apps-member-grants-query'
import { API_URL } from '@/lib/constants'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody, mswServer } from '@/tests/lib/msw'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('common', async (importOriginal) => {
  const actual = (await importOriginal()) as typeof import('common')
  return { ...actual, useParams: () => ({ slug: 'northwind-traders' }) }
})

let canRevoke = true

mockIntersectionObserver()
mockAnimationsApi()

vi.mock('@/hooks/misc/useCheckPermissions', () => ({
  useAsyncCheckPermissions: (action: string) => ({
    can: action === 'write:Delete' ? canRevoke : true,
    isSuccess: true,
    isLoading: false,
  }),
}))

const rowFor = async (name: string) => {
  const cell = await screen.findByText(name)
  const row = cell.closest('tr')
  if (!row) throw new Error(`No row for ${name}`)
  return row
}

const openRowMenu = async (name: string) => {
  const row = await rowFor(name)
  await userEvent.click(within(row).getByRole('button', { name: 'Manage app' }))
}

beforeEach(() => {
  canRevoke = true
  vi.clearAllMocks()
})

const createMockApproval = (data: PartialDeep<OAuthApproval> = {}): OAuthApproval =>
  merge(
    {
      id: 'approval_id',
      type: 'oauth_app',
      attributes: {
        app: { name: 'Vercel', icon: null, created_by: null },
        last_approved_at: '',
        org_grant: {
          approved_at: '',
          approved_scopes: ['database:read', 'database:write', 'projects:read'],
          grant_id: 'grant_id',
        },
        target: 'members',
      },
    },
    data
  )

const createMockApprovals = (
  approvals: OAuthApproval[] = [createMockApproval()]
): OAuthApprovalsData => ({
  data: approvals,
  links: { next: null, prev: null },
})

type OAuthAppMemberGrant = OAuthAppMemberGrantsData['data'][number]

const createMockMemberGrant = (data: PartialDeep<OAuthAppMemberGrant> = {}): OAuthAppMemberGrant =>
  merge(
    {
      id: 'grant_id',
      type: 'oauth_grant',
      attributes: {
        approved_at: '',
        approved_scopes: ['database:read', 'database:write', 'projects:read'],
        kind: 'member_bound',
        projects: [
          { name: 'northwind-storefront', ref: 'northwindstorefront1' },
          { name: 'northwind-cms', ref: 'northwindcms1' },
        ],
        user: {
          username: 'admin-example',
          email: 'admin@example.com',
          gotrue_id: '',
        },
      },
    },
    data
  )

const createMockMemberGrants = (
  grants: OAuthAppMemberGrant[] = [createMockMemberGrant()]
): OAuthAppMemberGrantsData => ({
  data: grants,
  links: { next: null, prev: null },
})

describe('OAuthAppsAuthorizedList', () => {
  test.each([false, true])(
    'opens and closes a linked app from real approval pages (later page: %s)',
    async (laterPage) => {
      const onUrlUpdate = vi.fn()
      const linked = createMockApproval({
        id: 'linked-app',
        attributes: { app: { name: 'Linked Partner' } },
      })
      addAPIMock({
        method: 'get',
        path: '/platform/organizations/:slug/oauth/approvals',
        response: ({ request }) => {
          const isLaterPage = new URL(request.url).searchParams.has('page[after]')
          if (laterPage && !isLaterPage) {
            return HttpResponse.json<OAuthApprovalsData>({
              ...createMockApprovals(),
              links: {
                next: '/platform/organizations/northwind-traders/oauth/approvals?page[after]=next',
                prev: null,
              },
            })
          }
          return HttpResponse.json<OAuthApprovalsData>(createMockApprovals([linked]))
        },
      })
      addAPIMock({
        method: 'get',
        path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
        response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
      })
      customRender(<OAuthAppsAuthorizedList />, {
        nuqs: { searchParams: '?access_app=linked-app', onUrlUpdate },
      })
      const access = await screen.findByRole('dialog', { name: 'Access for Linked Partner' })
      expect(await within(access).findByText('admin@example.com')).toBeInTheDocument()
      await userEvent.click(within(access).getByRole('button', { name: 'Close' }))
      expect(onUrlUpdate).toHaveBeenCalledOnce()
      expect(onUrlUpdate.mock.calls[0][0].searchParams.has('access_app')).toBe(false)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    }
  )

  test.each([
    { access: 'read', label: 'Read only', projects: null },
    {
      access: 'write',
      label: 'Read and write',
      projects: [{ name: 'northwind-cms', ref: 'northwindcms1' }],
    },
  ])(
    'shows $label database token access for the approved projects',
    async ({ access, label, projects }) => {
      const approvedScopes = [`database_token_access:${access}`]
      const approval = createMockApproval({ attributes: { target: 'organization' } })
      const grant = createMockMemberGrant({
        attributes: { kind: 'organization_bound', user: null },
      })
      // The grant responses already carry the scope values before the API types are regenerated.
      mswServer.use(
        http.get(`${API_URL}/platform/organizations/:slug/oauth/approvals`, () =>
          HttpResponse.json({
            ...createMockApprovals(),
            data: [
              {
                ...approval,
                attributes: {
                  ...approval.attributes,
                  org_grant: {
                    approved_at: '',
                    approved_scopes: approvedScopes,
                    grant_id: grant.id,
                  },
                },
              },
            ],
          })
        ),
        http.get(`${API_URL}/platform/organizations/:slug/oauth/approvals/:app_id/grants`, () =>
          HttpResponse.json({
            ...createMockMemberGrants(),
            data: [
              {
                ...grant,
                attributes: { ...grant.attributes, approved_scopes: approvedScopes, projects },
              },
            ],
          })
        )
      )
      customRender(<OAuthAppsAuthorizedList />)

      expect(await rowFor('Vercel')).toHaveTextContent(`Database token access · ${label}`)
      await userEvent.click(screen.getByRole('button', { name: 'Vercel' }))
      const sheet = await screen.findByRole('dialog', { name: 'Access for Vercel' })
      expect(await within(sheet).findByRole('heading', { name: label })).toBeVisible()
      expect(within(sheet).getByRole('button', { name: 'Database token access' })).toBeVisible()
      expect(sheet).toHaveTextContent('Read rows that your access rules normally hide')
      expect(sheet).not.toHaveTextContent('Run SQL as postgres')
      if (projects) {
        expect(sheet).toHaveTextContent('northwind-cms')
        expect(sheet).toHaveTextContent('Change data and database structure')
      } else {
        expect(sheet).toHaveTextContent('All current and future projects.')
        expect(sheet).not.toHaveTextContent('Change data and database structure')
      }

      await userEvent.click(within(sheet).getByRole('button', { name: 'Revoke access' }))
      const dialog = await screen.findByRole('alertdialog', { name: 'Revoke access' })
      expect(dialog).toHaveTextContent(
        'will lose access for this organization and all its members on its next request.'
      )
      expect(dialog).toHaveTextContent(
        'Database access will be revoked. New connections are blocked immediately, and existing connections will close shortly. The app’s database role and any objects it created are not deleted.'
      )
      expect(dialog).not.toHaveTextContent('Existing connections are queued to close.')
      expect(dialog).not.toHaveTextContent('login disabled')
      expect(within(dialog).getByRole('button', { name: 'Revoke' })).toBeEnabled()
    }
  )

  test('copies the app ID from the sheet without closing the access details', async () => {
    const user = userEvent.setup()
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    customRender(<OAuthAppsAuthorizedList />)
    await user.click(await screen.findByRole('button', { name: 'Vercel' }))
    const sheet = await screen.findByRole('dialog', { name: 'Access for Vercel' })
    await user.click(within(sheet).getByRole('button', { name: 'approval_id' }))
    expect(await navigator.clipboard.readText()).toBe('approval_id')
    expect(sheet).toBeInTheDocument()
  })

  test('opens access from the app row without requiring the action menu', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    customRender(<OAuthAppsAuthorizedList />)
    await userEvent.click(await rowFor('Vercel'))
    expect(await screen.findByRole('dialog', { name: 'Access for Vercel' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Manage app' })).toHaveFocus()
    })
  })

  test.each(['{Enter}', ' '])(
    'opens access from the app name with %s and returns focus on close',
    async (key) => {
      addAPIMock({
        path: '/platform/organizations/:slug/oauth/approvals',
        method: 'get',
        response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
      })
      addAPIMock({
        path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
        method: 'get',
        response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
      })
      customRender(<OAuthAppsAuthorizedList />)
      const name = await screen.findByRole('button', { name: 'Vercel' })
      name.focus()
      await userEvent.keyboard(key)
      expect(await screen.findByRole('dialog', { name: 'Access for Vercel' })).toBeInTheDocument()
      await userEvent.keyboard('{Escape}')
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(name).toHaveFocus()
      })
    }
  )

  test('cancels revocation without opening the access sheet and returns focus to the menu', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    customRender(<OAuthAppsAuthorizedList />)
    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Revoke access' }))
    const confirmation = await screen.findByRole('alertdialog', { name: 'Revoke access' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await userEvent.click(within(confirmation).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Manage app' })).toHaveFocus()
    })
    expect(toast.success).not.toHaveBeenCalled()
  })

  test('expands a member to show their projects and permission groups', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    customRender(<OAuthAppsAuthorizedList />)

    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByText('View access'))

    const sheet = await screen.findByRole('dialog', { name: 'Access for Vercel' })
    expect(within(sheet).getByText('approval_id')).toBeInTheDocument()

    expect(await screen.findByText('northwind-storefront')).toBeInTheDocument()
    expect(screen.getByText('northwindstorefront1')).toBeInTheDocument()
    expect(screen.getByText('northwindcms1')).toBeInTheDocument()
    expect(await screen.findByText('Database management')).toBeInTheDocument()
  })

  test('labels an organization-bound grant and reports it as covering all projects', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthApprovalsData>(
          createMockApprovals([
            createMockApproval({
              attributes: {
                target: 'organization',
              },
            }),
          ])
        ),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppMemberGrantsData>(
          createMockMemberGrants([
            createMockMemberGrant({
              attributes: {
                kind: 'organization_bound',
                user: null,
                projects: null,
              },
            }),
          ])
        ),
    })
    customRender(<OAuthAppsAuthorizedList />)

    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByText('View access'))

    expect(await screen.findByText('Organization access')).toBeInTheDocument()
    expect(await screen.findByText('All current and future projects.')).toBeInTheDocument()
  })

  test('keeps mixed grants scoped to their own projects and permissions', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    const baseOrganizationGrant = createMockMemberGrant({
      id: 'organization-grant',
      attributes: { kind: 'organization_bound', user: null, projects: null },
    })
    const organizationGrant: OAuthAppMemberGrant = {
      ...baseOrganizationGrant,
      attributes: {
        ...baseOrganizationGrant.attributes,
        approved_scopes: ['database:read', 'database:write'],
      },
    }
    const baseMemberGrant = createMockMemberGrant({ id: 'member-grant' })
    const memberGrant: OAuthAppMemberGrant = {
      ...baseMemberGrant,
      attributes: { ...baseMemberGrant.attributes, approved_scopes: ['projects:read'] },
    }
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppMemberGrantsData>(
          createMockMemberGrants([organizationGrant, memberGrant])
        ),
    })
    customRender(<OAuthAppsAuthorizedList />)
    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByText('View access'))
    const sheet = await screen.findByRole('dialog', { name: 'Access for Vercel' })
    const memberItem = await within(sheet).findByRole('region', { name: /admin@example.com/ })
    expect(within(memberItem).getByText('northwindstorefront1')).toBeInTheDocument()
    expect(memberItem).toHaveTextContent('Read only')
    expect(memberItem).not.toHaveTextContent('Database management')
    expect(memberItem).not.toHaveTextContent('Run SQL as postgres')
    expect(sheet).toHaveTextContent('All current and future projects.')
    expect(sheet).toHaveTextContent('Run SQL as postgres and reset the database password')
    expect(sheet).toHaveTextContent('Read and write')
  })

  test('distinguishes no selected projects from access to all projects', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    const baseGrant = createMockMemberGrant()
    const grant: OAuthAppMemberGrant = {
      ...baseGrant,
      attributes: { ...baseGrant.attributes, projects: [], approved_scopes: [] },
    }
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants([grant])),
    })
    customRender(<OAuthAppsAuthorizedList />)
    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByText('View access'))
    expect(await screen.findByText('No projects included.')).toBeInTheDocument()
    expect(screen.getByText('No permissions granted.')).toBeInTheDocument()
    expect(screen.queryByText('All current and future projects.')).not.toBeInTheDocument()
  })

  test('opens the existing revoke confirmation from the access sheet for admins', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    customRender(<OAuthAppsAuthorizedList />)
    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByText('View access'))
    const sheet = await screen.findByRole('dialog', { name: 'Access for Vercel' })
    await userEvent.click(within(sheet).getByRole('button', { name: 'Revoke access' }))
    expect(await screen.findByRole('alertdialog', { name: 'Revoke access' })).toBeInTheDocument()
  })

  test('offers Revoke to admins on an active row', async () => {
    canRevoke = true
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    customRender(<OAuthAppsAuthorizedList />)

    await openRowMenu('Vercel')
    expect(await screen.findByText('View access')).toBeInTheDocument()
    expect(await screen.findByText('Revoke access')).toBeInTheDocument()
  })

  test('does not offer Revoke to non admins on an active row', async () => {
    canRevoke = false
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    customRender(<OAuthAppsAuthorizedList />)

    await openRowMenu('Vercel')
    expect(await screen.findByText('View access')).toBeInTheDocument()
    expect(screen.queryByText('Revoke access')).not.toBeInTheDocument()
    expect(screen.queryByRole('separator')).not.toBeInTheDocument()
    await userEvent.click(screen.getByText('View access'))
    const sheet = await screen.findByRole('dialog', { name: 'Access for Vercel' })
    expect(within(sheet).queryByRole('button', { name: 'Revoke access' })).not.toBeInTheDocument()
  })

  test('keeps pending revocation open on Escape so a failure stays visible', async () => {
    const request = Promise.withResolvers<void>()
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id',
      method: 'delete',
      response: async () => {
        await request.promise
        return HttpResponse.json<APIErrorBody>({ message: 'Revoke failed' }, { status: 500 })
      },
    })
    customRender(<OAuthAppsAuthorizedList />)
    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Revoke access' }))
    const confirmation = await screen.findByRole('alertdialog', { name: 'Revoke access' })
    try {
      await userEvent.click(within(confirmation).getByRole('button', { name: 'Revoke' }))
      await waitFor(() =>
        expect(within(confirmation).getByRole('button', { name: 'Cancel' })).toBeDisabled()
      )
      await userEvent.keyboard('{Escape}')
      expect(screen.getByRole('alertdialog', { name: 'Revoke access' })).toBeInTheDocument()
    } finally {
      request.resolve()
    }
    expect(await screen.findByText('Failed to revoke access')).toBeInTheDocument()
    expect(screen.getByRole('alertdialog', { name: 'Revoke access' })).toHaveTextContent(
      'Revoke failed'
    )
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(toast.success).not.toHaveBeenCalled()
  })

  test('focuses the authorized apps heading when revocation removes the initiating row', async () => {
    let hasRevoked = false
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthApprovalsData>(createMockApprovals(hasRevoked ? [] : undefined)),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id',
      method: 'delete',
      response: () => {
        hasRevoked = true
        return HttpResponse.json({})
      },
    })
    customRender(<OAuthAppsAuthorizedList />)
    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Revoke access' }))
    const confirmation = await screen.findByRole('alertdialog', { name: 'Revoke access' })
    await userEvent.click(within(confirmation).getByRole('button', { name: 'Revoke' }))
    expect(
      await screen.findByText('No apps have been authorized in this organization yet.')
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Authorized apps' })).toHaveFocus()
    )
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  test('renders the revoke caveats and revokes on confirm', async () => {
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals',
      method: 'get',
      response: () => HttpResponse.json<OAuthApprovalsData>(createMockApprovals()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id/grants',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppMemberGrantsData>(createMockMemberGrants()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/approvals/:app_id',
      method: 'delete',
      response: () => HttpResponse.json({}),
    })
    customRender(<OAuthAppsAuthorizedList />)

    await openRowMenu('Vercel')
    await userEvent.click(await screen.findByText('Revoke access'))

    expect(await screen.findByRole('alertdialog', { name: 'Revoke access' })).toHaveTextContent(
      'Vercel'
    )
    expect(screen.queryByText(/organization-wide grant will be revoked/)).not.toBeInTheDocument()
    expect(screen.queryByText(/blocks new database connections/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Database access will be revoked/)).not.toBeInTheDocument()
    expect(await screen.findByText(/members on its next request/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Revoke' }))

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Revoked access for Vercel')
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
  })
})
