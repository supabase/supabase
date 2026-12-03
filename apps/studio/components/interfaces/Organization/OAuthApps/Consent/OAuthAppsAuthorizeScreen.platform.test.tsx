import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { describe, expect, test } from 'vitest'

import { OAuthAppsAuthorizeScreen } from './OAuthAppsAuthorizeScreen'
import type { OAuthAppsAuthorizeApproveData } from '@/data/oauth-apps/oauth-apps-authorize-approve-mutation'
import type { OrgProject, OrgProjectsResponse } from '@/data/projects/org-projects-infinite-query'
import { mockConsent, mockReadiness } from '@/tests/components/OAuthApps/consent-fixtures'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

mockIntersectionObserver()

function renderScreen({ projectRef }: { projectRef?: string } = {}) {
  return customRender(<OAuthAppsAuthorizeScreen authId="authId" projectRef={projectRef} />, {
    profileContext: createMockProfileContext(),
  })
}

async function enabledAuthorizeButton(name = /Authorize Example Partner/) {
  const button = await screen.findByRole('button', { name })
  await waitFor(() => expect(button).toBeEnabled())
  return button
}

async function selectProject(name: string | RegExp) {
  fireEvent.click(await screen.findByRole('combobox', { name: 'Projects' }))
  fireEvent.click(await screen.findByRole('option', { name }))
}

