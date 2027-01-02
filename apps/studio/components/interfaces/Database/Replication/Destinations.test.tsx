import { QueryClient } from '@tanstack/react-query'
import { createRootRoute, createRoute, useSearch } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { components } from 'api-types'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { Destinations } from './Destinations'
import type { ReplicationClustersData } from '@/data/replication/clusters-query'
import { replicationKeys } from '@/data/replication/keys'
import { Route as PipelinesLayoutRoute } from '@/routes/project/$ref/database/pipelines'
import { Route as PipelinesIndexRoute } from '@/routes/project/$ref/database/pipelines/index'
import { PipelineRequestStatusProvider } from '@/state/replication-pipeline-request-status'
import { createTestRouter, customRender, CustomWrapper } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer, type APIErrorBody } from '@/tests/lib/msw'
import { FRANKFURT, pipelineRegionsResponse, SINGAPORE } from '@/tests/lib/pipeline-fixtures'

mockAnimationsApi()
const options = vi.hoisted(() => ({
  wizard: false,
  previewLoading: false,
  flagsLoaded: true,
  bigQueryEnabled: true,
  hasAccess: true,
  isLoading: false,
  failEnable: false,
  failRefresh: false,
}))
vi.mock('@/lib/constants', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/constants')>()),
  IS_PLATFORM: true,
}))
vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: 'default' }),
  useFeatureFlags: () => ({ hasLoaded: options.flagsLoaded }),
}))
vi.mock(
  '@/components/interfaces/App/FeaturePreview/FeaturePreviewContext',
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import('@/components/interfaces/App/FeaturePreview/FeaturePreviewContext')
    >()),
    usePipelineCreationPreview: () => ({
      isEnabled: options.wizard,
      isLoading: options.previewLoading,
    }),
  })
)
vi.mock('./useIsPipelinesEnabled', () => ({
  useIsPipelinesBigQueryEnabled: () => options.bigQueryEnabled,
  useIsPipelinesDuckLakeEnabled: () => false,
  useIsPipelinesSnowflakeEnabled: () => false,
  useIsPipelinesClickHouseEnabled: () => false,
}))
vi.mock('@/hooks/misc/useCheckEntitlements', () => ({
  useCheckEntitlements: () => ({ hasAccess: options.hasAccess, isLoading: options.isLoading }),
}))
vi.mock('./DestinationPanel/DestinationPanel', () => ({
  DestinationPanel: () => {
    const type = useSearch({
      strict: false,
      select: (search) => {
        const raw: unknown = search.destinationType
        return typeof raw === 'string' ? raw : null
      },
    })
    return type ? <h2>Creation sheet: {type}</h2> : null
  },
}))
const VIRGINIA = {
  cluster_id: '3',
  region_code: 'us-east-1',
  region_name: 'Virginia',
  accepts_new_pipelines: true,
}

const mockRegions = (regions = [SINGAPORE, FRANKFURT]) =>
  addAPIMock({
    method: 'get',
    path: '/platform/replication/regions',
    response: () => pipelineRegionsResponse(regions),
  })

const sourcesResponse = (enabled: boolean) =>
  HttpResponse.json<components['schemas']['SourcesResponse_Output']>({
    sources: enabled
      ? [
          {
            id: 42,
            name: 'default',
            tenant_id: 'tenant',
            config: { host: 'localhost', port: 5432, name: 'postgres', username: 'postgres' },
          },
        ]
      : [],
  })

