import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { platformComponents as components } from 'api-types'
import dayjs from 'dayjs'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { NO_PROJECT_MARKER } from '../SupportForm.utils'
import { SupportFormPage } from '../SupportFormPage'
import { SupportForm, SupportFormStatusButton } from '../SupportSidebarForm'
// End of third-party imports

import { API_URL, BASE_PATH } from '@/lib/constants'
import type { StatusPageResponse } from '@/lib/status-page/status-page.schema'
import { createMockOrganizationResponse, createMockProject } from '@/tests/helpers'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'

// The project selector's infinite-scroll sentinel uses IntersectionObserver, which jsdom lacks
mockIntersectionObserver()

type ProjectDetailResponse = components['schemas']['ProjectDetailResponse_Output']
type OrganizationProjectsResponse = components['schemas']['OrganizationProjectsResponse_Output']
type OrganizationProjectsProject = OrganizationProjectsResponse['projects'][number]
type SendFeedbackResponse = components['schemas']['SendFeedbackResponse_Output']

// Builders that return shapes matching the OpenAPI contract for endpoints
// the support form depends on. The test only exercises a few fields, but the
// constraints catch silent drift between mocks and the API.
const toProjectDetailResponse = (project: {
  id: number
  ref: string
  name: string
  organization_id: number
}): ProjectDetailResponse => ({
  id: project.id,
  ref: project.ref,
  name: project.name,
  organization_id: project.organization_id,
  cloud_provider: 'AWS',
  db_host: `db.${project.ref}.example.com`,
  high_availability: false,
  inserted_at: new Date().toISOString(),
  integration_source: null,
  is_branch_enabled: false,
  is_physical_backups_enabled: false,
  region: 'us-east-1',
  restUrl: `https://${project.ref}.example.com/rest`,
  status: 'ACTIVE_HEALTHY',
  subscription_id: 'subscription-1',
  updated_at: new Date().toISOString(),
  connectionString: '',
})

const toOrganizationProject = (project: {
  ref: string
  name: string
}): OrganizationProjectsProject => ({
  cloud_provider: 'AWS',
  databases: [],
  inserted_at: new Date().toISOString(),
  integration_source: null,
  is_branch: false,
  name: project.name,
  ref: project.ref,
  region: 'us-east-1',
  status: 'ACTIVE_HEALTHY',
})

type Screen = typeof screen

const mockOrganizations = [
  createMockOrganizationResponse({
    id: 1,
    slug: 'org-1',
    name: 'Organization 1',
    plan: { id: 'free', name: 'Free' },
  }),
  createMockOrganizationResponse({
    id: 2,
    slug: 'org-2',
    name: 'Organization 2',
    plan: { id: 'pro', name: 'Pro' },
  }),
]

const mockProjects = {
  pagination: {
    count: 3,
    limit: 100,
    offset: 0,
  },
  projects: [
    {
      ...createMockProject({
        id: 1,
        ref: 'project-1',
        name: 'Project 1',
        organization_id: 1,
      }),
      organization_slug: 'org-1',
      preview_branch_refs: [],
    },
    {
      ...createMockProject({
        id: 2,
        ref: 'project-2',
        name: 'Project 2',
        organization_id: 2,
      }),
      organization_slug: 'org-2',
      preview_branch_refs: [],
    },
    {
      ...createMockProject({
        id: 3,
        ref: 'project-3',
        name: 'Project 3',
        organization_id: 1,
      }),
      organization_slug: 'org-1',
      preview_branch_refs: [],
    },
  ],
}

const { mockCommitSha, mockCommitTime, mockUseDeploymentCommitQuery } = vi.hoisted(() => {
  const sha = 'mock-studio-commit-sha'
  const commitTime = '2024-01-01T00:00:00Z'

  const createCommitResponse = () => ({
    commitSha: sha,
    commitTime,
  })

  return {
    mockCommitSha: sha,
    mockCommitTime: commitTime,
    mockUseDeploymentCommitQuery: vi.fn().mockReturnValue({ data: createCommitResponse() }),
  }
})

const mockStudioVersion = `SHA ${mockCommitSha} deployed at ${dayjs(mockCommitTime).format('YYYY-MM-DD HH:mm:ss Z')}`

vi.mock('react-inlinesvg', () => ({
  __esModule: true,
  default: () => null,
}))

vi.mock('../support-storage-client', () => ({
  createSupportStorageClient: vi.fn(),
}))

vi.mock(import('@/lib/breadcrumbs'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    getOwnershipOfBreadcrumbSnapshot: vi.fn(),
  }
})

let createSupportStorageClientMock: ReturnType<typeof vi.fn>
let getBreadcrumbSnapshotMock: ReturnType<typeof vi.fn>
let generateAttachmentUrlSpy: ReturnType<typeof vi.fn<(...args: any[]) => any>>

// Mock sonner toast
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

vi.mock('@/data/utils/deployment-commit-query', () => ({
  useDeploymentCommitQuery: mockUseDeploymentCommitQuery,
}))

vi.mock(import('common'), async (importOriginal) => {
  const actual = await importOriginal()
  vi.spyOn((actual as any).gotrueClient, 'getSession').mockResolvedValue({
    data: {
      session: {
        user: {
          id: '00000000-0000-0000-0000-000000000000',
        },
      },
    },
  })
  return {
    ...actual,
    useParams: vi.fn().mockReturnValue({ ref: 'default' }),
    useIsLoggedIn: vi.fn().mockReturnValue(true),
    useFlag: vi.fn().mockReturnValue(false),
    isFeatureEnabled: vi.fn((feature: any, disabledFeatures: any) => {
      if (typeof feature === 'string') {
        if (feature === 'support:show_client_libraries') {
          return true
        }
        return (actual as any).isFeatureEnabled(feature, disabledFeatures)
      }

      if (Array.isArray(feature)) {
        const result = (actual as any).isFeatureEnabled(feature, disabledFeatures)
        if (feature.includes('support:show_client_libraries')) {
          if (result && typeof result === 'object') {
            return {
              ...result,
              'support:show_client_libraries': true,
            }
          }
        }
        return result
      }

      return (actual as any).isFeatureEnabled(feature, disabledFeatures)
    }),
  }
})

