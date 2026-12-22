import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { afterEach, expect, test, vi } from 'vitest'

import { API_URL } from '@/lib/constants'
import { Route } from '@/routes/integrations/vercel/$slug/deploy-button/new-project'
import { mswServer } from '@/tests/lib/msw'
import { renderRoute } from '@/tests/lib/route-render'

vi.mock('@/components/interfaces/ProjectCreation/ProjectCreationForm', async () => {
  const { useQueryClient } = await import('@tanstack/react-query')
  const { integrationKeys } = await import('@/data/integrations/keys')

  return {
    ProjectCreationForm: ({ onCreateSuccess }: { onCreateSuccess: (ref: string) => void }) => {
      const queryClient = useQueryClient()
      return (
        <>
          <button tabIndex={0} onClick={() => onCreateSuccess('project-ref')}>
            Create project
          </button>
          <button
            tabIndex={0}
            onClick={() => {
              void queryClient.invalidateQueries({ queryKey: integrationKeys.integrationsList() })
              onCreateSuccess('project-ref')
            }}
          >
            Create project and refetch integrations
          </button>
        </>
      )
    },
  }
})

// Held on a fake timer so the test decides when the integrations refetch resolves. Far longer than
// the test runs, so `shouldAdvanceTime` never releases it on its own
const INTEGRATIONS_REFETCH_DELAY_MS = 60_000

afterEach(() => {
  vi.useRealTimers()
})

const ROUTE_ID = '/integrations/vercel/$slug/deploy-button/new-project'
const VERCEL_INTEGRATION = {
  id: 'vercel-org-integration-id',
  organization: { slug: 'acme' },
  integration: { name: 'Vercel' },
}
const GITHUB_INTEGRATION = {
  id: 'github-org-integration-id',
  organization: { slug: 'acme' },
  integration: { name: 'GitHub' },
}

test('shows a recoverable partial-success state without recreating the project', async () => {
  const user = userEvent.setup()
  let connectionRequests = 0

  mswServer.use(
    http.get(`${API_URL}/platform/integrations`, () => HttpResponse.json([VERCEL_INTEGRATION])),
    http.get(`${API_URL}/platform/integrations/vercel/projects/:id`, () =>
      HttpResponse.json({ projects: [] })
    ),
    http.get(`${API_URL}/platform/projects/:ref/settings`, () =>
      HttpResponse.json({ service_api_keys: [{ tags: 'anon' }] })
    ),
    http.post(`${API_URL}/platform/integrations/vercel/connections`, () => {
      connectionRequests += 1
      return connectionRequests === 1
        ? HttpResponse.json({ message: 'Connection request failed' }, { status: 500 })
        : HttpResponse.json({})
    })
  )

  await renderRoute(Route, {
    routeId: ROUTE_ID,
    url: '/integrations/vercel/acme/deploy-button/new-project?currentProjectId=vercel-project-id',
  })

  await user.click(await screen.findByRole('button', { name: 'Create project' }))

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Unable to connect to Vercel')
  expect(alert).toHaveTextContent(
    'Your Supabase project was still created. Error: Connection request failed'
  )
  expect(screen.getByRole('link', { name: 'Open project' })).toHaveAttribute(
    'href',
    '/project/project-ref'
  )

  await user.click(screen.getByRole('button', { name: 'Retry connection' }))

  expect(await screen.findByText('Project connected')).toBeInTheDocument()
  expect(connectionRequests).toBe(2)
  expect(screen.queryByRole('button', { name: 'Create project' })).not.toBeInTheDocument()
})

test('connects using the Vercel integration when the org has other integrations listed first', async () => {
  const user = userEvent.setup()
  let connectionBody: unknown

  mswServer.use(
    http.get(`${API_URL}/platform/integrations`, () =>
      HttpResponse.json([GITHUB_INTEGRATION, VERCEL_INTEGRATION])
    ),
    http.get(`${API_URL}/platform/integrations/vercel/projects/:id`, () =>
      HttpResponse.json({ projects: [] })
    ),
    http.get(`${API_URL}/platform/projects/:ref/settings`, () =>
      HttpResponse.json({ service_api_keys: [{ tags: 'anon' }] })
    ),
    http.post(`${API_URL}/platform/integrations/vercel/connections`, async ({ request }) => {
      connectionBody = await request.json()
      return HttpResponse.json({})
    })
  )

  await renderRoute(Route, {
    routeId: ROUTE_ID,
    url: '/integrations/vercel/acme/deploy-button/new-project?currentProjectId=vercel-project-id',
  })

  await user.click(await screen.findByRole('button', { name: 'Create project' }))

  expect(await screen.findByText('Project connected')).toBeInTheDocument()
  expect(connectionBody).toMatchObject({
    organization_integration_id: VERCEL_INTEGRATION.id,
  })
})

