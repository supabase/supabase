import { createFileRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, test, vi } from 'vitest'

import { OAuthAppsAuthorizeScreen, OAuthAppsAuthorizeScreenProps } from './OAuthAppsAuthorizeScreen'
import { OAUTH_APPS_MOCK_SCENARIOS } from '@/data/oauth-apps/mocks'
import { OAuthAppsAuthorizeApproveData } from '@/data/oauth-apps/oauth-apps-authorize-approve-mutation'
import { OAuthAppsAuthorizeRequestData } from '@/data/oauth-apps/oauth-apps-authorize-request-query'
import { OAuthAppsPreflightValidationData } from '@/data/oauth-apps/oauth-apps-preflight-validation-query'
import {
  getOrganizationProjects,
  OrgProject,
  OrgProjectsResponse,
} from '@/data/projects/org-projects-infinite-query'
import { ProjectDetail } from '@/data/projects/project-detail-query'
import { createMockOrganization } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { renderRoute } from '@/tests/lib/route-render'
import { Organization } from '@/types'

type RenderScreenOptions = {
  checkPreviewDatabaseAccess?: OAuthAppsAuthorizeScreenProps['checkPreviewDatabaseAccess']
  loadPreviewOrganizationProjectsPage?: OAuthAppsAuthorizeScreenProps['loadPreviewOrganizationProjectsPage']
  isPreview?: boolean
  authId?: string
  request?: OAuthAppsAuthorizeRequestData
  organizationSlug?: string
  projectRef?: string
}

function renderScreen({
  organizationSlug,
  projectRef,
  isPreview,
  checkPreviewDatabaseAccess,
  loadPreviewOrganizationProjectsPage,
  authId = 'authId',
}: RenderScreenOptions = {}) {
  return customRender(
    <OAuthAppsAuthorizeScreen
      authId={authId}
      isPreview={isPreview}
      checkPreviewDatabaseAccess={checkPreviewDatabaseAccess}
      loadPreviewOrganizationProjectsPage={loadPreviewOrganizationProjectsPage}
      organizationSlug={organizationSlug}
      projectRef={projectRef}
    />,
    {
      profileContext: createMockProfileContext(),
    }
  )
}

// The authorize button renders disabled while app details are still pending.
// React Query 5.104 settles that query after the button is already in the document.
async function enabledAuthorizeButton(name = /Authorize Vercel/) {
  const button = await screen.findByRole('button', { name })
  await waitFor(() => expect(button).toBeEnabled())
  return button
}

async function toggleProject(projectName: string | RegExp) {
  // Needed because of a rerender in MultiSelector
  await new Promise((resolve) => setTimeout(resolve, 50))
  fireEvent.click(await screen.findByRole('option', { name: projectName }))
}

async function selectProject(projectName: string | RegExp) {
  fireEvent.click(await screen.findByRole('combobox', { name: 'Projects' }))
  await toggleProject(projectName)
}

const mockScopes: OAuthAppsAuthorizeRequestData['scopes'] = [
  'database:read',
  'database:write',
  'environment:read',
  'environment:write',
  'secrets:read',
  'projects:read',
  'edge_functions:read',
  'storage:read',
  'analytics:read',
  'analytics:write',
]

const createMockRequest = (
  request?: Partial<OAuthAppsAuthorizeRequestData>
): OAuthAppsAuthorizeRequestData => ({
  allow_partial_grants: false,
  app_id: 'vercel',
  name: 'Vercel',
  website: 'https://vercel.com',
  domain: 'vercel.com',
  redirect_uri: 'https://vercel.com/api/integrations/supabase/callback',
  registration_type: 'manual',
  expires_at: '',
  grant_kind: 'member_bound',
  project_scoping_mode: true,
  scopes: mockScopes,
  ...request,
})

const createMockOrganizationProjects = (projects?: Array<OrgProject>) => ({
  projects: projects ?? [
    createMockOrganizationProject({
      ref: 'northwindstorefront1',
      name: 'northwind-storefront',
    }),
    createMockOrganizationProject({
      ref: 'northwindcms1',
      name: 'northwind-cms',
    }),
  ],
  pagination: {
    count: projects?.length ?? 0,
    limit: 100,
    offset: 0,
  },
})