let isEnabled = false
let enableGate: Promise<void> | undefined
beforeEach(() => {
  options.wizard = false
  options.previewLoading = false
  options.flagsLoaded = true
  isEnabled = false
  enableGate = undefined
  options.bigQueryEnabled = true
  options.hasAccess = true
  options.isLoading = false
  options.failRefresh = false
  options.failEnable = false
  mswServer.use(
    http.get('http://localhost:3000/api/enabled-features-overrides', () =>
      HttpResponse.json<{ disabled_features: string[] }>({ disabled_features: [] })
    )
  )
  mockRegions([SINGAPORE])
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () => HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 404 }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations',
    response: () =>
      HttpResponse.json<components['schemas']['DestinationsResponse_Output']>({ destinations: [] }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines',
    response: () =>
      HttpResponse.json<components['schemas']['PipelinesResponse_Output']>({ pipelines: [] }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: () =>
      options.failRefresh && isEnabled
        ? HttpResponse.json<APIErrorBody>(
            { message: 'replication API URL is not configured' },
            { status: 503 }
          )
        : sourcesResponse(isEnabled),
  })
  addAPIMock({
    method: 'post',
    path: '/platform/replication/:ref/tenants-sources',
    response: async () => {
      await enableGate
      if (options.failEnable) {
        options.failEnable = false
        return HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
      }
      isEnabled = true
      return HttpResponse.json<components['schemas']['CreateTenantSourceResponse_Output']>({
        source_id: 42,
        tenant_id: 'tenant',
      })
    },
  })
})
const listPath = '/project/default/database/pipelines'
const createListRouter = () => {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: 'project/$ref' })
  const pipelinesRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'database/pipelines',
    validateSearch: PipelinesLayoutRoute.options.validateSearch,
  })
  const pipelinesIndexRoute = createRoute({
    getParentRoute: () => pipelinesRoute,
    path: '/',
    validateSearch: PipelinesIndexRoute.options.validateSearch,
  })
  const pipelinesNewRoute = createRoute({
    getParentRoute: () => pipelinesRoute,
    path: 'new',
    component: () => null,
  })
  const splatRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '$',
    component: () => null,
  })
  const routeTree = rootRoute.addChildren([
    projectRoute.addChildren([
      pipelinesRoute.addChildren([pipelinesIndexRoute, pipelinesNewRoute]),
    ]),
    splatRoute,
  ])
  return createTestRouter(listPath, routeTree)
}
const mountList = (router: ReturnType<typeof createListRouter>) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, retryDelay: 0 } },
  })
  const view = customRender(<Destinations />, {
    wrapper: ({ children }) => (
      <CustomWrapper queryClient={queryClient} router={router}>
        <PipelineRequestStatusProvider>{children}</PipelineRequestStatusProvider>
      </CustomWrapper>
    ),
  })
  return { ...view, router, queryClient }
}
const renderList = async (waitForSources = true) => {
  const router = createListRouter()
  await router.load()
  const view = mountList(router)
  if (waitForSources) await screen.findByRole('heading', { name: 'Add a pipeline' })
  else await screen.findAllByRole('button', { name: 'Add pipeline' })
  if (waitForSources)
    await waitFor(() =>
      expect(view.queryClient.getQueryState(replicationKeys.sources('default'))?.status).toBe(
        'success'
      )
    )
  return view
}
const addPipeline = () =>
  fireEvent.click(screen.getAllByRole('button', { name: 'Add pipeline' })[0])
test.each([true, false, 'retry', 'refresh error'])(
  'opens creation after enabling when needed (enabled: %s)',
  async (enabled) => {
    isEnabled = enabled === true
    options.failEnable = enabled === 'retry'
    const view = await renderList()
    options.failRefresh = enabled === 'refresh error'
    options.isLoading = enabled !== true
    options.hasAccess = !options.isLoading
    addPipeline()
    if (enabled !== true) {
      expect(screen.getByText('Checking Pipelines access…')).toBeInTheDocument()
      expect(screen.queryByText('Pipelines requires the Pro plan.')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Enable' })).toBeDisabled()
      options.isLoading = false
      options.hasAccess = true
      view.rerender(<Destinations />)
      fireEvent.click(screen.getByRole('button', { name: 'Enable' }))
      if (enabled === 'retry') {
        await waitFor(() => expect(options.failEnable).toBe(false))
        await waitFor(() => expect(screen.getByRole('button', { name: 'Enable' })).toBeEnabled())
        expect(screen.queryByRole('heading', { name: /Creation sheet/ })).not.toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: 'Enable' }))
      }
    }
    if (enabled === 'refresh error') {
      await screen.findByRole('button', { name: 'Retry' })
      expect(screen.queryByRole('heading', { name: /Creation sheet/ })).not.toBeInTheDocument()
      options.failRefresh = false
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
      await waitFor(() =>
        expect(screen.getAllByRole('button', { name: 'Add pipeline' })[0]).not.toHaveAttribute(
          'aria-disabled',
          'true'
        )
      )
      addPipeline()
    }
    await screen.findByRole('heading', { name: 'Creation sheet: BigQuery' })
  }
)
test('dismissal during enablement prevents a late response opening creation', async () => {
  let finish: (() => void) | undefined
  enableGate = new Promise<void>((resolve) => {
    finish = resolve
  })
  await renderList()
  addPipeline()
  fireEvent.click(await screen.findByRole('button', { name: 'Enable' }))
  fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  finish?.()
  fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions' }), {
    button: 0,
    ctrlKey: false,
  })
  expect(await screen.findByRole('menuitem', { name: 'Disable Pipelines' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /Creation sheet/ })).not.toBeInTheDocument()
})
test('creation defaults to BigQuery when destination flags are disabled', async () => {
  options.bigQueryEnabled = false
  isEnabled = true
  await renderList()
  addPipeline()
  await screen.findByRole('heading', { name: 'Creation sheet: BigQuery' })
})
test.each(['loading', 'error'])('blocks creation when source status is %s', async (state) => {
  let finish: (() => void) | undefined
  let hasFailed = false
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: async () => {
      if (state === 'loading')
        await new Promise<void>((resolve) => {
          finish = resolve
        })
      if (state === 'error' && !hasFailed) {
        hasFailed = true
        return HttpResponse.json<APIErrorBody>(
          { message: 'replication API URL is not configured' },
          { status: 503 }
        )
      }
      return sourcesResponse(false)
    },
  })
  await renderList(false)
  if (state === 'error') {
    await screen.findByRole('button', { name: 'Retry' })
    const button = screen.getAllByRole('button', { name: 'Add pipeline' })[0]
    expect(button).toHaveAttribute('aria-disabled', 'true')
    fireEvent.focus(button)
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Replication unavailable locally')
  } else {
    expect(screen.getAllByRole('button', { name: 'Add pipeline' })[0]).toBeDisabled()
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  }
  addPipeline()
  fireEvent.keyDown(document, { key: 'N', shiftKey: true })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /Creation sheet/ })).not.toBeInTheDocument()
  if (state === 'error') fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))
  else {
    await waitFor(() => expect(finish).toBeDefined())
    finish?.()
  }
  await waitFor(() =>
    expect(screen.getAllByRole('button', { name: 'Add pipeline' })[0]).toBeEnabled()
  )
  addPipeline()
  expect(await screen.findByRole('dialog')).toHaveTextContent('Enable Pipelines')
})

