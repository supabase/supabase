import { QueryClient } from '@tanstack/react-query'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { afterEach, expect, test, vi } from 'vitest'

import { PipelineCreationFlow } from './PipelineCreationFlow'
import { usePipelineCreationSourceAvailability } from './usePipelineCreationSourceAvailability'
import { projectKeys } from '@/data/projects/keys'
import type { Project } from '@/data/projects/project-detail-query'
import type { ReplicationCostEstimateData } from '@/data/replication/cost-estimate-query'
import { replicationKeys } from '@/data/replication/keys'
import { Route as PipelineCreationRoute } from '@/routes/project/$ref/database/pipelines/new'
import { PipelineRequestStatusProvider } from '@/state/replication-pipeline-request-status'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import {
  createPipelineProjectFixture,
  pipelineRegionsResponse,
} from '@/tests/lib/pipeline-fixtures'

vi.mock('@/components/layouts/Navigation/LayoutHeader/HomeIcon', () => ({
  HomeIcon: () => <a href="/organizations">Supabase home</a>,
}))
vi.mock('@/components/layouts/AppLayout/OrganizationDropdown', () => ({
  OrganizationDropdown: () => <span>Organization</span>,
}))
vi.mock('@/components/layouts/Navigation/NavigationBar/OrgSelector', () => ({
  OrgSelector: () => <span>Organization</span>,
}))
vi.mock('@/components/layouts/AppLayout/ProjectDropdown', () => ({
  ProjectDropdown: () => <span>Project</span>,
}))

mockAnimationsApi()

const readClusterId = (request: Request) => new URL(request.url).searchParams.get('cluster_id')

function SourceAvailabilityObserver() {
  usePipelineCreationSourceAvailability({ projectRef: 'default', enabled: true })
  return null
}

type BackendOptions = {
  databaseRegion: string
  existingSources: boolean
  /** Whether the database region has its own pipeline cluster (cluster 2) or falls back to the default. */
  hasRegionalCluster: boolean
  initialProjectFailure?: boolean
}