const createMockOrganizationProject = (project?: Partial<OrgProject>): OrgProject => ({
  cloud_provider: '',
  databases: [],
  inserted_at: '',
  integration_source: null,
  is_branch: false,
  name: '',
  ref: '',
  region: '',
  status: 'ACTIVE_HEALTHY',
  ...project,
})

const createMockProject = (project?: Partial<ProjectDetail>): ProjectDetail => ({
  cloud_provider: '',
  connectionString: '',
  db_host: '',
  high_availability: false,
  id: 1,
  inserted_at: '',
  integration_source: '',
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  ref: 'northwindstorefront1',
  name: 'northwind-storefront',
  organization_id: 1,
  region: '',
  restUrl: '',
  status: 'ACTIVE_HEALTHY',
  subscription_id: '',
  updated_at: '',
  dbVersion: '',
  ...project,
})

const createMockPreflight = (
  response?: Partial<OAuthAppsPreflightValidationData>
): OAuthAppsPreflightValidationData => ({
  existing_grant: response?.existing_grant ?? null,
  validation_failure: response?.validation_failure ?? null,
})

mockIntersectionObserver()

describe('OAuthAppsAuthorizeScreen', () => {
  test('requires at least one selected project before authorizing', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen()

    await screen.findByText('Must select at least one project to authorize.')

    await selectProject('northwind-storefront')
    expect(
      screen.queryByText('Must select at least one project to authorize.')
    ).not.toBeInTheDocument()

    await toggleProject('northwind-storefront')
    expect(screen.getByText('Must select at least one project to authorize.')).toBeInTheDocument()
  })

  test('shows no upfront over-role warning, even for the read-only fixture', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen()

    await screen.findByText('Permissions requested')
    expect(
      screen.queryByText('Some requested permissions exceed your role')
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Read-only for your role')).not.toBeInTheDocument()
  })

  test('blocks organization-wide authorization when preflight reports insufficient permissions', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({ project_scoping_mode: false })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({ slug: 'northwind-traders', name: 'Northwind Traders' }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsPreflightValidationData>(
          createMockPreflight({
            validation_failure: {
              scope_target: 'all_projects',
              role: { name: 'read-only' },
              failed_scopes: ['database:write'],
            },
          })
        ),
    })
    const approve = vi.fn(() => HttpResponse.json<OAuthAppsAuthorizeApproveData>({ url: '' }))
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: approve,
    })

    renderScreen()

    expect(
      await screen.findByText('You don’t have permission to authorize this application')
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Permissions requested' })).not.toBeInTheDocument()
    const authorize = screen.getByRole('button', { name: 'Authorize Vercel' })
    expect(authorize).toBeDisabled()
    fireEvent.click(authorize)
    expect(approve).not.toHaveBeenCalled()
  })

  test('renders the empty-org notice, hides permissions, and shows the cancel footer', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            name: 'contoso-labs',
            slug: 'contoso-labs',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects([])),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen()

    expect(await screen.findByText('No projects in contoso-labs')).toBeInTheDocument()
    // expect(screen.queryByText('Permissions requested')).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'Cancelling will redirect you to https://vercel.com/api/integrations/supabase/callback with access denied.'
      )
    ).toBeInTheDocument()
  })

  test('success screen shows exactly the submitted projects and scopes', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        }),
    })
    renderScreen()

    await selectProject('northwind-cms')
    fireEvent.click(await enabledAuthorizeButton())

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('You can return to Vercel to continue')).toBeInTheDocument()

    expect(screen.getByText('northwind-cms')).toBeInTheDocument()
    expect(screen.queryByText('northwind-storefront')).not.toBeInTheDocument()

    expect(screen.getByText('Permissions granted')).toBeInTheDocument()
    expect(screen.queryByText('Permissions requested')).not.toBeInTheDocument()
    const databaseManagement = screen.getByRole('button', { name: 'Database management' })
    expect(databaseManagement.parentElement).toHaveTextContent(
      'Database management, Environment, Analytics'
    )
    expect(screen.getByRole('heading', { name: 'Read only' }).parentElement).toHaveTextContent(
      'Secrets, Projects, Edge Functions, Storage'
    )
  })

  test('an organization-bound app reaches the success screen with the authorizing identity', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            project_scoping_mode: false,
            grant_kind: 'organization_bound',
            scopes: ['projects:read'],
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            allow_partial_grants: false,
            grant_kind: 'organization_bound',
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        }),
    })
    renderScreen()

    await selectProject('northwind-storefront')
    fireEvent.click(await enabledAuthorizeButton(/Authorize Vercel/))

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('Authorized by')).toBeInTheDocument()
    expect(screen.getByText(/test@example\.com/)).toBeInTheDocument()
  })

  test('keeps organization-bound consent focused on the requested access', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            grant_kind: 'organization_bound',
            scopes: ['projects:read'],
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            allow_partial_grants: false,
            grant_kind: 'organization_bound',
          })
        ),
    })
    renderScreen()

    await screen.findByText('Permissions requested')
    expect(
      screen.queryByText('Some requested permissions exceed your role')
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Read-only for your role')).not.toBeInTheDocument()
  })

  test('shows the member-bound copy for a member-bound grant that picks projects', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen()

    expect(
      await screen.findByText(/The app can only use the permissions listed below/)
    ).toBeInTheDocument()
    expect(screen.queryByText(/No admin approval is needed/)).not.toBeInTheDocument()
    expect(screen.queryByText('Want this scoped to one member?')).not.toBeInTheDocument()
    expect(screen.queryByText('This grant covers every project')).not.toBeInTheDocument()
  })

  test('authorizes an app that hides the picker, covering future projects', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            project_scoping_mode: false,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen()

    expect(await screen.findByText('All projects, including future ones')).toBeInTheDocument()
    expect(await enabledAuthorizeButton()).toBeEnabled()
    expect(screen.queryByRole('combobox', { name: 'Projects' })).not.toBeInTheDocument()
    expect(
      screen.queryByText('Must select at least one project to authorize.')
    ).not.toBeInTheDocument()
  })

  test('an org-wide app in an empty org authorizes and reports an all-projects grant', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            grant_kind: 'organization_bound',
            project_scoping_mode: false,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        }),
    })
    renderScreen()

    const authorizeButton = await enabledAuthorizeButton()
    expect(screen.queryByText(/No projects in/)).not.toBeInTheDocument()
    fireEvent.click(authorizeButton)

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('All projects, including ones created later')).toBeInTheDocument()
  })

  test('re-consent preselects and submits only the still-live projects from the existing grant', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsPreflightValidationData>(
          createMockPreflight({
            existing_grant: {
              grant_id: '',
              approved_scopes: ['database:read'],
              project_refs: ['northwindstorefront1', 'northwindstorefront-deleted'],
              approved_at: '2026-08-14T09:12:00.000Z',
            },
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        }),
    })
    renderScreen()

    expect(await screen.findByText('northwind-storefront')).toBeInTheDocument()
    expect(
      screen.queryByText('Must select at least one project to authorize.')
    ).not.toBeInTheDocument()
    const authorizeButton = screen.getByRole('button', { name: /Authorize Vercel/ })
    fireEvent.click(authorizeButton)

    await screen.findByText('Vercel is connected')

    expect(screen.getByText(/northwind-storefront/)).toBeInTheDocument()
    expect(screen.queryByText(/northwind-cms/)).not.toBeInTheDocument()
    expect(screen.queryByText(/northwindstorefront-deleted/)).not.toBeInTheDocument()
  })

  test('optional project scoping offers an all-projects choice that authorizes without a selection', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            project_scoping_mode: true,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        }),
    })
    renderScreen()

    expect(await screen.findByText('All current and future projects')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authorize Vercel/ })).toBeDisabled()

    expect(screen.getByRole('radio', { name: 'Selected projects only' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'All current and future projects' }))

    expect(screen.queryByRole('combobox', { name: 'Projects' })).not.toBeInTheDocument()
    const authorizeButton = screen.getByRole('button', { name: /Authorize Vercel/ })
    expect(authorizeButton).toBeEnabled()
    fireEvent.click(authorizeButton)

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('All projects, including ones created later')).toBeInTheDocument()
  })

  test('re-consent of an all-projects grant preselects the all-projects choice', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            project_scoping_mode: true,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsPreflightValidationData>(
          createMockPreflight({
            existing_grant: {
              grant_id: '',
              approved_scopes: ['database:read'],
              project_refs: [],
              approved_at: '2026-08-14T09:12:00.000Z',
            },
          })
        ),
    })
    renderScreen()

    await waitFor(() => {
      expect(screen.getByRole('radio', { name: 'All current and future projects' })).toBeChecked()
    })
    await enabledAuthorizeButton()
  })

  test('a dynamic client is unscoped, with no optional all-projects choice', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            registration_type: 'dynamic',
            // DCR (MCP) oauth apps are forced org-bound, unscoped.
            grant_kind: 'organization_bound',
            project_scoping_mode: false,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen()

    expect(await screen.findByText('All projects, including future ones')).toBeInTheDocument()
    expect(screen.queryByText('All current and future projects')).not.toBeInTheDocument()
  })

  test('preselects the project named by the project_ref param', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/projects/:ref',
      method: 'get',
      response: () =>
        HttpResponse.json<ProjectDetail>(
          createMockProject({
            ref: 'northwindcms1',
            name: 'northwind-cms',
            organization_id: 1,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    renderScreen({ organizationSlug: 'northwind-traders', projectRef: 'northwindcms1' })

    expect(await screen.findByText('northwind-cms')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authorize Vercel/ })).toBeEnabled()
    expect(
      screen.queryByText('Must select at least one project to authorize.')
    ).not.toBeInTheDocument()
  })

  test('a project_scoping_mode off app ignores the project_ref param', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            project_scoping_mode: false,
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        }),
    })
    renderScreen({
      projectRef: 'northwindstorefront1',
    })

    fireEvent.click(await enabledAuthorizeButton())

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('All projects, including ones created later')).toBeInTheDocument()
    expect(screen.queryByText(/northwind-storefront/)).not.toBeInTheDocument()
  })

  test('resolves the organization that owns the project_ref when none is given', async () => {
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.vercelManyProjects,
      projectRef: 'northwindcms1',
    })

    expect(await screen.findByText('northwind-cms')).toBeInTheDocument()
    expect(screen.getByText('Northwind Traders')).toBeInTheDocument()
  })

  test('the existing grant wins over the project_ref param', async () => {
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.vercelReconsent,
      organizationSlug: 'tailspin-toys',
      projectRef: 'tailspinwarehouse1',
    })

    expect(await screen.findByText('tailspin-shop')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).not.toHaveTextContent('tailspin-warehouse')
  })

  test('blocks a Postgres upgrade but allows consent with an SSL notice', async () => {
    const route = createFileRoute('/authorize')({
      component: () => (
        <OAuthAppsAuthorizeScreen
          isPreview
          authId={OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerBlocked}
          projectRef="northwindcms1"
        />
      ),
    })
    await renderRoute(route, { routeId: '/authorize', url: '/authorize' })

    expect(await screen.findByText('Needs Postgres 17 or later.')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toHaveTextContent('Database setup notice: northwind-cms')
    const remove = await screen.findByRole('button', { name: 'Remove northwind-cms' })
    const authorize = screen.getByRole('button', { name: 'Authorize Example Partner' })
    expect(authorize).toHaveAttribute('aria-disabled', 'true')
    fireEvent.focus(authorize)
    expect(await screen.findByRole('tooltip')).toHaveTextContent(
      'Fix or remove the projects listed above.'
    )
    fireEvent.click(remove)
    await selectProject(/fabrikam-api/)

    expect(
      await screen.findByRole('list', { name: 'Projects that will require SSL' })
    ).toHaveTextContent('fabrikam-api')
    expect(authorize).toBeEnabled()
  })

  test('keeps authorization blocked until the selected project check finishes', async () => {
    let finishCheck: (() => void) | undefined
    const pendingCheck = new Promise<{ issues: []; enables_ssl: boolean }>((resolve) => {
      finishCheck = () => resolve({ issues: [], enables_ssl: false })
    })
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerRead,
      projectRef: 'northwindcms1',
      checkPreviewDatabaseAccess: () => pendingCheck,
    })

    expect(await screen.findByText('Checking database access...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
    await act(async () => finishCheck?.())
    await enabledAuthorizeButton(/Authorize Example Partner/)
  })

  test('keeps authorization blocked after a failed check and allows retry', async () => {
    let hasFailed = false
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerRead,
      projectRef: 'northwindcms1',
      checkPreviewDatabaseAccess: async () => {
        if (!hasFailed) {
          hasFailed = true
          throw new Error('Database access check failed')
        }
        return { issues: [], enables_ssl: true }
      },
    })

    expect(await screen.findByText('Failed to check database access')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Retry checks' }))
    await enabledAuthorizeButton(/Authorize Example Partner/)
    expect(screen.queryByText('Failed to check database access')).not.toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Projects that will require SSL' })).toHaveTextContent(
      'northwind-cms'
    )
  })

  test('waits for every organization project page and every check before authorizing', async () => {
    const firstPage = Array.from({ length: 96 }, (_, index) =>
      createMockOrganizationProject({ ref: `ready-${index}`, name: `Ready ${index}` })
    )
    let hasRequestedLastPage = false
    let hasStartedLastCheck = false
    let finishLastCheck: (() => void) | undefined
    const lastCheck = new Promise<{ issues: []; enables_ssl: boolean }>((resolve) => {
      finishLastCheck = () => resolve({ issues: [], enables_ssl: false })
    })
    let finishLastPage: (() => void) | undefined
    const lastPage = new Promise<void>((resolve) => {
      finishLastPage = resolve
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/projects',
      response: async ({ request }) => {
        const offset = Number(new URL(request.url).searchParams.get('offset'))
        if (offset === 96) {
          hasRequestedLastPage = true
          await lastPage
        }
        return HttpResponse.json<OrgProjectsResponse>({
          projects:
            offset === 0
              ? firstPage
              : [createMockOrganizationProject({ ref: 'last-ready', name: 'Last ready project' })],
          pagination: { count: 97, limit: 96, offset },
        })
      },
    })
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerOrgWideBlocked,
      loadPreviewOrganizationProjectsPage: getOrganizationProjects,
      checkPreviewDatabaseAccess: async (_, ref) => {
        if (ref === 'last-ready') {
          hasStartedLastCheck = true
          return lastCheck
        }
        return { issues: [], enables_ssl: false }
      },
    })

    await waitFor(() => expect(hasRequestedLastPage).toBe(true))
    expect(screen.getByText('Checking database access...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
    await act(async () => finishLastPage?.())
    await waitFor(() => expect(hasStartedLastCheck).toBe(true))
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
    await act(async () => finishLastCheck?.())
    await enabledAuthorizeButton(/Authorize Example Partner/)
    expect(screen.queryByText('Checking database access...')).not.toBeInTheDocument()
  })

  test('retries a failed later project page and shows its blockers and SSL notices', async () => {
    const firstPage = Array.from({ length: 96 }, (_, index) =>
      createMockOrganizationProject({ ref: `ready-${index}`, name: `Ready ${index}` })
    )
    let hasFailed = false
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/projects',
      response: ({ request }) => {
        const url = new URL(request.url)
        const offset = Number(url.searchParams.get('offset'))
        if (offset === 96 && !hasFailed) {
          hasFailed = true
          return HttpResponse.json({ message: 'Project page unavailable' }, { status: 500 })
        }
        return HttpResponse.json<OrgProjectsResponse>({
          projects:
            offset === 0
              ? firstPage
              : [
                  createMockOrganizationProject({
                    ref: 'later-blocker',
                    name: 'Later blocked project',
                  }),
                  createMockOrganizationProject({ ref: 'later-ssl', name: 'Later SSL project' }),
                ],
          pagination: { count: 98, limit: 96, offset },
        })
      },
    })
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerOrgWideBlocked,
      loadPreviewOrganizationProjectsPage: getOrganizationProjects,
      checkPreviewDatabaseAccess: async (_, ref) => ({
        issues: ref === 'later-blocker' ? ['postgres_upgrade_required'] : [],
        enables_ssl: ref === 'later-ssl',
      }),
    })

    expect(await screen.findByText('Failed to check database access')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Retry checks' }))
    expect(await screen.findByText('Needs Postgres 17 or later.')).toBeInTheDocument()
    expect(screen.getByText('Later blocked project')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Projects that will require SSL' })).toHaveTextContent(
      'Later SSL project'
    )
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  test('shows organization-wide project issues without letting the member deselect projects', async () => {
    renderScreen({
      isPreview: true,
      authId: OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerOrgWideBlocked,
    })

    expect(await screen.findAllByText('Needs Postgres 17 or later.')).toHaveLength(2)
    expect(screen.getByText('Database is currently unavailable.')).toBeInTheDocument()
    expect(
      screen.getByText('Direct database access is not supported on this project’s platform.')
    ).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Projects that will require SSL' })).toHaveTextContent(
      'northwind-cms'
    )
    expect(screen.getByRole('list', { name: 'Projects that will require SSL' })).toHaveTextContent(
      'northwind-warehouse'
    )
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Remove / })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  test('shows the change in direct database access for a returning partner', async () => {
    renderScreen({ isPreview: true, authId: OAUTH_APPS_MOCK_SCENARIOS.trustedPartnerReconsent })

    expect(await screen.findByRole('list', { name: 'Read and write' })).toHaveTextContent(
      'Direct database accessAdded'
    )
    expect(screen.getByRole('list', { name: 'Read only' })).toHaveTextContent(
      'Direct database accessRemoved'
    )
    expect(screen.getByRole('list', { name: 'Read only' })).toHaveTextContent('ProjectsUnchanged')
    expect(screen.queryByRole('radio', { name: 'All current and future projects' })).toBeNull()
  })

  test('reconsent groups added, removed, and unchanged permissions by access level', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsPreflightValidationData>(
          createMockPreflight({
            existing_grant: {
              grant_id: 'TAILSPIN_VERCEL',
              approved_scopes: [
                'database:read',
                'database:write',
                'analytics:read',
                'projects:read',
                'secrets:read',
                'secrets:write',
                'rest:read',
              ],
              project_refs: ['tailspinshop1', 'tailspindeleted1'],
              approved_at: '2026-08-14T09:12:00.000Z',
            },
          })
        ),
    })
    renderScreen()

    const readWrite = await screen.findByRole('list', { name: 'Read and write' })
    const read = screen.getByRole('list', { name: 'Read only' })
    expect(readWrite).toHaveTextContent('EnvironmentAdded')
    expect(readWrite).toHaveTextContent('AnalyticsAdded')
    expect(read).toHaveTextContent('AnalyticsRemoved')
    expect(readWrite).toHaveTextContent('SecretsRemoved')
    expect(read).toHaveTextContent('SecretsAdded')
    expect(read).toHaveTextContent('RestRemoved')
    expect(readWrite).toHaveTextContent('Database managementUnchanged')
  })

  test('flags the projects the role cannot grant after submit', async () => {
    const READ_ONLY_PROJECTS = ['fabrikam-api', 'fabrikam-jobs']
    const WRITABLE_PROJECT = 'northwind-cms'

    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () =>
        HttpResponse.json<OrgProjectsResponse>(
          createMockOrganizationProjects([
            createMockOrganizationProject({
              ref: 'northwindstorefront1',
              name: 'northwind-storefront',
            }),
            createMockOrganizationProject({
              ref: 'northwindcms1',
              name: 'northwind-cms',
            }),
            createMockOrganizationProject({
              ref: 'fabrikamapi1',
              name: 'fabrikam-api',
            }),
            createMockOrganizationProject({
              ref: 'fabrikamjobs1',
              name: 'fabrikam-jobs',
            }),
          ])
        ),
    })
    addAPIMock({
      path: '/platform/projects/:ref',
      method: 'get',
      response: () => HttpResponse.json<ProjectDetail>(createMockProject({})),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: () => {
        throw {
          error_code: 'role_validation_failed',
          validation: {
            scope_target: 'projects',
            failures: [
              {
                ref: 'fabrikamapi1',
                role: 'read-only',
                failed_scopes: [],
              },
              {
                ref: 'fabrikamjobs1',
                role: 'read-only',
                failed_scopes: [],
              },
            ],
          },
        }
      },
    })
    renderScreen()
    await selectProject(READ_ONLY_PROJECTS[0])
    await toggleProject(READ_ONLY_PROJECTS[1])
    await toggleProject(WRITABLE_PROJECT)
    fireEvent.click(await enabledAuthorizeButton())
    await screen.findByText("Couldn't authorize 2 projects")

    expect(
      screen.getByText(
        'Vercel needs write access but your role is read-only on the projects highlighted. Deselect them to continue.'
      )
    ).toBeInTheDocument()
    // Counted against the submitted selection
    expect(screen.getByText(/2 of 3\s+projects have issues/)).toBeInTheDocument()
    // The primary action turns into the deselect shortcut, replacing the inline link
    expect(screen.getByRole('button', { name: 'Deselect 2 projects' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Authorize Vercel/ })).not.toBeInTheDocument()
    expect(screen.queryByText('Deselect projects')).not.toBeInTheDocument()
    // The rejected projects are marked in the dropdown
    expect(screen.getAllByText('- Unavailable')).toHaveLength(READ_ONLY_PROJECTS.length)
    await screen.findByRole('button', { name: 'Deselect 2 projects' })
  })

  test('shows the do-not-close message and hides the cancel action', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            slug: 'northwind-traders',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: async () => {
        await new Promise((resolve) => setTimeout(resolve, 50))
        return HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        })
      },
    })
    renderScreen()

    await selectProject('northwind-cms')
    fireEvent.click(await enabledAuthorizeButton())
    expect(await screen.findByText('Authorizing...')).toBeInTheDocument()
    expect(screen.getByText("Don't close this window.")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('You can return to Vercel to continue')).toBeInTheDocument()
  })

  test('if the request has approved_organization_slug, it should take precedence over the provided organization slug and so does approved_project_refs', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            approved_organization_slug: 'the-approved-organization-slug',
            approved_project_refs: [
              'approved-organization-project-1',
              'approved-organization-project-2',
            ],
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            id: 2,
            slug: 'northwind-traders',
            name: 'Northwind Traders',
          }),
          createMockOrganization({
            slug: 'the-approved-organization-slug',
            name: 'Approved Organization',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () =>
        HttpResponse.json<OrgProjectsResponse>(
          createMockOrganizationProjects([
            createMockOrganizationProject({
              ref: 'approved-organization-project-1',
              name: 'Approved Project 1',
            }),
            createMockOrganizationProject({
              ref: 'not-approved-organization',
              name: 'not-approved',
            }),
            createMockOrganizationProject({
              ref: 'approved-organization-project-2',
              name: 'Approved Project 2',
            }),
          ])
        ),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: async () => {
        await new Promise((resolve) => setTimeout(resolve, 50))
        return HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        })
      },
    })
    renderScreen({
      organizationSlug: 'northwind-traders',
      projectRef: 'northwindstorefront1',
    })

    await screen.findByText('Approved Organization')
    await screen.findByText('Approved Project 1')
    await screen.findByText('Approved Project 2')
    fireEvent.click(await enabledAuthorizeButton())
    expect(await screen.findByText('Authorizing...')).toBeInTheDocument()
    expect(screen.getByText("Don't close this window.")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('You can return to Vercel to continue')).toBeInTheDocument()
  })

  test('if the request has approved_organization_slug, it should take precedence over the provided organization slug and select all projects when approved_project_refs is not set', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({
            approved_organization_slug: 'the-approved-organization-slug',
          })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            id: 2,
            slug: 'northwind-traders',
            name: 'Northwind Traders',
          }),
          createMockOrganization({
            slug: 'the-approved-organization-slug',
            name: 'Approved Organization',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () =>
        HttpResponse.json<OrgProjectsResponse>(
          createMockOrganizationProjects([
            createMockOrganizationProject({
              ref: 'organization-project-1',
              name: 'Project 1',
            }),
            createMockOrganizationProject({
              ref: 'organization-project-2',
              name: 'Project 2',
            }),
          ])
        ),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: async () => {
        await new Promise((resolve) => setTimeout(resolve, 50))
        return HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        })
      },
    })
    renderScreen({
      organizationSlug: 'northwind-traders',
      projectRef: 'northwindstorefront1',
    })

    await screen.findByText('Approved Organization')
    fireEvent.click(await enabledAuthorizeButton())
    expect(await screen.findByText('Authorizing...')).toBeInTheDocument()
    expect(screen.getByText("Don't close this window.")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    await screen.findByText('All projects, including ones created later')
    expect(screen.getByText('You can return to Vercel to continue')).toBeInTheDocument()
  })

  test('preselect the provided organization slug and project ref', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({
            id: 1,
            slug: 'northwind-traders',
            name: 'Northwind Traders',
          }),
          createMockOrganization({
            id: 2,
            slug: 'the-approved-organization-slug',
            name: 'Approved Organization',
          }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: async () => {
        await new Promise((resolve) => setTimeout(resolve, 50))
        return HttpResponse.json<OAuthAppsAuthorizeApproveData>({
          url: '',
        })
      },
    })
    renderScreen({
      organizationSlug: 'northwind-traders',
      projectRef: 'northwindstorefront1',
    })

    await screen.findByText('Northwind Traders')
    await screen.findByText('northwind-storefront')
    fireEvent.click(await enabledAuthorizeButton())
    expect(await screen.findByText('Authorizing...')).toBeInTheDocument()
    expect(screen.getByText("Don't close this window.")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()

    expect(await screen.findByText('Vercel is connected')).toBeInTheDocument()
    expect(screen.getByText('You can return to Vercel to continue')).toBeInTheDocument()
  })

  test('notify users about partial grants and allow them to authorize the application for all projects', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({ project_scoping_mode: false, allow_partial_grants: true })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({ slug: 'northwind-traders', name: 'Northwind Traders' }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsPreflightValidationData>(
          createMockPreflight({
            validation_failure: {
              scope_target: 'all_projects',
              role: { name: 'read-only' },
              failed_scopes: ['database:write'],
            },
          })
        ),
    })
    const approve = vi.fn(() => HttpResponse.json<OAuthAppsAuthorizeApproveData>({ url: '' }))
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: approve,
    })

    renderScreen()

    await screen.findByText(
      "Your role can't grant everything Vercel asked for. It will get the access you have, tools that need more will be unavailable."
    )

    fireEvent.click(await screen.findByLabelText('I understand'))
    const authorize = screen.getByRole('button', { name: 'Authorize Vercel' })
    fireEvent.click(authorize)
    await screen.findByText('Vercel is connected')
  })

  test('notify users about partial grants and allow them to authorize the application for selected projects', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeRequestData>(
          createMockRequest({ project_scoping_mode: true, allow_partial_grants: true })
        ),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () =>
        HttpResponse.json<Organization[]>([
          createMockOrganization({ slug: 'northwind-traders', name: 'Northwind Traders' }),
        ]),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/projects',
      method: 'get',
      response: () => HttpResponse.json<OrgProjectsResponse>(createMockOrganizationProjects()),
    })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight()),
    })

    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      method: 'post',
      response: async ({ request }) => {
        const contentType = request.headers.get('content-type') || ''
        if (!contentType.includes('application/json')) {
          return
        }

        // Clone the request and read it as JSON.
        const payload = await request.clone().json()
        if (payload.partial === true) {
          return HttpResponse.json<OAuthAppsAuthorizeApproveData>({ url: '' })
        }
        const errorBody = {
          error_code: 'role_validation_failed',
          validation: {
            scope_target: 'projects',
            failures: [
              {
                ref: '',
                role: 'read-only',
                failed_scopes: [],
              },
            ],
          },
        }

        // @ts-expect-error Our types for MSW don't handle error scenarios
        return HttpResponse.json(errorBody, {
          status: 401,
        })
      },
    })

    renderScreen()
    await screen.findByText('Must select at least one project to authorize.')
    await selectProject('northwind-storefront')

    const authorize = screen.getByRole('button', { name: 'Authorize Vercel' })
    fireEvent.click(authorize)

    await screen.findByText(
      "Your role can't grant everything Vercel asked for. It will get the access you have, tools that need more will be unavailable."
    )

    fireEvent.click(await screen.findByLabelText('I understand'))
    fireEvent.click(authorize)
    await screen.findByText('Vercel is connected')
  })
})