vi.mock(import('@/lib/gotrue'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    auth: {
      ...(actual.auth as any),
      onAuthStateChange: vi.fn(),
    },
  }
})

vi.mock(import('@/lib/constants'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    IS_PLATFORM: true,
  }
})

const renderSupportFormPage = (options?: Parameters<typeof customRender>[1]) =>
  customRender(<SupportFormPage />, {
    profileContext: createMockProfileContext(),
    ...options,
  })

const renderSupportForm = (
  props?: Parameters<typeof SupportForm>[0],
  options?: Parameters<typeof customRender>[1]
) =>
  customRender(<SupportForm {...props} />, {
    profileContext: createMockProfileContext(),
    ...options,
  })

const renderSupportFormStatusButton = (options?: Parameters<typeof customRender>[1]) =>
  customRender(<SupportFormStatusButton />, {
    profileContext: createMockProfileContext(),
    ...options,
  })

const getStatusLink = (screen: Screen) => {
  const statusLink = screen
    .getAllByRole('link')
    .find((el) => el.getAttribute('href') === 'https://status.supabase.com/')
  expect(statusLink).toBeDefined()
  return statusLink
}

const getOrganizationSelector = (screen: Screen) =>
  screen.getByRole('combobox', { name: 'Select an organization' })

const getProjectSelector = (screen: Screen) =>
  screen.getByRole('combobox', { name: 'Select a project' })

const getSummaryField = (screen: Screen) => screen.getByPlaceholderText(/summary of the problem/i)

const getMessageField = (screen: Screen) =>
  screen.getByPlaceholderText(/what are you trying to do/i)

const getCategorySelector = (screen: Screen) =>
  screen.getByRole('combobox', { name: 'Select an issue' })

const getSubmitButton = (screen: Screen) =>
  screen.getByRole('button', { name: 'Send support request' })

const selectCategoryOption = async (screen: Screen, optionLabel: string) => {
  await userEvent.click(getCategorySelector(screen))
  const option = await screen.findByRole('option', {
    name: (accessibleName) => accessibleName.toLowerCase().startsWith(optionLabel.toLowerCase()),
  })
  await userEvent.click(option)
}

const getSeveritySelector = (screen: Screen) =>
  screen.getByRole('combobox', { name: 'Select a severity' })

const selectSeverityOption = async (screen: Screen, optionLabel: string) => {
  await userEvent.click(getSeveritySelector(screen))
  const option = await screen.findByRole('option', {
    name: (accessibleName) => accessibleName.toLowerCase().startsWith(optionLabel.toLowerCase()),
  })
  await userEvent.click(option)
}

const getLibrarySelector = (screen: Screen) =>
  screen.getByRole('combobox', { name: 'Select a library' })

const selectLibraryOption = async (screen: Screen, optionLabel: string) => {
  // await waitFor(() => {
  //   expect(() => getLibrarySelector(screen)).not.toThrow()
  // })
  const selector = getLibrarySelector(screen)
  await userEvent.click(selector)
  const option = await screen.findByRole('option', {
    name: (accessibleName) => accessibleName.toLowerCase().startsWith(optionLabel.toLowerCase()),
  })
  await userEvent.click(option)
}

const getDashboardLogsToggle = (screen: Screen, type: 'find' | 'query' = 'find') => {
  const labelMatcher = /dashboard .* log/i
  return type === 'find'
    ? screen.findByRole('switch', { name: labelMatcher })
    : screen.queryByRole('switch', { name: labelMatcher })
}

const getSupportAccessToggle = (screen: Screen, type: 'find' | 'query' = 'find') => {
  const labelMatcher = /allow support access to your project/i
  return type === 'find'
    ? screen.findByRole('switch', { name: labelMatcher })
    : screen.queryByRole('switch', { name: labelMatcher })
}

const selectNoSpecificProject = async (screen: Screen) => {
  await userEvent.click(getProjectSelector(screen))
  const option = await screen.findByRole('option', { name: /no specific project/i })
  await userEvent.click(option)
}

const getSupportForm = () => {
  const form = document.querySelector<HTMLFormElement>('form#support-form')
  expect(form).not.toBeNull()
  return form!
}

const getAttachmentFileInput = () => {
  const input = getSupportForm().querySelector<HTMLInputElement>('input[type="file"]')
  expect(input).not.toBeNull()
  return input!
}

const getAttachmentRemoveButtons = (screen: Screen) =>
  screen.queryAllByRole('button', { name: 'Remove attachment' })

const fillField = async (field: Element, text: string) => {
  await userEvent.click(field)
  await userEvent.paste(text)
}