test('renders both wizard entry controls as links', async () => {
  options.wizard = true
  isEnabled = true
  const { router } = await renderList(true)
  const links = screen.getAllByRole('link', { name: 'Add pipeline' })
  expect(links).toHaveLength(2)
  links.forEach((link) => expect(link).toHaveAttribute('href', `${listPath}/new`))
  fireEvent.click(links[0], { ctrlKey: true })
  expect(router.history.location.href).toBe(listPath)
})
test('opens the wizard from the combined list with the shortcut', async () => {
  options.wizard = true
  isEnabled = true
  const { router } = await renderList(true)
  fireEvent.keyDown(document, { key: 'N', shiftKey: true })
  await waitFor(() => expect(router.history.location.href).toBe(`${listPath}/new`))
})
test('enables Pipelines before opening the wizard', async () => {
  options.wizard = true
  const { router } = await renderList()
  addPipeline()
  expect(router.history.location.href).toBe(listPath)
  fireEvent.click(await screen.findByRole('button', { name: 'Enable' }))
  await waitFor(() => expect(router.history.location.href).toBe(`${listPath}/new`))
})
test.each(['previewLoading', 'flagsLoaded'] as const)(
  'waits for %s before choosing a creation flow',
  async (gate) => {
    options.previewLoading = gate === 'previewLoading'
    options.flagsLoaded = gate !== 'flagsLoaded'
    isEnabled = true
    const view = await renderList()
    expect(screen.getAllByRole('button', { name: 'Add pipeline' })[0]).toBeDisabled()
    addPipeline()
    fireEvent.keyDown(document, { key: 'N', shiftKey: true })
    expect(view.router.history.location.href).toBe(listPath)
    expect(screen.queryByRole('heading', { name: /Creation sheet/ })).not.toBeInTheDocument()
    options.previewLoading = false
    options.flagsLoaded = true
    options.wizard = true
    view.rerender(<Destinations />)
    fireEvent.keyDown(document, { key: 'N', shiftKey: true })
    await waitFor(() => expect(view.router.history.location.href).toBe(`${listPath}/new`))
  }
)

test('keeps request-access creation in the sheet when no wizard destination is available', async () => {
  options.wizard = true
  options.bigQueryEnabled = false
  isEnabled = true
  const { router } = await renderList()
  addPipeline()
  expect(
    await screen.findByRole('heading', { name: 'Creation sheet: BigQuery' })
  ).toBeInTheDocument()
  expect(router.history.location.pathname).toBe(listPath)
  expect(router.history.location.href).toBe(`${listPath}?destinationType=BigQuery`)
})