test('shows an error instead of the project form when the org has no Vercel integration', async () => {
  mswServer.use(
    http.get(`${API_URL}/platform/integrations`, () => HttpResponse.json([GITHUB_INTEGRATION]))
  )

  await renderRoute(Route, {
    routeId: ROUTE_ID,
    url: '/integrations/vercel/acme/deploy-button/new-project?currentProjectId=vercel-project-id',
  })

  expect(
    await screen.findByText('Vercel integration not found for this organization.', {
      exact: false,
    })
  ).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Create project' })).not.toBeInTheDocument()
})

test('shows an error instead of the project form when currentProjectId is missing', async () => {
  mswServer.use(
    http.get(`${API_URL}/platform/integrations`, () => HttpResponse.json([VERCEL_INTEGRATION])),
    http.get(`${API_URL}/platform/integrations/vercel/projects/:id`, () =>
      HttpResponse.json({ projects: [] })
    )
  )

  await renderRoute(Route, {
    routeId: ROUTE_ID,
    url: '/integrations/vercel/acme/deploy-button/new-project',
  })

  expect(
    await screen.findByText('Vercel project ID is missing from the request.', { exact: false })
  ).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Create project' })).not.toBeInTheDocument()
})

test('shows a recoverable error when the Vercel integration disappears after project creation', async () => {
  const user = userEvent.setup()
  let integrationsRequests = 0
  let connectionRequests = 0

  mswServer.use(
    http.get(`${API_URL}/platform/integrations`, () => {
      integrationsRequests += 1
      // Drop the Vercel integration on the refetch triggered by project creation only
      return HttpResponse.json(
        integrationsRequests === 2 ? [GITHUB_INTEGRATION] : [VERCEL_INTEGRATION]
      )
    }),
    http.get(`${API_URL}/platform/integrations/vercel/projects/:id`, () =>
      HttpResponse.json({ projects: [] })
    ),
    http.get(`${API_URL}/platform/projects/:ref/settings`, () =>
      HttpResponse.json({ service_api_keys: [] })
    ),
    http.post(`${API_URL}/platform/integrations/vercel/connections`, () => {
      connectionRequests += 1
      return HttpResponse.json({})
    })
  )

  await renderRoute(Route, {
    routeId: ROUTE_ID,
    url: '/integrations/vercel/acme/deploy-button/new-project?currentProjectId=vercel-project-id',
  })

  await user.click(
    await screen.findByRole('button', { name: 'Create project and refetch integrations' })
  )

  const alert = await screen.findByRole('alert')
  expect(alert).toHaveTextContent('Unable to connect to Vercel')
  expect(alert).toHaveTextContent('Vercel integration not found for this organization.')
  expect(screen.getByRole('link', { name: 'Open project' })).toHaveAttribute(
    'href',
    '/project/project-ref'
  )
  expect(screen.queryByText('Waiting for your project to be ready')).not.toBeInTheDocument()

  mswServer.use(
    http.get(`${API_URL}/platform/projects/:ref/settings`, () =>
      HttpResponse.json({ service_api_keys: [{ tags: 'anon' }] })
    )
  )
  await user.click(screen.getByRole('button', { name: 'Retry connection' }))

  expect(await screen.findByText('Project connected')).toBeInTheDocument()
  expect(connectionRequests).toBe(1)
})

test('clears a previous connection error when retrying after the Vercel integration disappears', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  let integrationsRequests = 0
  let connectionRequests = 0

  mswServer.use(
    http.get(`${API_URL}/platform/integrations`, async () => {
      integrationsRequests += 1
      if (integrationsRequests === 2) {
        await delay(INTEGRATIONS_REFETCH_DELAY_MS)
        return HttpResponse.json([GITHUB_INTEGRATION])
      }
      return HttpResponse.json([VERCEL_INTEGRATION])
    }),
    http.get(`${API_URL}/platform/integrations/vercel/projects/:id`, () =>
      HttpResponse.json({ projects: [] })
    ),
    http.get(`${API_URL}/platform/projects/:ref/settings`, () =>
      HttpResponse.json({ service_api_keys: [{ tags: 'anon' }] })
    ),
    http.post(`${API_URL}/platform/integrations/vercel/connections`, () => {
      connectionRequests += 1
      return connectionRequests === 1
        ? HttpResponse.json({ message: 'Connection request failed' }, { status: 500 })
        : HttpResponse.json({})
    })
  )

  await renderRoute(Route, {
    routeId: ROUTE_ID,
    url: '/integrations/vercel/acme/deploy-button/new-project?currentProjectId=vercel-project-id',
  })

  await user.click(
    await screen.findByRole('button', { name: 'Create project and refetch integrations' })
  )

  expect(await screen.findByRole('alert')).toHaveTextContent('Connection request failed')

  // Release the integrations refetch only once the connection failure is on screen
  await vi.advanceTimersByTimeAsync(INTEGRATIONS_REFETCH_DELAY_MS)

  expect(
    await screen.findByText('Vercel integration not found for this organization.', {
      exact: false,
    })
  ).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Retry connection' }))

  expect(await screen.findByText('Project connected')).toBeInTheDocument()
  expect(connectionRequests).toBe(2)
})