function mockBackend({
  databaseRegion,
  existingSources,
  hasRegionalCluster,
  initialProjectFailure = false,
}: BackendOptions) {
  addAPIMock({
    method: 'get',
    path: '/platform/replication/regions',
    response: () => pipelineRegionsResponse(),
  })
  let projectLookupFails = initialProjectFailure
  const projectResponse = Promise.withResolvers<void>()
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: async () => {
      await projectResponse.promise
      if (projectLookupFails) {
        return HttpResponse.json<APIErrorBody>(
          { message: 'Project details unavailable' },
          { status: 500 }
        )
      }
      return HttpResponse.json<components['schemas']['ProjectDetailResponse_Output']>(
        createPipelineProjectFixture(databaseRegion)
      )
    },
  })
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const defaultSourceResponse = Promise.withResolvers<void>()
  let sourceIsReady = existingSources
  const preparedClusters: (string | null)[] = []
  const validatedClusters: (string | null)[] = []
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: async ({ request }) => {
      const isDefault = readClusterId(request) === null
      if (existingSources && isDefault) await defaultSourceResponse.promise
      return HttpResponse.json<components['schemas']['SourcesResponse_Output']>({
        sources:
          sourceIsReady || (isDefault && hasRegionalCluster)
            ? [
                {
                  id: 1,
                  name: 'default',
                  tenant_id: 'default',
                  config: {
                    host: 'localhost',
                    port: 5432,
                    name: 'postgres',
                    username: 'postgres',
                  },
                },
              ]
            : [],
      })
    },
  })
  addAPIMock({
    method: 'post',
    path: '/platform/replication/:ref/tenants-sources',
    response: ({ request }) => {
      preparedClusters.push(readClusterId(request))
      if (preparedClusters.length === 1 && hasRegionalCluster) {
        return HttpResponse.json<APIErrorBody>({ message: 'Source unavailable' }, { status: 503 })
      }
      sourceIsReady = preparedClusters.length > 1
      return HttpResponse.json<components['schemas']['CreateTenantSourceResponse_Output']>({
        tenant_id: 'default',
        source_id: 1,
      })
    },
  })
  addAPIMock({
    method: 'post',
    path: '/platform/replication/:ref/destinations/validate',
    response: ({ request }) => {
      validatedClusters.push(readClusterId(request))
      return HttpResponse.json<components['schemas']['ValidateDestinationResponse_Output']>({
        validation_failures: [],
      })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/v2/:ref/sources/:source_id/publications',
    response: { publications: [{ name: 'analytics' }] },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/v2/:ref/sources/:source_id/publications/:publication_name',
    response: {
      name: 'analytics',
      config: {
        type: 'tables',
        tables: [],
        operations: ['insert'],
        publish_via_partition_root: false,
      },
      tables: [],
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources/:source_id/publications/:publication_name/cost-estimate',
    response: () =>
      HttpResponse.json<ReplicationCostEstimateData>({
        currency: 'usd',
        pipeline: { hourly_cost: 0.05, monthly_cost: 36.5 },
        streaming: { rate_per_gb: 3 },
        table_copy: { rate_per_gb: 0.6, total_bytes: 0, total_cost: 0, tables: [] },
      }),
  })

  return {
    queryClient,
    initialProjectFailure,
    existingSources,
    projectResponse,
    defaultSourceResponse,
    preparedClusters,
    validatedClusters,
    setProjectLookupFails: (value: boolean) => {
      projectLookupFails = value
    },
    markSourceReady: () => {
      sourceIsReady = true
    },
  }
}

type Backend = ReturnType<typeof mockBackend>

let activeBackend: Backend | undefined

afterEach(() => {
  // Unblock any request still waiting so a failed test cannot hang the next one.
  activeBackend?.projectResponse.resolve()
  activeBackend?.defaultSourceResponse.resolve()
  activeBackend = undefined
})

function renderFlow(backend: Backend, requestedCluster: string) {
  activeBackend = backend
  customRender(
    <PipelineRequestStatusProvider>
      {backend.existingSources && <SourceAvailabilityObserver />}
      <PipelineCreationFlow availableDestinations={['BigQuery']} onClose={vi.fn()} />
    </PipelineRequestStatusProvider>,
    {
      queryClient: backend.queryClient,
      initialUrl: `/project/default/database/pipelines/new?cluster_id=${requestedCluster}`,
      routeId: '/project/$ref/database/pipelines/new',
      searchValidator: PipelineCreationRoute.options.validateSearch,
    }
  )
}

const retryProjectLookup = async (backend: Backend) => {
  expect(await screen.findByText('Couldn’t load your database region')).toBeVisible()
  expect(screen.queryByRole('button', { name: 'Continue' })).not.toBeInTheDocument()
  expect(backend.preparedClusters).toEqual([])
  expect(backend.validatedClusters).toEqual([])
  const retry = screen.getByRole('button', { name: 'Retry' })
  await waitFor(() => expect(retry).toBeEnabled())
  backend.setProjectLookupFails(false)
  fireEvent.click(retry)
}

/** Waits for the region to be known, then moves from the destination step to the connection step. */
const openConnectionStep = async (backend: Backend) => {
  expect(await screen.findByLabelText('Loading destinations')).toBeVisible()
  const status = screen.getByRole('status', { name: 'Pipeline setup status' })
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
  expect(screen.queryByText('Pipeline region', { exact: true })).not.toBeInTheDocument()
  await act(async () => backend.projectResponse.resolve())
  if (backend.initialProjectFailure) await retryProjectLookup(backend)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled())
  // The live region must survive the loading state so assistive tech announces the change.
  expect(screen.getByRole('status', { name: 'Pipeline setup status' })).toBe(status)
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  expect(await screen.findByLabelText('Pipeline name')).toBeVisible()
}

const fillConnection = () => {
  const fields = {
    'Pipeline name': 'Warehouse',
    'Project ID': 'my-project',
    'Dataset ID': 'dataset',
    'Service account key': '{}',
  }
  for (const [name, value] of Object.entries(fields)) {
    fireEvent.change(screen.getByLabelText(name), { target: { value } })
  }
}