const createMockOrganizationProject = (project: Partial<OrgProject>): OrgProject => ({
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

describe('Trusted Partner consent readiness', () => {
  test.each([
    { state: 'missing', approvedProjectRefs: undefined },
    { state: 'empty', approvedProjectRefs: [] },
  ])(
    'keeps restored scoped consent project-specific when approved refs are $state',
    async ({ approvedProjectRefs }) => {
      mockConsent({
        partner: true,
        request: {
          approved_organization_slug: 'northwind-traders',
          approved_project_refs: approvedProjectRefs,
        },
      })
      renderScreen()

      await screen.findByText('Permissions requested')
      expect(screen.getByRole('combobox', { name: 'Projects' })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
      expect(
        screen.queryByRole('radio', { name: 'All current and future projects' })
      ).not.toBeInTheDocument()
    }
  )

  test('keeps the granted project on the success screen while selected project details are pending', async () => {
    mockConsent({ partner: true })
    let hasRequestedMetadata = false
    let finishMetadata: (() => void) | undefined
    const pendingMetadata = new Promise<void>((resolve) => {
      finishMetadata = resolve
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/projects',
      response: async ({ request }) => {
        if (new URL(request.url).searchParams.has('refs')) {
          hasRequestedMetadata = true
          await pendingMetadata
        }
        return HttpResponse.json<OrgProjectsResponse>({
          projects: [
            createMockOrganizationProject({
              ref: 'northwindstorefront1',
              name: 'northwind-storefront',
            }),
            createMockOrganizationProject({ ref: 'northwindcms1', name: 'northwind-cms' }),
          ],
          pagination: { count: 2, offset: 0, limit: 96 },
        })
      },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/organizations/:slug/oauth/authorizations/:id',
      response: () =>
        HttpResponse.json<OAuthAppsAuthorizeApproveData>({ url: 'https://example.com/callback' }),
    })
    renderScreen()

    try {
      await selectProject('northwind-storefront')
      await waitFor(() => expect(hasRequestedMetadata).toBe(true))
      fireEvent.click(await enabledAuthorizeButton())
      expect(await screen.findByText('Example Partner is connected')).toBeInTheDocument()
      expect(screen.getByText('northwind-storefront')).toBeInTheDocument()
      expect(screen.queryByText('northwind-cms')).not.toBeInTheDocument()
    } finally {
      await act(async () => finishMetadata?.())
    }
  })

  test('shows read-only direct access without write or management disclosures', async () => {
    mockConsent({ partner: true, access: 'read' })
    renderScreen({ projectRef: 'northwindcms1' })
    await enabledAuthorizeButton()
    expect(screen.getByRole('heading', { name: 'Read only' }).parentElement).toHaveTextContent(
      'Direct database access'
    )
    expect(screen.getByText('Read rows that your access rules normally hide')).toBeInTheDocument()
    expect(screen.queryByText('Change data and database structure')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Run SQL as postgres and reset the database password')
    ).not.toBeInTheDocument()
  })

  test('shows both read and write access for the direct write scope', async () => {
    mockConsent({ partner: true })
    renderScreen({ projectRef: 'northwindcms1' })
    await enabledAuthorizeButton()
    expect(screen.getByRole('heading', { name: 'Read and write' }).parentElement).toHaveTextContent(
      'Direct database access'
    )
    expect(screen.getByText('Read rows that your access rules normally hide')).toBeInTheDocument()
    expect(screen.getByText('Change data and database structure')).toBeInTheDocument()
  })

  test('does not check direct database access for a standard OAuth app', async () => {
    mockConsent({
      check: () => {
        throw new Error('Standard apps must not request readiness checks')
      },
    })
    renderScreen({ projectRef: 'northwindcms1' })
    await enabledAuthorizeButton(/Authorize Vercel/)
    expect(screen.queryByText('Database permissions')).not.toBeInTheDocument()
    expect(screen.queryByText('Checking database access...')).not.toBeInTheDocument()
    expect(screen.queryByText('Failed to check database access')).not.toBeInTheDocument()
  })

  test('blocks authorization if the readiness response is malformed', async () => {
    mockConsent({
      partner: true,
      check: () => HttpResponse.json<{ enables_ssl: boolean }>({ enables_ssl: false }),
    })
    renderScreen({ projectRef: 'northwindcms1' })
    expect(await screen.findByText('Failed to check database access')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
  })

  test('blocks with a generic issue for an unknown code without hiding known ones', async () => {
    mockConsent({
      partner: true,
      check: () =>
        HttpResponse.json<{ issues: string[]; enables_ssl: boolean }>({
          issues: ['postgres_upgrade_required', 'a_code_added_after_this_release'],
          enables_ssl: false,
        }),
    })
    renderScreen({ projectRef: 'northwindcms1' })

    expect(await screen.findByText('Needs Postgres 17 or later.')).toBeInTheDocument()
    expect(
      screen.getByText('This project can’t be checked right now. Contact support if this persists.')
    ).toBeInTheDocument()
    expect(screen.queryByText('Failed to check database access')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  test('blocks a Postgres upgrade but allows consent with an SSL notice', async () => {
    mockConsent({
      partner: true,
      readiness: {
        northwindcms1: { issues: ['postgres_upgrade_required'], enables_ssl: false },
        fabrikamapi1: { issues: [], enables_ssl: true },
      },
    })
    renderScreen({ projectRef: 'northwindcms1' })

    expect(await screen.findByText('Needs Postgres 17 or later.')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Projects' })).toHaveTextContent(
      'Database setup notice: northwind-cms'
    )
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
    mockConsent({ partner: true, check: () => pendingCheck })
    renderScreen({ projectRef: 'northwindcms1' })

    expect(await screen.findByText('Checking database access...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toBeDisabled()
    await act(async () => finishCheck?.())
    await enabledAuthorizeButton(/Authorize Example Partner/)
  })

  test('keeps authorization blocked after a failed check and allows retry', async () => {
    let hasFailed = false
    mockConsent({
      partner: true,
      check: () => {
        if (!hasFailed) {
          hasFailed = true
          return HttpResponse.json<APIErrorBody>(
            { message: 'Database access check failed' },
            { status: 500 }
          )
        }
        return { issues: [], enables_ssl: true }
      },
    })
    renderScreen({ projectRef: 'northwindcms1' })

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
    mockConsent({ partner: true, allProjects: true })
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
    mockReadiness(async (ref) => {
      if (ref === 'last-ready') {
        hasStartedLastCheck = true
        return lastCheck
      }
      return { issues: [], enables_ssl: false }
    })
    renderScreen()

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
    mockConsent({ partner: true, allProjects: true })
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
    mockReadiness((ref) => ({
      issues: ref === 'later-blocker' ? ['postgres_upgrade_required'] : [],
      enables_ssl: ref === 'later-ssl',
    }))
    renderScreen()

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
    mockConsent({
      partner: true,
      allProjects: true,
      readiness: {
        northwindcms1: {
          issues: ['postgres_upgrade_required', 'platform_unsupported'],
          enables_ssl: true,
        },
        fabrikamjobs1: { issues: ['project_unavailable'], enables_ssl: false },
        northwindreporting1: { issues: ['postgres_upgrade_required'], enables_ssl: false },
        northwindwarehouse1: { issues: [], enables_ssl: true },
      },
    })
    renderScreen()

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
    expect(screen.queryByRole('combobox', { name: 'Projects' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Remove / })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Authorize Example Partner' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
  })

  test('shows the change in direct database access for a returning partner', async () => {
    mockConsent({ partner: true, returningPartner: true })
    renderScreen()

    expect(await screen.findByRole('list', { name: 'Read and write' })).toHaveTextContent(
      'Direct database accessAdded'
    )
    expect(screen.getByRole('list', { name: 'Read only' })).toHaveTextContent(
      'Direct database accessRemoved'
    )
    expect(screen.getByRole('list', { name: 'Read only' })).toHaveTextContent('ProjectsUnchanged')
    expect(screen.queryByRole('radio', { name: 'All current and future projects' })).toBeNull()
  })
})