const createDeferred = () => {
  let resolve!: () => void
  const promise = new Promise<void>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const createMockLocation = (search = '') => {
  const url = new URL('http://localhost:3000/')
  url.search = search.startsWith('?') || search === '' ? search : `?${search}`
  return {
    href: url.href,
    origin: url.origin,
    protocol: url.protocol,
    host: url.host,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
  }
}

const originalUserAgent = window.navigator.userAgent

describe('SupportFormPage', () => {
  afterEach(() => {
    mockUseDeploymentCommitQuery.mockClear()
    Object.defineProperty(window.navigator, 'userAgent', {
      value: originalUserAgent,
      configurable: true,
    })
  })

  beforeEach(async () => {
    mockUseDeploymentCommitQuery.mockReturnValue({
      data: { commitSha: mockCommitSha, commitTime: mockCommitTime },
    })
    const { createSupportStorageClient } = await import('../support-storage-client')
    createSupportStorageClientMock = vi.mocked(createSupportStorageClient)
    createSupportStorageClientMock.mockReset()
    createSupportStorageClientMock.mockReturnValue({
      storage: {
        from: vi.fn(() => ({
          upload: vi.fn(async (path: string) => ({
            data: { path },
            error: null,
          })),
          createSignedUrls: vi.fn(async (paths: string[]) => ({
            data: paths.map((path) => ({
              signedUrl: `https://storage.example.com/${path}`,
              path,
              error: null,
            })),
            error: null,
          })),
        })),
      },
    } as any)

    generateAttachmentUrlSpy = vi.fn()
    mswServer.use(
      // Docs suggestions search as the subject is typed
      http.post('*/api/search/fts', () => HttpResponse.json([])),
      http.post('*/api/search/embeddings', () => HttpResponse.json([])),
      http.post('http://localhost:3000/api/generate-attachment-url', async ({ request }) => {
        const body = (await request.json()) as {
          bucket?: string
          filenames?: string[]
        }
        generateAttachmentUrlSpy(body)
        const filenames = body.filenames ?? []
        return HttpResponse.json(
          filenames.map((filename) => `https://storage.example.com/signed/${filename}`)
        )
      })
    )

    const breadcrumbsModule = await import('@/lib/breadcrumbs')
    getBreadcrumbSnapshotMock = vi.mocked(breadcrumbsModule.getOwnershipOfBreadcrumbSnapshot)
    getBreadcrumbSnapshotMock.mockReset()
    getBreadcrumbSnapshotMock.mockReturnValue([
      {
        timestamp: 1_710_000_000,
        category: 'ui.action',
        message: 'Clicked button',
        level: 'info',
        data: { route: '/project/_/dashboard' },
      },
    ])

    Object.defineProperty(window.navigator, 'userAgent', {
      value:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      configurable: true,
    })
    Object.defineProperty(window, 'location', {
      value: createMockLocation(),
      writable: true,
    })
    Object.defineProperty(window, 'scrollTo', {
      value: vi.fn(),
      writable: true,
    })

    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: mockOrganizations,
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects',
      response: mockProjects,
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: ({ params }) => {
        const { ref } = params as { ref: string }
        const project = mockProjects.projects.find((candidate) => candidate.ref === ref)
        return project
          ? HttpResponse.json<ProjectDetailResponse>(toProjectDetailResponse(project))
          : HttpResponse.json<APIErrorBody>({ message: 'Project not found' }, { status: 404 })
      },
    })

    mswServer.use(
      http.get(`${BASE_PATH}/api/status-page`, () =>
        HttpResponse.json<StatusPageResponse>({
          page_title: 'Supabase status',
          page_url: 'https://status.supabase.com/',
          ongoing_incidents: [],
          in_progress_maintenances: [],
          scheduled_maintenances: [],
        })
      )
    )

    addAPIMock({
      method: 'get',
      path: '/platform/auth/:ref/config',
      response: { SITE_URL: 'https://supabase.com', URI_ALLOW_LIST: '' } as any,
    })

    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/projects',
      response: ({ params, request }) => {
        const slug = (params as { slug: string }).slug
        const projects = mockProjects.projects.filter(
          (project) => project.organization_slug === slug
        )

        const url = new URL(request.url)
        const limit = Number(url.searchParams.get('limit') ?? projects.length)
        const offset = Number(url.searchParams.get('offset') ?? 0)
        const sort = url.searchParams.get('sort') ?? 'name_asc'

        const sorted = [...projects].sort((a, b) => {
          switch (sort) {
            case 'name_desc':
              return b.name.localeCompare(a.name)
            default:
              return a.name.localeCompare(b.name)
          }
        })

        const paginated = sorted.slice(offset, offset + limit)

        return HttpResponse.json<OrganizationProjectsResponse>({
          projects: paginated.map(toOrganizationProject),
          pagination: {
            count: projects.length,
            limit,
            offset,
          },
        })
      },
    })

    mswServer.use(
      http.get('http://localhost:3000/img/supabase-logo.svg', () => HttpResponse.text(''))
    )
  })

  test('shows system status: healthy', async () => {
    renderSupportFormStatusButton()

    await waitFor(() => {
      expect(getStatusLink(screen)).toHaveTextContent('All systems operational')
    })
  })

  test('shows system status: check failed', async () => {
    mswServer.use(
      http.get(`${BASE_PATH}/api/status-page`, () =>
        HttpResponse.json({ msg: 'Status service unavailable' }, { status: 500 })
      )
    )

    renderSupportFormStatusButton()

    await waitFor(() => {
      expect(getStatusLink(screen)).toHaveTextContent('Failed to check status')
    })
  })

  test('shows system status: not healthy', async () => {
    mswServer.use(
      http.get(`${BASE_PATH}/api/status-page`, () =>
        HttpResponse.json<StatusPageResponse>({
          page_title: 'Supabase status',
          page_url: 'https://status.supabase.com/',
          ongoing_incidents: [
            {
              id: 'inc-1',
              name: 'Elevated errors',
              url: 'https://status.supabase.com/incidents/inc-1',
              last_update_at: '2026-01-01T00:00:00Z',
              last_update_message: null,
              affected_components: [],
              status: 'investigating',
              current_worst_impact: 'full_outage',
              visible: true,
              show_banner: true,
            },
          ],
          in_progress_maintenances: [],
          scheduled_maintenances: [],
        })
      )
    )

    renderSupportFormPage()

    await waitFor(() => {
      expect(getStatusLink(screen)).toHaveTextContent('Active incident ongoing')
    })

    expect(await screen.findByText('Elevated errors')).toBeInTheDocument()
    expect(
      screen.getByText('We are investigating this issue. Follow the status page for updates.')
    ).toBeInTheDocument()

    expect(screen.queryByText('Try Supabase Assistant')).not.toBeInTheDocument()
  })

  test('loading with initial params prefills the organization and project', async () => {
    renderSupportForm({ initialParams: { projectRef: 'project-3' } })

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(screen.getByRole('combobox', { name: 'Select a project' })).toHaveTextContent(
          'Project 3'
        )
      },
      { timeout: 5_000 }
    )
  })

  test('loading a URL with a valid project slug prefills the organization and project', async () => {
    Object.defineProperty(window, 'location', {
      value: createMockLocation('?projectRef=project-3'),
      writable: true,
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(screen.getByRole('combobox', { name: 'Select a project' })).toHaveTextContent(
          'Project 3'
        )
      },
      { timeout: 5_000 }
    )
  })

  test('loading a URL with no project slug falls back to first organization and project, and suggests the AI Assistant', async () => {
    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
      },
      { timeout: 5_000 }
    )
    expect(await screen.findByText('Try Supabase Assistant')).toBeInTheDocument()
  })

  test('loading a URL with explicit no project ref falls back to first organization and no project', async () => {
    Object.defineProperty(window, 'location', {
      value: createMockLocation(`?projectRef=${NO_PROJECT_MARKER}`),
      writable: true,
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(getProjectSelector(screen)).toHaveTextContent('No specific project')
      },
      { timeout: 5_000 }
    )
  })

  test('hides support access toggle and submits allowSupportAccess: false when no project is selected', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Dashboard bug')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Dashboard bug')
    })

    // A project is selected, so the toggle to grant support access is available
    await expect(getSupportAccessToggle(screen)).resolves.toBeInTheDocument()

    await selectNoSpecificProject(screen)
    await waitFor(() => {
      expect(getProjectSelector(screen)).toHaveTextContent('No specific project')
    })

    // Support access is granted on a per-project basis, so the toggle should disappear
    // once no project is selected, rather than allowing it to be enabled with nothing to grant access to
    await waitFor(() => {
      expect(getSupportAccessToggle(screen, 'query')).not.toBeInTheDocument()
    })

    await fillField(getSummaryField(screen), 'Cannot access my account')
    await fillField(getMessageField(screen), 'I need help accessing my Supabase account')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload).toMatchObject({
      organizationSlug: 'org-1',
      allowSupportAccess: false,
    })
  }, 10_000)

  test('loading a URL with an invalid project slug falls back to first organization and project', async () => {
    mswServer.use(
      http.get(`${API_URL}/platform/projects/:ref`, () =>
        HttpResponse.json({ msg: 'Project not found' }, { status: 404 })
      )
    )
    Object.defineProperty(window, 'location', {
      value: createMockLocation('?projectRef=project-nonexistent'),
      writable: true,
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
      },
      { timeout: 5_000 }
    )
  })

  test('loading a URL with a message, subject, and category prefills those fields', async () => {
    const testMessage = 'This is a test support message from URL'
    const testSubject = 'Test Subject'
    Object.defineProperty(window, 'location', {
      value: createMockLocation(
        `?category=Problem&subject=${encodeURIComponent(testSubject)}&message=${encodeURIComponent(testMessage)}`
      ),
      writable: true,
    })

    renderSupportFormPage()

    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('APIs and client libraries')
      expect(getSummaryField(screen)).toHaveValue(testSubject)
      expect(getMessageField(screen)).toHaveValue(testMessage)
    })
  })

  test.each([
    { category: 'dashboard_bug', expected: 'Dashboard bug' },
    { category: 'Invalid', expected: 'Select an issue' },
  ])(
    'loading a URL with category "$category" shows "$expected" (case-insensitive, invalid falls back)',
    async ({ category, expected }) => {
      Object.defineProperty(window, 'location', {
        value: createMockLocation(`?category=${encodeURIComponent(category)}`),
        writable: true,
      })

      renderSupportFormPage()

      await waitFor(() => {
        expect(getCategorySelector(screen)).toHaveTextContent(expected)
      })
    }
  )

  test('submits support request with problem category, library, and affected services', async () => {
    const submitSpy = vi.fn()
    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    addAPIMock({
      method: 'get',
      path: '/platform/auth/:ref/config',
      response: ({ params }) => {
        const { ref } = params as { ref: string }
        return HttpResponse.json({
          SITE_URL: `https://${ref}.example.com`,
          URI_ALLOW_LIST: `https://${ref}.example.com/callbacks`,
        } as any)
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'APIs and client libraries')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('APIs and client libraries')
    })

    await selectSeverityOption(screen, 'High')
    await waitFor(() => {
      expect(getSeveritySelector(screen)).toHaveTextContent('High')
    })

    // Wait for library selector to be available before interacting
    await waitFor(() => {
      expect(getLibrarySelector(screen)).toBeInTheDocument()
    })
    await selectLibraryOption(screen, 'JavaScript')
    await waitFor(() => {
      expect(getLibrarySelector(screen)).toHaveTextContent('JavaScript')
    })

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('API requests failing in production')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('Requests return status 500 when calling the RPC endpoint')

    const supportAccessToggle = screen.getByRole('switch', {
      name: /allow support access to your project/i,
    })
    // Wait for toggle to be in expected state before interacting
    await waitFor(() => {
      expect(supportAccessToggle).toBeChecked()
    })
    await userEvent.click(supportAccessToggle)
    await waitFor(() => {
      expect(supportAccessToggle).not.toBeChecked()
    })

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload).toMatchObject({
      subject: 'API requests failing in production',
      category: 'Problem',
      severity: 'High',
      projectRef: 'project-1',
      organizationSlug: 'org-1',
      library: 'javascript',
      affectedServices: '',
      allowSupportAccess: false,
      verified: true,
      tags: ['dashboard-support-form'],
      siteUrl: 'https://project-1.example.com',
      additionalRedirectUrls: 'https://project-1.example.com/callbacks',
      browserInformation: 'Chrome',
      dashboardStudioVersion: mockStudioVersion,
    })
    expect(payload.message).toBe('Requests return status 500 when calling the RPC endpoint')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
    })
  }, 15_000)

  test('submits urgent login issues ticket for a different organization', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    addAPIMock({
      method: 'get',
      path: '/platform/auth/:ref/config',
      response: ({ params }) => {
        const { ref } = params as { ref: string }
        return HttpResponse.json({
          SITE_URL: `https://${ref}.supabase.dev`,
          URI_ALLOW_LIST: `https://${ref}.supabase.dev/redirect`,
        } as any)
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await userEvent.click(getOrganizationSelector(screen))
    await userEvent.click(await screen.findByRole('option', { name: 'Organization 2' }))

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 2')
        expect(getProjectSelector(screen)).toHaveTextContent('Project 2')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Issues with logging in')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Issues with logging in')
    })

    await selectSeverityOption(screen, 'Urgent')
    await waitFor(() => {
      expect(getSeveritySelector(screen)).toHaveTextContent('Urgent')
    })

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Cannot log in to dashboard')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('MFA challenge fails with an unknown error code')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload).toMatchObject({
      subject: 'Cannot log in to dashboard',
      category: 'Login_issues',
      severity: 'Urgent',
      projectRef: 'project-2',
      organizationSlug: 'org-2',
      library: '',
      affectedServices: '',
      allowSupportAccess: true,
      verified: true,
      tags: ['dashboard-support-form'],
      siteUrl: 'https://project-2.supabase.dev',
      additionalRedirectUrls: 'https://project-2.supabase.dev/redirect',
      browserInformation: 'Chrome',
      dashboardStudioVersion: mockStudioVersion,
    })
    expect(payload.message).toBe('MFA challenge fails with an unknown error code')

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
    })
  }, 10_000)

  test('submits permission issue ticket with the Permission_issue category', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Permission issue')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Permission issue')
    })

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Cannot access my organization')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('Dashboard says I do not have the necessary privileges')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    expect(submitSpy.mock.calls[0]?.[0]).toMatchObject({
      subject: 'Cannot access my organization',
      category: 'Permission_issue',
    })

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
    })
  }, 10_000)

  test('submits security ticket with the Security category and the issue type in the subject', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Security issue')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Security issue')
    })

    await userEvent.click(screen.getByRole('combobox', { name: 'Select a security issue type' }))
    await userEvent.click(
      await screen.findByRole('option', {
        name: (accessibleName) => accessibleName.toLowerCase().startsWith('pentest notice'),
      })
    )

    expect(await screen.findByRole('link', { name: 'security testing policy' })).toHaveAttribute(
      'href',
      'https://supabase.com/docs/guides/security/security-testing'
    )

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Pentest next week')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('We will run a penetration test on our project')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    expect(submitSpy.mock.calls[0]?.[0]).toMatchObject({
      subject: '[Security: Pentest] Pentest next week',
      category: 'Security',
    })
    expect(submitSpy.mock.calls[0]?.[0]).not.toHaveProperty('securityIssueType')
  }, 10_000)

  test('submits a general security question with the Others category so Support can triage it', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Security issue')

    await userEvent.click(screen.getByRole('combobox', { name: 'Select a security issue type' }))
    await userEvent.click(
      await screen.findByRole('option', {
        name: (accessibleName) =>
          accessibleName.toLowerCase().startsWith('other security question'),
      })
    )

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Are backups encrypted?')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('We need this for our compliance review')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    expect(submitSpy.mock.calls[0]?.[0]).toMatchObject({
      subject: '[Security: Other] Are backups encrypted?',
      category: 'Others',
    })
  }, 10_000)

  test('lets an owner ask for an MFA reset of a member, with a search to find the member', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/members',
      response: [
        {
          gotrue_id: '00000000-0000-0000-0000-000000000000',
          username: 'owner',
          primary_email: 'owner@example.com',
          role_ids: [1],
          mfa_enabled: true,
          avatar_url: null,
          is_sso_user: false,
          metadata: {},
        },
        {
          gotrue_id: '11111111-1111-1111-1111-111111111111',
          username: 'alice',
          primary_email: 'alice@example.com',
          role_ids: [2],
          mfa_enabled: true,
          avatar_url: null,
          is_sso_user: false,
          metadata: {},
        },
        {
          gotrue_id: '22222222-2222-2222-2222-222222222222',
          username: 'bob',
          primary_email: 'bob@example.com',
          role_ids: [2],
          mfa_enabled: true,
          avatar_url: null,
          is_sso_user: false,
          metadata: {},
        },
      ],
    })
    addAPIMock({
      method: 'get',
      path: '/platform/organizations/:slug/members/invitations',
      response: { invitations: [] },
    })
    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Security issue')

    await userEvent.click(screen.getByRole('combobox', { name: 'Select a security issue type' }))
    await userEvent.click(
      await screen.findByRole('option', {
        name: (accessibleName) =>
          accessibleName.toLowerCase().startsWith('reset mfa for a member of my organization'),
      })
    )

    expect(await screen.findByText('The member must also contact us')).toBeInTheDocument()

    await userEvent.click(await screen.findByRole('combobox', { name: 'Select a member' }))
    await userEvent.type(await screen.findByPlaceholderText('Search by name or email'), 'bob')

    expect(screen.queryByRole('option', { name: /alice/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: /owner@example.com/ })).not.toBeInTheDocument()
    await userEvent.click(await screen.findByRole('option', { name: /bob@example.com/ }))

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Bob lost his phone')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('Please reset MFA for Bob')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    expect(submitSpy.mock.calls[0]?.[0]).toMatchObject({
      subject: '[Security: MFA reset for bob@example.com] Bob lost his phone',
      category: 'Security',
    })
    expect(submitSpy.mock.calls[0]?.[0]).not.toHaveProperty('mfaResetMemberEmail')
  }, 15_000)

  test('does not show the MFA reset option to members who are not owners', async () => {
    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: mockOrganizations.map((organization) => ({ ...organization, is_owner: false })),
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Security issue')
    await userEvent.click(screen.getByRole('combobox', { name: 'Select a security issue type' }))

    expect(
      await screen.findByRole('option', {
        name: (accessibleName) => accessibleName.toLowerCase().startsWith('pentest notice'),
      })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('option', {
        name: (accessibleName) =>
          accessibleName.toLowerCase().startsWith('reset mfa for a member of my organization'),
      })
    ).not.toBeInTheDocument()
  }, 10_000)

  test('does not submit a security ticket without a security issue type', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Security issue')

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Leaked key')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('My service role key is in a public repo')

    await userEvent.click(getSubmitButton(screen))

    expect(await screen.findByText('Please select the type of security issue')).toBeInTheDocument()
    expect(submitSpy).not.toHaveBeenCalled()
  }, 10_000)

  test('submits database unresponsive ticket with initial error and Sentry issue ID, without dashboard logs', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    addAPIMock({
      method: 'get',
      path: '/platform/auth/:ref/config',
      response: ({ params }) => {
        const { ref } = params as { ref: string }
        return HttpResponse.json({
          SITE_URL: `https://${ref}.apps.supabase.co`,
          URI_ALLOW_LIST: `https://${ref}.apps.supabase.co/auth`,
        } as any)
      },
    })

    Object.defineProperty(window, 'location', {
      value: createMockLocation(
        '?projectRef=project-3&errorMessage=Connection timeout detected&sid=mock-sentry-id'
      ),
      writable: true,
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getProjectSelector(screen)).toHaveTextContent('Project 3')
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Database unresponsive')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Database unresponsive')
    })

    await selectSeverityOption(screen, 'Normal')
    await waitFor(() => {
      expect(getSeveritySelector(screen)).toHaveTextContent('Normal')
    })

    // Dashboard logs are only offered for dashboard bugs
    expect(getDashboardLogsToggle(screen, 'query')).not.toBeInTheDocument()

    const summaryField = getSummaryField(screen)
    await userEvent.clear(summaryField)
    await userEvent.paste('Database unreachable after upgrade')

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('Connections time out after 30 seconds')

    const supportAccessToggle = screen.getByRole('switch', {
      name: /allow support access to your project/i,
    })
    expect(supportAccessToggle).toBeChecked()

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload).toMatchObject({
      subject: 'Database unreachable after upgrade',
      category: 'Database_unresponsive',
      severity: 'Normal',
      projectRef: 'project-3',
      organizationSlug: 'org-1',
      library: '',
      affectedServices: '',
      allowSupportAccess: true,
      verified: true,
      tags: ['dashboard-support-form'],
      siteUrl: 'https://project-3.apps.supabase.co',
      additionalRedirectUrls: 'https://project-3.apps.supabase.co/auth',
      browserInformation: 'Chrome',
      dashboardStudioVersion: mockStudioVersion,
    })
    expect(payload.message).toBe(
      'Connections time out after 30 seconds\n\nError: Connection timeout detected'
    )
    expect(payload.dashboardSentryIssueId).toBe('mock-sentry-id')
    // The attach-logs value defaults to true even while hidden, so make sure nothing was uploaded
    expect(payload.dashboardLogs).toBeUndefined()
    expect(generateAttachmentUrlSpy).not.toHaveBeenCalled()

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
    })
  }, 10_000)

  test('cannot submit form again while it is submitting', async () => {
    const submission = createDeferred()
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async () => {
        submitSpy()
        await submission.promise
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    try {
      await waitFor(
        () => {
          expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
          expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
        },
        { timeout: 5_000 }
      )

      await selectCategoryOption(screen, 'Dashboard bug')
      await waitFor(() => {
        expect(getCategorySelector(screen)).toHaveTextContent('Dashboard bug')
      })
      await fillField(getSummaryField(screen), 'Unable to connect to database')
      await fillField(getMessageField(screen), 'Connections time out after 30 seconds')

      const submitButton = getSubmitButton(screen)
      await userEvent.click(submitButton)

      await waitFor(() => {
        expect(submitSpy).toHaveBeenCalledTimes(1)
      })

      await waitFor(() => {
        expect(submitButton).toBeDisabled()
      })

      await userEvent.click(submitButton)
      expect(submitSpy).toHaveBeenCalledTimes(1)
    } finally {
      submission.resolve()
      await waitFor(() => {
        expect(submitSpy).toHaveBeenCalledTimes(1)
      })
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
      })
    }
  }, 10_000)

  test('shows dashboard logs toggle only for Dashboard bug issues', async () => {
    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    expect(getDashboardLogsToggle(screen, 'query')).not.toBeInTheDocument()

    await selectCategoryOption(screen, 'Dashboard bug')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Dashboard bug')
    })

    const dashboardLogToggle = await getDashboardLogsToggle(screen)
    expect(dashboardLogToggle).toBeChecked()

    await selectCategoryOption(screen, 'APIs and client libraries')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('APIs and client libraries')
    })
    await waitFor(() => {
      expect(getDashboardLogsToggle(screen, 'query')).not.toBeInTheDocument()
    })
  }, 10_000)

  test('uploads dashboard logs when enabled and appends link to message', async () => {
    const submitSpy = vi.fn()
    const upload = vi.fn(async (path: string) => ({ data: { path }, error: null }))
    const createSignedUrls = vi.fn(async (paths: string[], _expiry: number) => ({
      data: paths.map((path) => ({
        signedUrl: `https://storage.example.com/signed/${path}`,
        path,
        error: null,
      })),
      error: null,
    }))

    createSupportStorageClientMock.mockReturnValue({
      storage: {
        from: vi.fn(() => ({
          upload,
          createSignedUrls,
        })),
      },
    } as any)

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Dashboard bug')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Dashboard bug')
    })

    const dashboardLogToggle = await screen.findByRole('switch', {
      name: /include dashboard activity log/i,
    })
    expect(dashboardLogToggle).toBeChecked()

    await fillField(getSummaryField(screen), 'Dashboard navigation broken')
    await fillField(getMessageField(screen), 'Navigation menu does not respond after latest deploy')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    expect(upload).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(generateAttachmentUrlSpy).toHaveBeenCalledTimes(1)
    })
    expect(generateAttachmentUrlSpy.mock.calls[0]?.[0]).toMatchObject({
      bucket: 'dashboard-logs',
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload.message).toBe('Navigation menu does not respond after latest deploy')
    expect(payload.dashboardLogs).toMatch(/^https:\/\/storage\.example\.com\/signed\/.+\.json$/)
    expect(payload.dashboardStudioVersion).toBe(mockStudioVersion)
  }, 10_000)

  test('shows toast on submission error and allows form re-editing and resubmission', async () => {
    const submitSpy = vi.fn()
    const toastErrorSpy = vi.fn()
    const toastSuccessSpy = vi.fn()

    const { toast } = await import('sonner')
    vi.mocked(toast.error).mockImplementation(toastErrorSpy)
    vi.mocked(toast.success).mockImplementation(toastSuccessSpy)

    const errorMessage = 'Network error: Unable to reach server'

    // First attempt: return an error
    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async () => {
        return HttpResponse.json<APIErrorBody>({ message: errorMessage }, { status: 500 })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
        expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
      },
      { timeout: 5_000 }
    )

    await selectCategoryOption(screen, 'Dashboard bug')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Dashboard bug')
    })

    await fillField(getSummaryField(screen), 'Cannot access settings')
    await fillField(getMessageField(screen), 'Settings page shows 500 error')

    const submitButton = getSubmitButton(screen)
    await userEvent.click(submitButton)

    await waitFor(() => {
      expect(toastErrorSpy).toHaveBeenCalled()
    })
    expect(toastErrorSpy.mock.calls[0]?.[0]).toMatch(/Failed to submit support ticket/)

    await waitFor(() => {
      expect(submitButton).not.toBeDisabled()
    })

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    const messageField = getMessageField(screen)
    await userEvent.clear(messageField)
    await userEvent.paste('Settings page shows 500 error - updated description')

    await userEvent.click(submitButton)

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload.subject).toBe('Cannot access settings')
    expect(payload.message).toBe('Settings page shows 500 error - updated description')
    expect(payload.dashboardLogs).toMatch(/^https:\/\/storage\.example\.com\/signed\/.+\.json$/)
    expect(payload.dashboardStudioVersion).toBe(mockStudioVersion)

    await waitFor(() => {
      expect(toastSuccessSpy).toHaveBeenCalledWith('Support request sent. Thank you!')
    })
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
    })
  }, 10_000)

  test('can add and remove attachments, and submits attachment URLs in the message', async () => {
    const submitSpy = vi.fn()

    // Mock URL.createObjectURL and revokeObjectURL
    const url = URL as unknown as {
      createObjectURL?: (obj: Blob) => string
      revokeObjectURL?: (url: string) => void
    }
    const originalCreateObjectURL = url.createObjectURL
    const originalRevokeObjectURL = url.revokeObjectURL

    let urlIndex = 0
    const createObjectURLMock = vi.fn(() => {
      urlIndex += 1
      return `blob:mock-url-${urlIndex}`
    })
    const revokeObjectURLMock = vi.fn()
    url.createObjectURL = createObjectURLMock
    url.revokeObjectURL = revokeObjectURLMock

    // Mock the storage upload and createSignedUrls endpoints
    const signedUrls = [
      'https://storage.example.com/signed/file1.png?token=abc123',
      'https://storage.example.com/signed/file2.jpg?token=def456',
    ]

    const mockStorageClient = {
      storage: {
        from: vi.fn(() => ({
          upload: vi.fn(async (path: string) => ({
            data: { Id: path, Key: path, path },
            error: null,
          })),
        })),
      },
    }

    createSupportStorageClientMock.mockReturnValue(mockStorageClient as any)

    mswServer.use(
      http.post('http://localhost:3000/api/generate-attachment-url', async ({ request }) => {
        const { filenames } = (await request.json()) as { filenames: string[] }
        const urls = filenames.map((_, index) => signedUrls[index] ?? '')
        return HttpResponse.json(urls)
      })
    )

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    addAPIMock({
      method: 'get',
      path: '/platform/auth/:ref/config',
      response: ({ params }) => {
        const { ref } = params as { ref: string }
        return HttpResponse.json({
          SITE_URL: `https://${ref}.example.com`,
          URI_ALLOW_LIST: `https://${ref}.example.com/auth`,
        } as any)
      },
    })

    let unmount: (() => void) | undefined
    try {
      const renderResult = renderSupportFormPage()
      unmount = renderResult.unmount

      await waitFor(
        () => {
          expect(getOrganizationSelector(screen)).toHaveTextContent('Organization 1')
          expect(getProjectSelector(screen)).toHaveTextContent('Project 1')
        },
        { timeout: 5_000 }
      )

      await selectCategoryOption(screen, 'Database unresponsive')
      await waitFor(() => {
        expect(getCategorySelector(screen)).toHaveTextContent('Database unresponsive')
      })

      await selectSeverityOption(screen, 'High')
      await waitFor(() => {
        expect(getSeveritySelector(screen)).toHaveTextContent('High')
      })

      const summaryField = getSummaryField(screen)
      await userEvent.clear(summaryField)
      await userEvent.paste('Query timeouts after maintenance')

      const messageField = getMessageField(screen)
      await userEvent.clear(messageField)
      await userEvent.paste('All queries timing out after scheduled maintenance window')

      const fileInput = getAttachmentFileInput()
      const firstFile = new File(['screenshot 1'], 'error-screenshot.png', { type: 'image/png' })
      const secondFile = new File(['screenshot 2'], 'logs-screenshot.jpg', { type: 'image/jpeg' })
      const removedFile = new File(['removed'], 'removed.png', { type: 'image/png' })
      await userEvent.upload(fileInput, [removedFile, firstFile])
      await waitFor(() => {
        expect(getAttachmentRemoveButtons(screen)).toHaveLength(2)
      })

      // Removing an attachment drops it from the list and releases its preview URL
      await userEvent.click(getAttachmentRemoveButtons(screen)[0])
      await waitFor(() => {
        expect(getAttachmentRemoveButtons(screen)).toHaveLength(1)
      })
      expect(revokeObjectURLMock).toHaveBeenCalled()

      await userEvent.upload(getAttachmentFileInput(), secondFile)
      await waitFor(() => {
        expect(getAttachmentRemoveButtons(screen)).toHaveLength(2)
      })

      const supportAccessToggle = screen.getByRole('switch', {
        name: /allow support access to your project/i,
      })
      expect(supportAccessToggle).toBeChecked()

      await userEvent.click(getSubmitButton(screen))

      await waitFor(() => {
        expect(submitSpy).toHaveBeenCalledTimes(1)
      })

      const payload = submitSpy.mock.calls[0]?.[0]
      expect(payload).toMatchObject({
        subject: 'Query timeouts after maintenance',
        category: 'Database_unresponsive',
        severity: 'High',
        projectRef: 'project-1',
        organizationSlug: 'org-1',
        library: '',
        affectedServices: '',
        allowSupportAccess: true,
        verified: true,
        tags: ['dashboard-support-form'],
        siteUrl: 'https://project-1.example.com',
        additionalRedirectUrls: 'https://project-1.example.com/auth',
        browserInformation: 'Chrome',
      })

      // Verify that attachment URLs are included in the message
      expect(payload.message).toContain('All queries timing out after scheduled maintenance window')
      expect(payload.message).toContain(signedUrls[0])
      expect(payload.message).toContain(signedUrls[1])

      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
      })
    } finally {
      unmount?.()
      url.createObjectURL = originalCreateObjectURL
      url.revokeObjectURL = originalRevokeObjectURL
      createSupportStorageClientMock.mockReset()
    }
  }, 10_000)

  test('can submit form with no organizations and no projects, skipping dashboard logs when toggled off', async () => {
    const submitSpy = vi.fn()

    addAPIMock({
      method: 'get',
      path: '/platform/organizations',
      response: [],
    })

    addAPIMock({
      method: 'get',
      path: '/platform/projects',
      response: { pagination: { count: 0, limit: 100, offset: 0 }, projects: [] },
    })

    addAPIMock({
      method: 'post',
      path: '/platform/feedback/send',
      response: async ({ request }) => {
        submitSpy(await request.json())
        return HttpResponse.json<SendFeedbackResponse>({ result: 'ok' })
      },
    })

    renderSupportFormPage()

    await waitFor(
      () => {
        expect(getOrganizationSelector(screen)).toHaveTextContent('No specific organization')
      },
      { timeout: 5_000 }
    )
    await waitFor(() => {
      expect(getProjectSelector(screen)).toHaveTextContent('No specific project')
    })

    await selectCategoryOption(screen, 'Dashboard bug')
    await waitFor(() => {
      expect(getCategorySelector(screen)).toHaveTextContent('Dashboard bug')
    })

    const dashboardLogToggle = await getDashboardLogsToggle(screen)
    expect(dashboardLogToggle).toBeChecked()
    await userEvent.click(dashboardLogToggle!)
    expect(dashboardLogToggle).not.toBeChecked()

    // Support access is per-project, so with no project selected the toggle shouldn't be offered
    expect(getSupportAccessToggle(screen, 'query')).not.toBeInTheDocument()

    await fillField(getSummaryField(screen), 'Cannot access my account')
    await fillField(getMessageField(screen), 'I need help accessing my Supabase account')

    await userEvent.click(getSubmitButton(screen))

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1)
    })

    const payload = submitSpy.mock.calls[0]?.[0]
    expect(payload).toMatchObject({
      subject: 'Cannot access my account',
      category: 'Dashboard_bug',
      library: '',
      affectedServices: '',
      allowSupportAccess: false,
      verified: true,
      tags: ['dashboard-support-form'],
      browserInformation: 'Chrome',
      dashboardStudioVersion: mockStudioVersion,
    })
    expect(payload.message).toBe('I need help accessing my Supabase account')
    expect(payload.dashboardLogs).toBeUndefined()
    expect(generateAttachmentUrlSpy).not.toHaveBeenCalled()

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /support request sent/i })).toBeInTheDocument()
    })
  }, 10_000)
})
