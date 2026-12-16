import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { FeatureFlagContext } from 'common'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { NuqsAdapter } from 'nuqs/adapters/react'
import { Fragment } from 'react'
import { expect, test } from 'vitest'

import { DestinationPanel } from './DestinationPanel'
import { organizationKeys } from '@/data/organizations/keys'
import type { OrganizationsData } from '@/data/organizations/organizations-query'
import { projectKeys } from '@/data/projects/keys'
import { replicationKeys } from '@/data/replication/keys'
import type { ReplicationSourcesData } from '@/data/replication/sources-query'
import { PipelineRequestStatusProvider } from '@/state/replication-pipeline-request-status'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import {
  createPipelineProjectFixture,
  FRANKFURT,
  pipelineRegionsResponse,
  SINGAPORE,
} from '@/tests/lib/pipeline-fixtures'

mockAnimationsApi()

const SOURCE = {
  id: 1,
  name: 'default',
  tenant_id: 'default',
  config: { host: 'localhost', port: 5432, name: 'postgres', username: 'postgres' },
}
const clusterFrom = (request: Request) => new URL(request.url).searchParams.get('cluster_id')

const mockRegions = (isUnavailable = () => false) =>
  addAPIMock({
    method: 'get',
    path: '/platform/replication/regions',
    response: () =>
      isUnavailable()
        ? HttpResponse.json<APIErrorBody>({ message: 'Regions unavailable' }, { status: 503 })
        : pipelineRegionsResponse(),
  })

const mockProject = (region?: string) =>
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: () =>
      region === undefined
        ? HttpResponse.json<APIErrorBody>(
            { message: 'Project details unavailable' },
            { status: 500 }
          )
        : HttpResponse.json<components['schemas']['ProjectDetailResponse_Output']>({
            ...createPipelineProjectFixture(region),
            dbVersion: '17.6.1.001',
          }),
  })

const mockPanelResources = (
  enabledClusters: Set<string | null>,
  isClusterUnavailable: (cluster: string | null) => boolean = () => false
) => {
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations',
    response: { destinations: [] },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines',
    response: { pipelines: [] },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: ({ request }) => {
      const cluster = clusterFrom(request)
      if (isClusterUnavailable(cluster)) {
        return HttpResponse.json<APIErrorBody>(
          { message: 'Replication feature flag is required' },
          { status: 503 }
        )
      }
      return HttpResponse.json<components['schemas']['SourcesResponse_Output']>({
        sources: enabledClusters.has(cluster) ? [SOURCE] : [],
      })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/v2/:ref/sources/:source_id/publications',
    response: ({ request }) =>
      HttpResponse.json<components['schemas']['ReadPublicationsResponse_Output']>({
        publications: [{ name: clusterFrom(request) === null ? 'singapore' : 'frankfurt' }],
      }),
  })
}

const mockSourceCreation = (
  enabledClusters: Set<string | null>,
  beforeCreate?: (cluster: string | null) => Promise<Response | void> | Response | void
) => {
  const writes: (string | null)[] = []
  addAPIMock({
    method: 'post',
    path: '/platform/replication/:ref/tenants-sources',
    response: async ({ request }) => {
      const cluster = clusterFrom(request)
      writes.push(cluster)
      const failure = await beforeCreate?.(cluster)
      if (failure) return failure
      enabledClusters.add(cluster)
      return HttpResponse.json<components['schemas']['CreateTenantSourceResponse_Output']>({
        tenant_id: 'default',
        source_id: 1,
      })
    },
  })
  return writes
}

const renderPanel = (
  clusterId?: string,
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  useBrowserHistory = false
) => {
  queryClient.setQueryData<OrganizationsData>(organizationKeys.list(), [])
  const Adapter = useBrowserHistory ? NuqsAdapter : Fragment
  customRender(
    <FeatureFlagContext.Provider
      value={{
        hasLoaded: true,
        configcat: {
          etlEnableBigQueryPrivateAlpha: 'all',
          etlEnableDucklakePrivateAlpha: '',
          etlEnableSnowflakePrivateAlpha: '',
          etlEnableClickHousePrivateAlpha: '',
          pipelineCreationWizard: false,
        },
        posthog: {},
      }}
    >
      <PipelineRequestStatusProvider>
        <Adapter>
          <DestinationPanel clusterId={clusterId} />
        </Adapter>
      </PipelineRequestStatusProvider>
    </FeatureFlagContext.Provider>,
    { queryClient, nuqs: { hasMemory: true, searchParams: '?destinationType=BigQuery' } }
  )
}