const continueFromConnection = async () => {
  const continueButton = screen.getByRole('button', { name: 'Continue' })
  await waitFor(() => expect(continueButton).toBeEnabled())
  fireEvent.click(continueButton)
  return continueButton
}

const continueToReview = async () => {
  fireEvent.click(await screen.findByText('Select publication'))
  fireEvent.click(await screen.findByText('analytics'))
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  return await screen.findByRole('region', { name: 'Connection review' })
}

test('keeps the automatic placement locked through a failed region preparation and retry', async () => {
  const backend = mockBackend({
    databaseRegion: 'eu-central-1',
    existingSources: false,
    hasRegionalCluster: true,
  })
  // The URL's cluster_id must not override the placement chosen from the database region.
  renderFlow(backend, '1')
  await openConnectionStep(backend)
  fillConnection()

  const continueButton = await continueFromConnection()
  expect(await screen.findByText('Couldn’t set up your pipeline in this region')).toBeVisible()
  expect(continueButton).toBeDisabled()
  expect(screen.getByText('Frankfurt')).toBeVisible()
  expect(backend.validatedClusters).toEqual([])

  // A late project change must not move the region after preparation has started.
  await act(async () => {
    backend.queryClient.setQueryData<Project>(projectKeys.detail('default'), (project) =>
      project ? { ...project, region: 'ap-southeast-1' } : project
    )
  })
  expect(screen.getByText('Frankfurt')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

  const review = await continueToReview()
  expect(within(review).getByText('Frankfurt')).toBeVisible()
  expect(
    within(review).getByText('Selected automatically based on your database region.')
  ).toBeVisible()
  expect(backend.preparedClusters).toEqual(['2', '2'])
  expect(backend.validatedClusters).toEqual(['2'])
})

test('falls back to the default region when the database region has no pipeline cluster', async () => {
  const backend = mockBackend({
    databaseRegion: 'eu-west-1',
    existingSources: false,
    hasRegionalCluster: false,
    initialProjectFailure: true,
  })
  renderFlow(backend, '2')
  await openConnectionStep(backend)
  fillConnection()

  await continueFromConnection()
  expect(await screen.findByText('Couldn’t set up your pipeline in this region')).toBeVisible()
  expect(screen.getByText('Singapore')).toBeVisible()
  expect(backend.validatedClusters).toEqual([])
  backend.markSourceReady()
  fireEvent.click(screen.getByRole('button', { name: 'Retry' }))

  const review = await continueToReview()
  expect(within(review).getByText('Singapore')).toBeVisible()
  expect(
    within(review).getByText(
      'Pipelines is not yet available in your database region (eu-west-1), so this pipeline uses Singapore.'
    )
  ).toBeVisible()
  // The default cluster is addressed without a cluster_id.
  expect(backend.preparedClusters).toEqual([null])
  expect(backend.validatedClusters).toEqual([null])
})

test('skips region preparation and keeps the form when a source already exists and the project lookup is retried', async () => {
  const backend = mockBackend({
    databaseRegion: 'eu-central-1',
    existingSources: true,
    hasRegionalCluster: true,
  })
  renderFlow(backend, '1')
  await openConnectionStep(backend)
  await act(async () => backend.defaultSourceResponse.resolve())
  await waitFor(() =>
    expect(backend.queryClient.getQueryState(replicationKeys.sources('default'))?.status).toBe(
      'success'
    )
  )
  fillConnection()

  backend.setProjectLookupFails(true)
  await act(async () =>
    backend.queryClient.resetQueries({ queryKey: projectKeys.detail('default') })
  )
  await retryProjectLookup(backend)
  expect(await screen.findByLabelText('Pipeline name')).toHaveValue('Warehouse')

  await continueFromConnection()
  const review = await continueToReview()
  expect(within(review).getByText('Frankfurt')).toBeVisible()
  expect(backend.preparedClusters).toEqual([])
  expect(backend.validatedClusters).toEqual(['2'])
})