describe('regions', () => {
  const clusterOf = (request: Request) =>
    new URL(request.url).searchParams.get('cluster_id') ?? 'omitted'
  const regionNames: Record<string, string> = { '2': 'Frankfurt', '3': 'Sydney', '4': 'Virginia' }
  const regionName = (cluster: string) => regionNames[cluster] ?? 'Singapore'

  const regionDestination = (cluster: string) => ({
    id: 1,
    name: `${regionName(cluster)} sync`,
    tenant_id: 'tenant',
    config: { big_query: { project_id: 'project', dataset_id: 'dataset' } },
  })

  const mockRegionResources = ({
    failingClusters = new Set<string>(),
    pendingFrankfurt,
    frankfurtResponse,
    hasDestinations = true,
  }: {
    failingClusters?: Set<string>
    pendingFrankfurt?: Promise<void>
    frankfurtResponse?: Promise<Response>
    hasDestinations?: boolean
  } = {}) => {
    const statusRequests: string[] = []
    isEnabled = true
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/destinations',
      response: async ({ request }) => {
        const cluster = clusterOf(request)
        if (cluster === '2') await pendingFrankfurt
        if (failingClusters.has(cluster))
          return HttpResponse.json<APIErrorBody>(
            { message: 'Cluster unavailable' },
            { status: 503 }
          )
        if (cluster === '2' && frankfurtResponse) return frankfurtResponse
        return HttpResponse.json<components['schemas']['DestinationsResponse_Output']>({
          destinations: hasDestinations ? [regionDestination(cluster)] : [],
        })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/destinations/:destination_id',
      response: ({ request }) =>
        HttpResponse.json<components['schemas']['DestinationResponse_Output']>(
          regionDestination(clusterOf(request))
        ),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines',
      response: ({ request }) => {
        const cluster = clusterOf(request)
        return HttpResponse.json<components['schemas']['PipelinesResponse_Output']>({
          pipelines: [
            {
              id: cluster === '2' ? 'frankfurtpipeline' : '42',
              cluster_id: cluster === '2' ? '2' : '1',
              tenant_id: 'tenant',
              source_id: 42,
              source_name: 'default',
              destination_id: 1,
              destination_name: `${regionName(cluster)} sync`,
              replicator_id: 1,
              lifecycle_state: 'ready',
              config: { publication_name: 'publication' },
            },
          ],
        })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
      response: ({ request, params }) => {
        statusRequests.push(`${params.pipeline_id}:${clusterOf(request)}`)
        return HttpResponse.json<components['schemas']['PipelineStatusResponse_Output']>({
          pipeline_id: String(params.pipeline_id),
          status: { name: clusterOf(request) === '2' ? 'started' : 'failed' },
        })
      },
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/replication-status',
      response: ({ params }) =>
        HttpResponse.json<components['schemas']['PipelineReplicationStatusResponse_Output']>({
          pipeline_id: String(params.pipeline_id),
          table_statuses: [],
        }),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/version',
      response: ({ params }) =>
        HttpResponse.json<components['schemas']['PipelineVersionResponse_Output']>({
          pipeline_id: String(params.pipeline_id),
          version: { id: 1, name: 'v1' },
        }),
    })
    return { statusRequests }
  }

  const renderRegions = () => mountList(createListRouter())

  test('opens the sheet when only a non-default region has a source', async () => {
    mockRegions()
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: ({ request }) => sourcesResponse(clusterOf(request) === '2'),
    })
    const { queryClient } = renderRegions()

    await waitFor(() =>
      expect(
        queryClient.getQueryState(replicationKeys.sources('default', FRANKFURT.cluster_id))?.status
      ).toBe('success')
    )

    const [addPipeline] = await screen.findAllByRole('button', { name: 'Add pipeline' })
    await waitFor(() => expect(addPipeline).toBeEnabled())
    fireEvent.click(addPipeline)
    expect(await screen.findByRole('heading', { name: 'Creation sheet: BigQuery' })).toBeVisible()
  })

  test('opens the wizard directly when only a non-default region has a source', async () => {
    options.wizard = true
    mockRegions()
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: ({ request }) => sourcesResponse(clusterOf(request) === '2'),
    })
    renderRegions()

    const links = await screen.findAllByRole('link', { name: 'Add pipeline' })
    for (const link of links) {
      expect(link).toHaveAttribute('href', `${listPath}/new`)
    }
  })

  test('shows the pipeline region for a single region without cluster_id', async () => {
    const { statusRequests } = mockRegionResources()
    renderRegions()

    const row = (await screen.findByText('Singapore sync')).closest('tr')
    expect(within(row!).getByRole('cell', { name: 'Singapore' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Region' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Publication' })).not.toBeInTheDocument()
    await waitFor(() => expect(statusRequests).toContain('42:omitted'))
    expect(statusRequests.every((request) => request.endsWith(':omitted'))).toBe(true)
  })

  test('shows each pipeline region and routes each pipeline to its cluster', async () => {
    mockRegions()
    const { statusRequests } = mockRegionResources()
    renderRegions()

    const singapore = (await screen.findByText('Singapore sync')).closest('tr')
    const frankfurt = (await screen.findByText('Frankfurt sync')).closest('tr')
    expect(within(singapore!).getByRole('cell', { name: 'Singapore' })).toBeInTheDocument()
    expect(within(frankfurt!).getByRole('cell', { name: 'Frankfurt' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Region' })).toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Publication' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('row').slice(1)).toEqual([frankfurt, singapore])
    await waitFor(() =>
      expect(statusRequests).toEqual(expect.arrayContaining(['42:omitted', 'frankfurtpipeline:2']))
    )
    expect(statusRequests).not.toContain('frankfurtpipeline:omitted')
    expect(statusRequests).not.toContain('42:1')

    fireEvent.pointerDown(within(frankfurt!).getByRole('button', { name: 'Pipeline options' }), {
      button: 0,
      ctrlKey: false,
    })
    expect(await screen.findByRole('menuitem', { name: 'View details' })).toHaveAttribute(
      'href',
      '/project/default/database/pipelines/frankfurtpipeline?cluster_id=2'
    )
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    fireEvent.pointerDown(within(singapore!).getByRole('button', { name: 'Pipeline options' }), {
      button: 0,
      ctrlKey: false,
    })
    await waitFor(() =>
      expect(screen.getByRole('menuitem', { name: 'View details' })).toHaveAttribute(
        'href',
        '/project/default/database/pipelines/42'
      )
    )
  })

  test('sorts and filters pipelines across regions', async () => {
    mockRegions()
    mockRegionResources()
    renderRegions()

    await screen.findByText('Failed')
    await screen.findByText('Running')
    const singapore = screen.getByRole('row', { name: /Singapore sync/ })
    const frankfurt = screen.getByRole('row', { name: /Frankfurt sync/ })
    fireEvent.click(
      within(screen.getByRole('columnheader', { name: 'Status' })).getByRole('button')
    )
    expect(screen.getAllByRole('row').slice(1)).toEqual([singapore, frankfurt])

    fireEvent.change(screen.getByPlaceholderText('Search pipelines'), {
      target: { value: 'FRANKFURT' },
    })
    await waitFor(() => expect(screen.getAllByRole('row').slice(1)).toEqual([frankfurt]))
    expect(screen.queryByRole('row', { name: /Singapore sync/ })).not.toBeInTheDocument()
  })

  test('shows loaded pipelines while another region is loading', async () => {
    mockRegions()
    let finishFrankfurt = () => {}
    const pendingFrankfurt = new Promise<void>((resolve) => {
      finishFrankfurt = resolve
    })
    mockRegionResources({ pendingFrankfurt })
    renderRegions()

    expect(await screen.findByText('Singapore sync')).toBeInTheDocument()
    expect(screen.getByText('Loading pipelines')).toBeInTheDocument()
    finishFrankfurt()
    expect(await screen.findByText('Frankfurt sync')).toBeInTheDocument()
    expect(screen.queryByText('Loading pipelines')).not.toBeInTheDocument()
  })

  test('keeps loading when an empty region finishes before another region', async () => {
    mockRegions()
    let finishRegion = () => {}
    const pendingRegion = new Promise<void>((resolve) => {
      finishRegion = resolve
    })
    mockRegionResources({ pendingFrankfurt: pendingRegion, hasDestinations: false })
    renderRegions()

    await waitFor(() => expect(screen.getByRole('button', { name: 'Add pipeline' })).toBeEnabled())
    expect(screen.getByRole('status')).toHaveTextContent('Loading pipelines')
    expect(screen.queryByRole('heading', { name: 'Add a pipeline' })).not.toBeInTheDocument()
    finishRegion()
    expect(await screen.findByRole('heading', { name: 'Add a pipeline' })).toBeInTheDocument()
  })

  test('keeps other regions visible and retries a failed region', async () => {
    mockRegions()
    const failingClusters = new Set(['2'])
    mockRegionResources({ failingClusters })
    renderRegions()

    expect(await screen.findByText('Singapore sync')).toBeInTheDocument()
    expect(await screen.findByText('Could not load results from Frankfurt')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Any pipelines in this region are missing from this view. Pipelines from other regions are still shown.'
      )
    ).toBeInTheDocument()

    expect(screen.queryByRole('heading', { name: 'Add a pipeline' })).not.toBeInTheDocument()
    failingClusters.clear()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Frankfurt sync')).toBeInTheDocument()
    expect(screen.getByText('Singapore sync')).toBeInTheDocument()
    expect(screen.queryByText('Could not load results from Frankfurt')).not.toBeInTheDocument()
  })

  test('announces loading once and shows one warning for several unavailable regions', async () => {
    mockRegions([
      SINGAPORE,
      FRANKFURT,
      {
        cluster_id: '3',
        region_code: 'ap-southeast-2',
        region_name: 'Sydney',
        accepts_new_pipelines: true,
      },
      {
        cluster_id: '4',
        region_code: 'us-east-1',
        region_name: 'Virginia',
        accepts_new_pipelines: true,
      },
    ])
    mockRegionResources()
    const pending = Promise.withResolvers<void>()
    let unavailable = true
    const requests: string[] = []
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/destinations',
      response: async ({ request }) => {
        const cluster = clusterOf(request)
        requests.push(cluster)
        if (cluster !== 'omitted') {
          await pending.promise
          if (unavailable)
            return HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
        }
        return HttpResponse.json<components['schemas']['DestinationsResponse_Output']>({
          destinations: [regionDestination(cluster)],
        })
      },
    })
    renderRegions()
    try {
      await screen.findByText('Singapore sync')
      expect(screen.getAllByText('Loading pipelines')).toHaveLength(1)
    } finally {
      pending.resolve()
    }
    await screen.findByText('Could not load results from some regions')
    expect(screen.queryByText('Error: Unavailable')).not.toBeInTheDocument()
    expect(screen.getAllByText(': Unavailable')).toHaveLength(3)
    expect(screen.queryByText('Loading pipelines')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1)
    const defaultRequests = requests.filter((cluster) => cluster === 'omitted').length
    unavailable = false
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    for (const region of ['Frankfurt', 'Sydney', 'Virginia']) {
      expect(await screen.findByText(`${region} sync`)).toBeInTheDocument()
    }
    expect(screen.getByText('Singapore sync')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByText('Could not load results from some regions')).not.toBeInTheDocument()
    )
    expect(requests.filter((cluster) => cluster === 'omitted')).toHaveLength(defaultRequests)
  })

  test('combines discovery, source and regional failures behind one retry action', async () => {
    let unavailable = true
    mockRegionResources({ hasDestinations: false })
    for (const path of [
      '/platform/replication/regions',
      '/platform/replication/:ref/sources',
      '/platform/replication/:ref/destinations',
    ] as const) {
      addAPIMock({
        method: 'get',
        path,
        response: () => {
          if (unavailable)
            return HttpResponse.json<APIErrorBody>(
              { message: 'Service unavailable' },
              { status: 503 }
            )
          if (path.endsWith('/regions'))
            return HttpResponse.json<ReplicationClustersData>({
              default_cluster_id: '1',
              regions: [],
            })
          if (path.endsWith('/sources'))
            return HttpResponse.json<components['schemas']['SourcesResponse_Output']>({
              sources: [],
            })
          return HttpResponse.json<components['schemas']['DestinationsResponse_Output']>({
            destinations: [],
          })
        },
      })
    }
    renderRegions()
    await screen.findByText('Could not load pipeline information')
    await screen.findByText(
      'The region list, setup details, and results from the default region are unavailable.'
    )
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1)
    unavailable = false
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
    )
  })

  test.each(['omitted', '2'])(
    'reports a source failure in cluster %s as setup information and retries only that request',
    async (failedCluster) => {
      mockRegions()
      mockRegionResources()
      const requests: string[] = []
      let unavailable = true
      addAPIMock({
        method: 'get',
        path: '/platform/replication/:ref/sources',
        response: ({ request }) => {
          const cluster = clusterOf(request)
          requests.push(cluster)
          if (cluster === failedCluster && unavailable)
            return HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
          return sourcesResponse(true)
        },
      })
      renderRegions()
      await screen.findByText('Singapore sync')
      await screen.findByText('Frankfurt sync')
      const description =
        failedCluster === 'omitted'
          ? 'Setup details are unavailable.'
          : 'Setup details for Frankfurt are unavailable.'
      expect(await screen.findByText(description)).toBeInTheDocument()
      expect(screen.queryByText(/Any pipelines.*missing from this view/)).not.toBeInTheDocument()
      expect(screen.queryByText(/Could not load results/)).not.toBeInTheDocument()
      const successfulRequests = requests.filter((cluster) => cluster !== failedCluster).length
      unavailable = false
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
      await waitFor(() => expect(screen.queryByText(description)).not.toBeInTheDocument())
      expect(requests.filter((cluster) => cluster !== failedCluster)).toHaveLength(
        successfulRequests
      )
      expect(screen.getByText('Singapore sync')).toBeInTheDocument()
      expect(screen.getByText('Frankfurt sync')).toBeInTheDocument()
    }
  )

  test.each(['regions', 'sources'])(
    'does not claim the project is empty when %s fails without pipeline rows',
    async (resource) => {
      mockRegions()
      mockRegionResources({ hasDestinations: false })
      let unavailable = true
      addAPIMock({
        method: 'get',
        path:
          resource === 'regions'
            ? '/platform/replication/regions'
            : '/platform/replication/:ref/sources',
        response: () => {
          if (unavailable)
            return HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
          if (resource === 'regions')
            return HttpResponse.json<ReplicationClustersData>({
              default_cluster_id: '1',
              regions: [],
            })
          return sourcesResponse(true)
        },
      })
      renderRegions()
      await screen.findByText('Could not load pipeline information')
      expect(screen.queryByRole('heading', { name: 'Add a pipeline' })).not.toBeInTheDocument()
      unavailable = false
      fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
      expect(await screen.findByRole('heading', { name: 'Add a pipeline' })).toBeInTheDocument()
    }
  )

  test('shows regional errors instead of the empty state when all regions fail', async () => {
    mockRegions()
    mockRegionResources({ failingClusters: new Set(['omitted', '2']) })
    renderRegions()

    expect(await screen.findByText('Could not load results from some regions')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Retry' })).toHaveLength(1)
    expect(
      screen.getByText('Any pipelines in the following regions are missing from this view:')
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('listitem')
        .some((item) => item.textContent === 'Singapore: Cluster unavailable')
    ).toBe(true)
    expect(
      screen
        .getAllByRole('listitem')
        .some((item) => item.textContent === 'Frankfurt: Cluster unavailable')
    ).toBe(true)
    expect(screen.queryByRole('heading', { name: 'Add a pipeline' })).not.toBeInTheDocument()
  })

  test('keeps loaded rows visible while another region loads or fails', async () => {
    mockRegions()
    const frankfurt = Promise.withResolvers<Response>()
    mockRegionResources({ frankfurtResponse: frankfurt.promise })
    renderRegions()
    try {
      expect(await screen.findByText('Singapore sync')).toBeInTheDocument()
    } finally {
      frankfurt.resolve(
        HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 })
      )
    }
    await screen.findByText('Could not load results from Frankfurt')
    expect(screen.getByText('Singapore sync')).toBeInTheDocument()
  })

  const mockRegionalDisable = (activeClusters = ['omitted', '2']) => {
    const enabledClusters = new Set(activeClusters)
    const requests: string[] = []
    const failingClusters = new Set<string>()
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: ({ request }) => sourcesResponse(enabledClusters.has(clusterOf(request))),
    })
    addAPIMock({
      method: 'delete',
      path: '/platform/replication/:ref/tenants',
      response: ({ request }) => {
        const cluster = clusterOf(request)
        requests.push(cluster)
        if (failingClusters.has(cluster))
          return HttpResponse.json<APIErrorBody>(
            { message: 'Cluster unavailable' },
            { status: 503 }
          )
        enabledClusters.delete(cluster)
        return HttpResponse.json<Record<string, never>>({}, { status: 200 })
      },
    })

    return { requests, failingClusters }
  }

  const openDisableDialog = async () => {
    await screen.findByRole('heading', { name: 'Add a pipeline' })
    fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions' }), {
      button: 0,
      ctrlKey: false,
    })
    const menuItem = await screen.findByRole('menuitem', { name: 'Disable Pipelines' })
    expect(menuItem).not.toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(menuItem)

    return await screen.findByRole('alertdialog', { name: 'Disable Pipelines' })
  }

  test('disables Pipelines in each region with a project source', async () => {
    mockRegions([SINGAPORE, FRANKFURT, VIRGINIA])
    const { requests } = mockRegionalDisable()
    renderRegions()

    const dialog = await openDisableDialog()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Disable Pipelines' }))

    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    expect(requests).toEqual(['omitted', '2'])
  })

  test('names a single failed region and retries only that region', async () => {
    mockRegions()
    const { requests, failingClusters } = mockRegionalDisable()
    failingClusters.add('2')
    renderRegions()

    const dialog = await openDisableDialog()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Disable Pipelines' }))

    expect(
      await within(dialog).findByText('Could not disable Pipelines in Frankfurt')
    ).toBeInTheDocument()
    expect(within(dialog).getByText('Pipelines was disabled in the other regions.')).toBeVisible()
    expect(within(dialog).getByText('Error: Cluster unavailable')).toBeVisible()
    expect(
      within(dialog).queryByText('Retry to finish disabling Pipelines in the remaining regions.')
    ).not.toBeInTheDocument()
    expect(requests).toEqual(['omitted', '2'])

    failingClusters.clear()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Retry' }))

    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    expect(requests).toEqual(['omitted', '2', '2'])
  })

  test('lists multiple failed regions and updates the failure after each retry', async () => {
    mockRegions([SINGAPORE, FRANKFURT, VIRGINIA])
    const { requests, failingClusters } = mockRegionalDisable(['omitted', '2', '3'])
    failingClusters.add('2')
    failingClusters.add('3')
    renderRegions()

    const dialog = await openDisableDialog()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Disable Pipelines' }))

    await within(dialog).findByText('Could not disable Pipelines in some regions')
    expect(within(dialog).getByText('Pipelines remains enabled in:')).toBeVisible()
    expect(within(dialog).queryByText('Error: Cluster unavailable')).not.toBeInTheDocument()
    const failedRegions = within(dialog).getAllByRole('listitem')
    expect(failedRegions.map((item) => item.textContent)).toEqual([
      'Frankfurt: Cluster unavailable',
      'Virginia: Cluster unavailable',
    ])
    expect(within(dialog).getByText('Pipelines was disabled in the other regions.')).toBeVisible()
    expect(requests).toEqual(['omitted', '2', '3'])

    failingClusters.delete('3')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Retry' }))

    await within(dialog).findByText('Could not disable Pipelines in Frankfurt')
    expect(within(dialog).queryByText('Virginia')).not.toBeInTheDocument()
    expect(requests).toEqual(['omitted', '2', '3', '2', '3'])

    fireEvent.click(within(dialog).getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(requests).toEqual(['omitted', '2', '3', '2', '3', '2']))
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Retry' })).toBeEnabled())
    expect(within(dialog).getByText('Pipelines was disabled in the other regions.')).toBeVisible()
  })

  test('does not report partial success when every regional disable request fails', async () => {
    mockRegions()
    const { failingClusters } = mockRegionalDisable()
    failingClusters.add('omitted')
    failingClusters.add('2')
    renderRegions()

    const dialog = await openDisableDialog()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Disable Pipelines' }))

    await within(dialog).findByText('Could not disable Pipelines in some regions')
    const failedRegions = within(dialog).getAllByRole('listitem')
    expect(failedRegions.map((item) => item.textContent)).toEqual([
      'Singapore: Cluster unavailable',
      'Frankfurt: Cluster unavailable',
    ])
    expect(
      within(dialog).queryByText('Pipelines was disabled in the other regions.')
    ).not.toBeInTheDocument()
  })

  test('keeps disablement unavailable until region discovery succeeds', async () => {
    let canDiscoverRegions = false
    addAPIMock({
      method: 'get',
      path: '/platform/replication/regions',
      response: () =>
        canDiscoverRegions
          ? pipelineRegionsResponse([SINGAPORE, FRANKFURT])
          : HttpResponse.json<APIErrorBody>({ message: 'Regions unavailable' }, { status: 503 }),
    })
    const { requests } = mockRegionalDisable()
    renderRegions()

    expect(await screen.findByText('Could not load pipeline information')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Add a pipeline' })).not.toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions' }), {
      button: 0,
      ctrlKey: false,
    })
    expect(await screen.findByRole('menuitem', { name: /Disable Pipelines/ })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    expect(requests).toEqual([])

    canDiscoverRegions = true
    fireEvent.click(await screen.findByRole('button', { name: 'Retry' }))
    expect(await openDisableDialog()).toBeInTheDocument()
  })

  test('retries failed non-default source reads before allowing disablement', async () => {
    mockRegions()
    isEnabled = true
    let canReadSource = false
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: ({ request }) =>
        clusterOf(request) === '2' && !canReadSource
          ? HttpResponse.json<APIErrorBody>({ message: 'Cluster unavailable' }, { status: 503 })
          : sourcesResponse(true),
    })
    renderRegions()

    expect(
      await screen.findByText('Setup details for Frankfurt are unavailable.')
    ).toBeInTheDocument()

    canReadSource = true
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await openDisableDialog()).toBeInTheDocument()
  })
  test('blocks an open disable dialog when a pipeline appears', async () => {
    mockRegions([SINGAPORE])
    isEnabled = true
    const { queryClient } = renderRegions()
    await screen.findByRole('heading', { name: 'Add a pipeline' })
    fireEvent.pointerDown(screen.getByRole('button', { name: 'More actions' }), {
      button: 0,
      ctrlKey: false,
    })
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Disable Pipelines' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Disable Pipelines' })
    expect(within(dialog).getByRole('button', { name: 'Disable Pipelines' })).toBeEnabled()
    mockRegionResources()
    await act(() =>
      queryClient.invalidateQueries({ queryKey: replicationKeys.pipelines('default') })
    )
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Disable Pipelines' })).toBeDisabled()
    )
    expect(
      within(dialog).getByText('Delete all pipelines before disabling Pipelines')
    ).toBeVisible()
    expect(within(dialog).queryByText('Unable to verify every region')).not.toBeInTheDocument()
  })

  test('keeps verification copy when regional checks fail in an open disable dialog', async () => {
    mockRegions([SINGAPORE])
    isEnabled = true
    const { queryClient } = renderRegions()
    const dialog = await openDisableDialog()
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/sources',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 503 }),
    })
    await act(() => queryClient.invalidateQueries({ queryKey: replicationKeys.sources('default') }))
    expect(await within(dialog).findByText('Unable to verify every region')).toBeVisible()
    expect(within(dialog).getByRole('button', { name: 'Disable Pipelines' })).toBeDisabled()
    expect(
      within(dialog).queryByText('Delete all pipelines before disabling Pipelines')
    ).not.toBeInTheDocument()
  })
})