const expectRegion = async (region: typeof SINGAPORE) => {
  const displayedRegion = await screen.findByText(region.region_name)
  expect(displayedRegion.closest('[aria-live="polite"]')).toHaveTextContent(region.region_code)
  expect(screen.queryByRole('combobox', { name: 'Pipeline region' })).not.toBeInTheDocument()
}

test.each(['regions', 'sources'])(
  'retries %s discovery and uses the source in its own cluster',
  async (failure) => {
    let isRegionsUnavailable = failure === 'regions'
    mockRegions(() => isRegionsUnavailable)
    mockProject(FRANKFURT.region_code)
    const unavailableClusters = new Set(failure === 'sources' ? [FRANKFURT.cluster_id] : [])
    mockPanelResources(new Set([FRANKFURT.cluster_id]), (cluster) =>
      unavailableClusters.has(cluster ?? '')
    )
    renderPanel()

    expect(await screen.findByText('Failed to retrieve pipeline sources')).toBeVisible()
    expect(screen.queryByText('Enable Pipelines')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Pipeline name')).not.toBeInTheDocument()

    unavailableClusters.clear()
    isRegionsUnavailable = false
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByLabelText('Pipeline name')).toBeVisible()
    await userEvent.click(await screen.findByText('Select publication'))
    expect(await screen.findByText('frankfurt')).toBeVisible()
    expect(screen.queryByText('Enable Pipelines')).not.toBeInTheDocument()
  }
)

test('requires a successful source lookup for each new form despite cached source data', async () => {
  mockRegions()
  mockProject(FRANKFURT.region_code)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData<ReplicationSourcesData>(
    replicationKeys.sources('default', FRANKFURT.cluster_id),
    { sources: [SOURCE] }
  )
  let shouldFail = true
  mockPanelResources(
    new Set([FRANKFURT.cluster_id]),
    (cluster) => shouldFail && cluster === FRANKFURT.cluster_id
  )
  renderPanel(undefined, queryClient)

  expect(await screen.findByText('Failed to retrieve pipeline sources')).toBeVisible()
  expect(screen.queryByLabelText('Pipeline name')).not.toBeInTheDocument()

  shouldFail = false
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
  expect(await screen.findByLabelText('Pipeline name')).toBeVisible()
})

test('keeps the form open when preparation cannot refresh its only enabled source', async () => {
  mockRegions()
  mockProject(FRANKFURT.region_code)
  let initialReads = 0
  let shouldFail = true
  mockPanelResources(
    new Set([FRANKFURT.cluster_id]),
    (cluster) => cluster === FRANKFURT.cluster_id && shouldFail && ++initialReads > 1
  )
  renderPanel()

  expect(await screen.findByText('Couldn’t set up your pipeline in this region')).toBeVisible()
  expect(screen.queryByText('Failed to retrieve pipeline sources')).not.toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Pipeline name'), 'Warehouse')
  expect(screen.getByRole('button', { name: 'Start pipeline' })).toBeDisabled()

  shouldFail = false
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await userEvent.click(await screen.findByText('Select publication'))
  expect(await screen.findByText('frankfurt')).toBeVisible()
  expect(screen.getByLabelText('Pipeline name')).toHaveValue('Warehouse')
})

test('prepares the region again when browser history reopens a failed sheet', async () => {
  const path = '/project/default/database/pipelines'
  window.history.replaceState(null, '', path)
  window.history.pushState(null, '', path + '?destinationType=BigQuery')
  mockRegions()
  mockProject(FRANKFURT.region_code)
  let regionalReads = 0
  let shouldFail = true
  mockPanelResources(
    new Set([FRANKFURT.cluster_id]),
    (cluster) => cluster === FRANKFURT.cluster_id && shouldFail && ++regionalReads > 1
  )
  renderPanel(undefined, undefined, true)
  expect(await screen.findByText('Couldn’t set up your pipeline in this region')).toBeVisible()

  const moveInHistory = (delta: number) =>
    act(
      () =>
        new Promise<void>((resolve) => {
          window.addEventListener('popstate', () => resolve(), { once: true })
          window.history.go(delta)
        })
    )

  await moveInHistory(-1)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  shouldFail = false
  await moveInHistory(1)
  expect(await screen.findByLabelText('Pipeline name')).toBeVisible()
  expect(screen.queryByText('Couldn’t set up your pipeline in this region')).not.toBeInTheDocument()
})

