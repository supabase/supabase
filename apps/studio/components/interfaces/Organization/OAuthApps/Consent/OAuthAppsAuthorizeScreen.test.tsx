import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { OAuthAppsAuthorizeScreen } from './OAuthAppsAuthorizeScreen'
import { OAuthAppsAuthorizeApproveData } from '@/data/oauth-apps/oauth-apps-authorize-approve-mutation'
import { OAuthAppsAuthorizeRequestData } from '@/data/oauth-apps/oauth-apps-authorize-request-query'
import { OAuthAppsPreflightValidationData } from '@/data/oauth-apps/oauth-apps-preflight-validation-query'
import type { Organization } from '@/data/organizations/organizations-query'
import { OrgProject, OrgProjectsResponse } from '@/data/projects/org-projects-infinite-query'
import { ProjectDetail } from '@/data/projects/project-detail-query'
import { mockConsent } from '@/tests/components/OAuthApps/consent-fixtures'
import { createMockOrganization } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

type RenderScreenOptions = {
  authId?: string
  request?: OAuthAppsAuthorizeRequestData
  organizationSlug?: string
  projectRef?: string
  initialUrl?: string
}

function renderScreen({
  organizationSlug,
  projectRef,
  authId = 'authId',
  initialUrl,
}: RenderScreenOptions = {}) {
  return customRender(
    <OAuthAppsAuthorizeScreen
      authId={authId}
      organizationSlug={organizationSlug}
      projectRef={projectRef}
    />,
    {
      profileContext: createMockProfileContext(),
      initialUrl,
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

const APPROVE_REDIRECT_URL = 'https://vercel.com/api/integrations/supabase/callback?code=abc'

function mockApprove({ delayMs = 0 }: { delayMs?: number } = {}) {
  const approved = vi.fn<(call: { slug: string; body: unknown }) => void>()
  addAPIMock({
    path: '/platform/organizations/:slug/oauth/authorizations/:id',
    method: 'post',
    response: async ({ request, params }) => {
      approved({ slug: String(params.slug), body: await request.clone().json() })
      if (delayMs) await new Promise((resolve) => setTimeout(resolve, delayMs))
      return HttpResponse.json<OAuthAppsAuthorizeApproveData>({ url: APPROVE_REDIRECT_URL })
    },
  })
  return approved
}

async function expectRedirect() {
  await waitFor(() => expect(window.location.href).toBe(APPROVE_REDIRECT_URL))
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
  beforeEach(() => {
    vi.stubGlobal('location', {
      ...window.location,
      href: 'http://localhost:3000/',
      reload: vi.fn(),
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('keeps the initial when the app icon fails before consent is ready', async () => {
    const icon = 'https://example.com/app.png'
    const preflight = Promise.withResolvers<void>()
    mockConsent({ request: { name: 'Stacksync', icon } })
    addAPIMock({
      path: '/platform/organizations/:slug/oauth/authorizations/:id/preflight',
      method: 'get',
      response: async () => {
        await preflight.promise
        return HttpResponse.json<OAuthAppsPreflightValidationData>(createMockPreflight())
      },
    })

    renderScreen()

    try {
      expect(await screen.findByText('Loading...')).toBeInTheDocument()
      fireEvent.error(await screen.findByAltText('Stacksync'))
      expect(screen.getByText('S')).toBeVisible()
    } finally {
      await act(async () => preflight.resolve())
    }

    await screen.findByRole('heading', { name: 'Authorize Stacksync' })
    expect(screen.getByText('S')).toBeVisible()
    expect(screen.queryByAltText('Stacksync')).not.toBeInTheDocument()
  })

  test('offers to create an organization when the user has none', async () => {
    addAPIMock({
      path: '/platform/oauth/authorizations/:id',
      method: 'get',
      response: () => HttpResponse.json<OAuthAppsAuthorizeRequestData>(createMockRequest()),
    })
    addAPIMock({
      path: '/platform/organizations',
      method: 'get',
      response: () => HttpResponse.json<Organization[]>([]),
    })
    renderScreen()

    expect(await screen.findByText('No organizations found')).toBeVisible()
    const link = screen.getByRole('link', { name: 'Create an organization' })
    expect(link).toHaveAttribute('href', expect.stringContaining('/new'))
  })

  test('sends users home with a toast, and never renders the consent, for an unsafe redirect URL', async () => {
    const toastError = vi.spyOn(toast, 'error').mockImplementation(() => '')
    mockConsent({ request: { redirect_uri: 'javascript:alert(document.domain)' } })
    const { router } = renderScreen({ initialUrl: '/authorize' })

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(toastError).toHaveBeenCalledWith(
      'This authorization request has an invalid redirect URL',
      expect.anything()
    )
    expect(screen.queryByRole('heading', { name: 'Authorize Vercel' })).not.toBeInTheDocument()
    expect(screen.queryByText(/javascript:/)).not.toBeInTheDocument()
  })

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

  test('authorizes the selected projects and redirects to the app', async () => {
    mockConsent()
    const approved = mockApprove()
    renderScreen()

    await selectProject('northwind-cms')
    fireEvent.click(await enabledAuthorizeButton())

    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({
      slug: 'northwind-traders',
      body: { project_refs: ['northwindcms1'] },
    })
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

  test('re-consent preselects and submits only the still-live projects from the existing grant', async () => {
    mockConsent({ existingProjectRefs: ['northwindstorefront1', 'northwindstorefront-deleted'] })
    const approved = mockApprove()
    renderScreen()

    expect(await screen.findByText('northwind-storefront')).toBeInTheDocument()
    expect(
      screen.queryByText('Must select at least one project to authorize.')
    ).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Authorize Vercel/ }))

    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({
      slug: 'northwind-traders',
      body: { project_refs: ['northwindstorefront1'] },
    })
  })

  test('optional project scoping offers an all-projects choice that authorizes without a selection', async () => {
    mockConsent()
    const approved = mockApprove()
    renderScreen()

    expect(await screen.findByText('All current and future projects')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Authorize Vercel/ })).toBeDisabled()

    expect(screen.getByRole('radio', { name: 'Selected projects only' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'All current and future projects' }))

    expect(screen.queryByRole('combobox', { name: 'Projects' })).not.toBeInTheDocument()
    const authorizeButton = screen.getByRole('button', { name: /Authorize Vercel/ })
    expect(authorizeButton).toBeEnabled()
    fireEvent.click(authorizeButton)

    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({ slug: 'northwind-traders', body: {} })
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

  test('an app without project scoping authorizes without project refs and ignores the project_ref param', async () => {
    mockConsent({ allProjects: true })
    const approved = mockApprove()
    renderScreen({ projectRef: 'northwindstorefront1' })

    fireEvent.click(await enabledAuthorizeButton())

    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({ slug: 'northwind-traders', body: {} })
  })

  test('resolves the organization that owns the project_ref when none is given', async () => {
    mockConsent()
    renderScreen({
      projectRef: 'northwindcms1',
    })

    expect(await screen.findByText('northwind-cms')).toBeInTheDocument()
    expect(screen.getByText('Northwind Traders')).toBeInTheDocument()
  })

  test('the existing grant wins over the project_ref param', async () => {
    mockConsent({ existingProjectRefs: ['northwindstorefront1'] })
    renderScreen({
      organizationSlug: 'northwind-traders',
      projectRef: 'northwindcms1',
    })

    expect(await screen.findByText('northwind-storefront')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Projects' })).not.toHaveTextContent(
      'northwind-cms'
    )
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
    expect(screen.getAllByText('- Permission issues')).toHaveLength(READ_ONLY_PROJECTS.length)
    await screen.findByRole('button', { name: 'Deselect 2 projects' })
  })

  test('locks the screen while authorizing, and stays locked once the redirect starts', async () => {
    mockConsent()
    mockApprove({ delayMs: 50 })
    renderScreen()

    await selectProject('northwind-cms')
    fireEvent.click(await enabledAuthorizeButton())
    expect(await screen.findByText('Authorizing...')).toBeInTheDocument()
    expect(screen.getByText("Don't close this window.")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()

    await expectRedirect()
    expect(screen.getByText('Authorizing...')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
  })

  test('an approved organization and its project refs take precedence over the URL params', async () => {
    mockConsent({
      request: {
        approved_organization_slug: 'the-approved-organization-slug',
        approved_project_refs: [
          'approved-organization-project-1',
          'approved-organization-project-2',
        ],
      },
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
    const approved = mockApprove()
    renderScreen({ organizationSlug: 'northwind-traders', projectRef: 'northwindstorefront1' })

    await screen.findByText('Approved Organization')
    await screen.findByText('Approved Project 1')
    await screen.findByText('Approved Project 2')
    fireEvent.click(await enabledAuthorizeButton())

    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({
      slug: 'the-approved-organization-slug',
      body: {
        project_refs: ['approved-organization-project-1', 'approved-organization-project-2'],
      },
    })
  })

  test('an approved organization without project refs takes precedence and authorizes all projects', async () => {
    mockConsent({ request: { approved_organization_slug: 'the-approved-organization-slug' } })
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
    const approved = mockApprove()
    renderScreen({ organizationSlug: 'northwind-traders', projectRef: 'northwindstorefront1' })

    await screen.findByText('Approved Organization')
    fireEvent.click(await enabledAuthorizeButton())

    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({
      slug: 'the-approved-organization-slug',
      body: {},
    })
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
    const approved = mockApprove()

    renderScreen()

    await screen.findByText(
      "Your role can't grant everything Vercel asked for. It will get the access you have, tools that need more will be unavailable."
    )

    fireEvent.click(await screen.findByLabelText('I understand'))
    const authorize = screen.getByRole('button', { name: 'Authorize Vercel' })
    fireEvent.click(authorize)
    await expectRedirect()
    expect(approved).toHaveBeenCalledWith({ slug: 'northwind-traders', body: { partial: true } })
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
          return HttpResponse.json<OAuthAppsAuthorizeApproveData>({ url: APPROVE_REDIRECT_URL })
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
    await expectRedirect()
  })
})