test('sorts populated pipeline rows by name and status and filters them by name', async () => {
  isEnabled = true
  const destinations = [
    { id: 1, name: 'Zulu sync' },
    { id: 2, name: 'Alpha export' },
  ].map((destination) => ({
    ...destination,
    tenant_id: 'tenant',
    config: { big_query: { project_id: 'project', dataset_id: 'dataset' } },
  }))
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations',
    response: () =>
      HttpResponse.json<components['schemas']['DestinationsResponse_Output']>({ destinations }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations/:destination_id',
    response: ({ params }) => {
      const destination = destinations.find(({ id }) => String(id) === params.destination_id)
      if (!destination)
        return HttpResponse.json<APIErrorBody>({ message: 'Not found' }, { status: 404 })
      return HttpResponse.json<components['schemas']['DestinationResponse_Output']>(destination)
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines',
    response: () =>
      HttpResponse.json<components['schemas']['PipelinesResponse_Output']>({
        pipelines: destinations.map(({ id, name, tenant_id }) => ({
          id: String(id),
          cluster_id: '1',
          tenant_id,
          source_id: 42,
          source_name: 'default',
          destination_id: id,
          destination_name: name,
          replicator_id: id,
          lifecycle_state: 'ready',
          config: { publication_name: 'publication' },
        })),
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
    response: ({ params }) =>
      HttpResponse.json<components['schemas']['PipelineStatusResponse_Output']>({
        pipeline_id: String(params.pipeline_id),
        status: { name: params.pipeline_id === '1' ? 'failed' : 'started' },
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/replication-status',
    response: ({ params }) =>
      HttpResponse.json<components['schemas']['PipelineReplicationStatusResponse_Output']>({
        pipeline_id: String(params.pipeline_id),
        table_statuses: [],
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/version',
    response: ({ params }) =>
      HttpResponse.json<components['schemas']['PipelineVersionResponse_Output']>({
        pipeline_id: String(params.pipeline_id),
        version: { id: 1, name: 'v1' },
      }),
  })

  mountList(createListRouter())
  const alpha = await screen.findByRole('row', { name: /Alpha export.*Running/ })
  const zulu = await screen.findByRole('row', { name: /Zulu sync.*Failed/ })
  const pipelineRows = () => screen.getAllByRole('row').slice(1)
  expect(pipelineRows()).toEqual([alpha, zulu])
  fireEvent.click(screen.getByRole('button', { name: 'Name' }))
  expect(pipelineRows()).toEqual([zulu, alpha])
  fireEvent.click(screen.getByRole('button', { name: 'Status' }))
  expect(pipelineRows()).toEqual([zulu, alpha])
  fireEvent.click(screen.getByRole('button', { name: 'Status' }))
  expect(pipelineRows()).toEqual([alpha, zulu])
  fireEvent.change(screen.getByPlaceholderText('Search pipelines'), { target: { value: 'ZULU' } })
  await waitFor(() => expect(pipelineRows()).toEqual([zulu]))
})