test('blocks creation with an unknown region until Retry', async () => {
  mockRegions()
  mockProject()
  const enabledClusters = new Set<string | null>([null])
  mockPanelResources(enabledClusters)
  const writes = mockSourceCreation(enabledClusters)
  renderPanel()

  expect(await screen.findByText('Couldn’t load your database region')).toBeVisible()
  expect(screen.queryByLabelText('Pipeline name')).not.toBeInTheDocument()
  expect(writes).toEqual([])

  const retry = screen.getByRole('button', { name: 'Retry' })
  await waitFor(() => expect(retry).toBeEnabled())
  mockProject(FRANKFURT.region_code)
  await userEvent.click(retry)

  await userEvent.click(await screen.findByText('Select publication'))
  expect(await screen.findByText('frankfurt')).toBeVisible()
  expect(writes).toEqual([FRANKFURT.cluster_id])
})

test('preserves entered values when the database region becomes unknown', async () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  mockRegions()
  mockProject(FRANKFURT.region_code)
  mockPanelResources(new Set([FRANKFURT.cluster_id]))
  renderPanel(undefined, queryClient)

  await userEvent.type(await screen.findByLabelText('Pipeline name'), 'Warehouse')

  mockProject()
  await act(async () => queryClient.resetQueries({ queryKey: projectKeys.detail('default') }))
  expect(await screen.findByText('Couldn’t load your database region')).toBeVisible()
  expect(screen.getByLabelText('Pipeline name')).toHaveValue('Warehouse')
  expect(screen.getByRole('button', { name: 'Start pipeline' })).toBeDisabled()

  const retry = screen.getByRole('button', { name: 'Retry' })
  await waitFor(() => expect(retry).toBeEnabled())
  mockProject(FRANKFURT.region_code)
  await userEvent.click(retry)
  await waitFor(() =>
    expect(screen.queryByText('Couldn’t load your database region')).not.toBeInTheDocument()
  )
  expect(screen.getByLabelText('Pipeline name')).toHaveValue('Warehouse')
})

test('uses the API default from a different cluster context for an unsupported database region', async () => {
  const region = 'eu-west-1'
  mockRegions()
  mockProject(region)
  const enabledClusters = new Set<string | null>([FRANKFURT.cluster_id])
  mockPanelResources(enabledClusters)
  const writes = mockSourceCreation(enabledClusters)
  renderPanel(FRANKFURT.cluster_id)

  await expectRegion(SINGAPORE)
  expect(
    screen.getByText(
      `Pipelines is not yet available in your database region (${region}), so this pipeline uses Singapore.`
    )
  ).toBeVisible()
  await userEvent.click(await screen.findByText('Select publication'))
  expect(await screen.findByText('singapore')).toBeVisible()
  expect(writes).toEqual([null])
})

test('holds the form until the preferred region source is created', async () => {
  mockRegions()
  mockProject(FRANKFURT.region_code)
  const enabledClusters = new Set<string | null>([null])
  mockPanelResources(enabledClusters)
  const creation = Promise.withResolvers<void>()
  const writes = mockSourceCreation(enabledClusters, () => creation.promise)
  renderPanel()

  try {
    await waitFor(() => expect(writes).toEqual([FRANKFURT.cluster_id]))
    expect(screen.getByText('Preparing pipeline region')).toBeInTheDocument()
    expect(screen.queryByLabelText('Pipeline name')).not.toBeInTheDocument()
  } finally {
    creation.resolve()
  }

  await userEvent.click(await screen.findByText('Select publication'))
  expect(await screen.findByText('frankfurt')).toBeVisible()
  expect(writes).toEqual([FRANKFURT.cluster_id])
})

test('retries a failed source creation in the preferred region', async () => {
  mockRegions()
  mockProject(FRANKFURT.region_code)
  const enabledClusters = new Set<string | null>([null])
  mockPanelResources(enabledClusters)
  let shouldFail = true
  const writes = mockSourceCreation(enabledClusters, () =>
    shouldFail
      ? HttpResponse.json<APIErrorBody>({ message: 'Source creation unavailable' }, { status: 503 })
      : undefined
  )
  renderPanel()

  expect(await screen.findByText('Couldn’t set up your pipeline in this region')).toBeVisible()
  await expectRegion(FRANKFURT)
  expect(screen.getByRole('button', { name: 'Start pipeline' })).toBeDisabled()

  shouldFail = false
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
  await userEvent.click(await screen.findByText('Select publication'))
  expect(await screen.findByText('frankfurt')).toBeVisible()
  expect(writes).toEqual([FRANKFURT.cluster_id, FRANKFURT.cluster_id])
})
