import { QueryClient, useQueryClient } from '@tanstack/react-query'
import { createRootRoute, createRoute } from '@tanstack/react-router'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { components } from 'api-types'
import { FeatureFlagContext } from 'common'
import { mockAnimationsApi } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { ReactNode, useRef } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { PipelineClusterScope } from './PipelineClusterScope'
import { ReplicationPipelineLayout } from './ReplicationPipelineLayout'
import { ReplicationPipelineStatus } from './ReplicationPipelineStatus/ReplicationPipelineStatus'
import type { DestinationWireResponse, PipelineWireResponse } from '@/data/replication/api-types'
import type { ReplicationClustersData } from '@/data/replication/clusters-query'
import { replicationKeys } from '@/data/replication/keys'
import { Route as PipelinesLayoutRoute } from '@/routes/project/$ref/database/pipelines'
import { Route as PipelineDetailRoute } from '@/routes/project/$ref/database/pipelines/$pipelineId'
import {
  PipelineRequestStatusProvider,
  PipelineStatusRequestStatus,
  usePipelineRequestStatus,
} from '@/state/replication-pipeline-request-status'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

mockAnimationsApi()

const createPipelineDetailRouter = (initialUrl: string) => {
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
    component: () => null,
  })
  const detailRoute = createRoute({
    getParentRoute: () => pipelinesRoute,
    path: '$pipelineId',
    validateSearch: PipelineDetailRoute.options.validateSearch,
  })
  const splatRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '$',
    component: () => null,
  })
  const routeTree = rootRoute.addChildren([
    projectRoute.addChildren([pipelinesRoute.addChildren([pipelinesIndexRoute, detailRoute])]),
    splatRoute,
  ])
  return createTestRouter(initialUrl, routeTree)
}

const renderLayout = (
  children?: ReactNode,
  queryClient?: QueryClient,
  clusterId?: string,
  pipelineId = '42'
) =>
  customRender(
    <PipelineClusterScope>
      <ReplicationPipelineLayout>{children}</ReplicationPipelineLayout>
    </PipelineClusterScope>,
    {
      queryClient,
      router: createPipelineDetailRouter(
        `/project/default/database/pipelines/${pipelineId}${clusterId ? `?cluster_id=${clusterId}` : ''}`
      ),
    }
  )

const TableResetFixture = () => {
  const queryClient = useQueryClient()
  const { runWithRequestStatus } = usePipelineRequestStatus()
  const finishReset = useRef<() => void>(() => {})

  return (
    <>
      <button
        tabIndex={0}
        onClick={() =>
          void runWithRequestStatus(
            '42',
            PipelineStatusRequestStatus.StopRequested,
            () =>
              new Promise<void>((resolve) => {
                finishReset.current = resolve
              })
          )
        }
      >
        Begin table reset
      </button>
      <button
        tabIndex={0}
        onClick={async () => {
          finishReset.current()
          await queryClient.invalidateQueries({
            queryKey: replicationKeys.pipelinesStatus('default', '42'),
          })
        }}
      >
        Finish table reset
      </button>
    </>
  )
}

type PipelineResponse = PipelineWireResponse<components['schemas']['PipelineResponse_Output']>
type PipelineStatusResponse = PipelineWireResponse<
  components['schemas']['PipelineStatusResponse_Output']
>
type PipelineReplicationStatusResponse = PipelineWireResponse<
  components['schemas']['PipelineReplicationStatusResponse_Output']
>
type PipelineVersionResponse = PipelineWireResponse<
  components['schemas']['PipelineVersionResponse_Output']
>
type DestinationResponse = DestinationWireResponse<
  components['schemas']['DestinationResponse_Output']
>
type DestinationsResponse = DestinationWireResponse<
  components['schemas']['DestinationsResponse_Output']
>
type PipelinesResponse = PipelineWireResponse<components['schemas']['PipelinesResponse_Output']>
type SourcesResponse = components['schemas']['SourcesResponse_Output']

const PIPELINE: PipelineResponse = {
  id: 42,
  cluster_id: 'cluster',
  config: { publication_name: 'analytics_publication' },
  destination_id: 7,
  destination_name: 'Analytics warehouse',
  replicator_id: 1,
  lifecycle_state: 'ready',
  source_id: 2,
  source_name: 'main-db',
  tenant_id: 'default',
}

const DESTINATION: DestinationResponse = {
  id: 7,
  name: 'Analytics warehouse',
  tenant_id: 'default',
  config: {
    big_query: {
      connection_pool_size: 8,
      dataset_id: 'analytics',
      project_id: 'acme-analytics',
    },
  },
}

const mockPipeline = (id: string | number = 42, destination = DESTINATION) => {
  const requestedClusters: (string | null)[] = []
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id',
    response: ({ request }) => {
      requestedClusters.push(new URL(request.url).searchParams.get('cluster_id'))
      return HttpResponse.json<PipelineResponse>({ ...PIPELINE, id })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations/:destination_id',
    response: () => HttpResponse.json<DestinationResponse>(destination),
  })

  // The header renders DestinationPanel so Edit destination can open in place
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations',
    response: () => HttpResponse.json<DestinationsResponse>({ destinations: [destination] }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines',
    response: () => HttpResponse.json<PipelinesResponse>({ pipelines: [{ ...PIPELINE, id }] }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: () =>
      HttpResponse.json<SourcesResponse>({
        sources: [
          {
            tenant_id: 'default',
            id: 2,
            name: 'default',
            config: { host: 'db.internal', port: 5432, name: 'main-db', username: 'etl_user' },
          },
        ],
      }),
  })
  return requestedClusters
}

const mockStatus = (name: PipelineStatusResponse['status']['name'], id: string | number = 42) =>
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
    response: () =>
      HttpResponse.json<PipelineStatusResponse>({ pipeline_id: id, status: { name } }),
  })

const mockVersion = (hasUpdate: boolean, id: string | number = 42) =>
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/version',
    response: () =>
      HttpResponse.json<PipelineVersionResponse>({
        pipeline_id: id,
        version: { id: 1, name: 'v0.2.0' },
        ...(hasUpdate ? { new_version: { id: 2, name: 'v0.3.0' } } : {}),
      }),
  })

const mockReplicationStatus = () =>
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/replication-status',
    response: () =>
      HttpResponse.json<PipelineReplicationStatusResponse>({
        pipeline_id: 42,
        table_statuses: [],
      }),
  })

const TWO_CLUSTERS: ReplicationClustersData = {
  default_cluster_id: '1',
  regions: [
    {
      accepts_new_pipelines: true,
      cluster_id: '1',
      region_name: 'Singapore',
      region_code: 'ap-southeast-1',
    },
    {
      accepts_new_pipelines: true,
      cluster_id: 'target',
      region_name: 'Frankfurt',
      region_code: 'eu-central-1',
    },
  ],
}

describe('ReplicationPipelineLayout', () => {
  beforeEach(() => {
    addAPIMock({
      method: 'get',
      path: '/platform/projects/:ref',
      response: () => HttpResponse.json<APIErrorBody>({ message: 'Unavailable' }, { status: 404 }),
    })
    mockPipeline()
    mockVersion(false)
  })

  test.each([
    { clusterId: undefined, label: 'Singapore', code: '(ap-southeast-1)' },
    { clusterId: 'eu-west-1', label: 'Ireland', code: '(eu-west-1)' },
  ])('shows the saved $label region in the detail header', async ({ clusterId, label, code }) => {
    mockStatus('stopped')
    const queryClient = new QueryClient()
    queryClient.setQueryData<ReplicationClustersData>(replicationKeys.clusters(), {
      default_cluster_id: '1',
      regions: [
        {
          cluster_id: '1',
          region_code: 'ap-southeast-1',
          region_name: 'Singapore',
          accepts_new_pipelines: true,
        },
        {
          cluster_id: 'eu-west-1',
          region_code: 'eu-west-1',
          region_name: 'Ireland',
          accepts_new_pipelines: false,
        },
      ],
    })

    renderLayout(undefined, queryClient, clusterId)

    expect(await screen.findByRole('heading', { name: 'Analytics warehouse' })).toBeVisible()
    expect(await screen.findByText(label)).toBeVisible()
    expect(screen.getByText(code)).toBeVisible()
    expect(screen.queryByText('Pipeline region:')).not.toBeInTheDocument()
  })

  test.each(['started', 'stopped', 'failed'] as const)(
    'only allows stopping and deletion for an unknown destination when %s',
    async (status) => {
      mockPipeline('42', { ...DESTINATION, config: { unknown: {} } })
      mockStatus(status, '42')
      mockVersion(true, '42')

      renderLayout(<ReplicationPipelineStatus />)

      expect(await screen.findByRole('img', { name: 'Unknown destination' })).toBeVisible()
      expect(
        screen.queryByRole('button', { name: /^(Start|Restart|Update available)$/ })
      ).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /Reset/ })).not.toBeInTheDocument()
      if (status === 'stopped') {
        expect(screen.queryByRole('button', { name: 'Stop' })).not.toBeInTheDocument()
      } else {
        addAPIMock({
          method: 'post',
          path: '/platform/replication/:ref/pipelines/:pipeline_id/stop',
          response: () => {
            mockStatus('stopped', '42')
            return HttpResponse.json<Record<string, never>>({}, { status: 202 })
          },
        })
        await screen.findByText(status === 'started' ? 'Running' : 'Failed')
        expect(screen.getByRole('button', { name: 'Stop' })).toBeEnabled()
        await userEvent.click(screen.getByRole('button', { name: 'Stop' }))
        expect(await screen.findByText('Stopped')).toBeVisible()
        expect(screen.queryByRole('button', { name: 'Start' })).not.toBeInTheDocument()
      }
      await userEvent.click(screen.getByRole('button', { name: 'Pipeline options' }))
      expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
        'Delete pipeline',
      ])
      await userEvent.click(screen.getByRole('menuitem', { name: 'Delete pipeline' }))
      expect(await screen.findByPlaceholderText('Type the pipeline name')).toBeVisible()
    }
  )

  test('blocks a direct edit URL while a matching target copy is moving', async () => {
    mockStatus('started')
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    client.setQueryData<ReplicationClustersData>(replicationKeys.clusters(), TWO_CLUSTERS)
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines',
      response: ({ request }) =>
        HttpResponse.json<PipelinesResponse>({
          pipelines: [
            {
              ...PIPELINE,
              lifecycle_state:
                new URL(request.url).searchParams.get('cluster_id') === 'target'
                  ? 'moving'
                  : 'ready',
            },
          ],
        }),
    })
    customRender(
      <PipelineRequestStatusProvider>
        <ReplicationPipelineLayout />
      </PipelineRequestStatusProvider>,
      {
        queryClient: client,
        router: createPipelineDetailRouter('/project/default/database/pipelines/42?edit=7'),
      }
    )
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Pipeline settings are unavailable')).toBeVisible()
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Stop' })).not.toBeInTheDocument()
    expect(screen.getByText('Moving')).toBeInTheDocument()
  })

  test('keeps a moved source locked while its by-ID response is still ready', async () => {
    mockStatus('started')
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    client.setQueryData<ReplicationClustersData>(replicationKeys.clusters(), TWO_CLUSTERS)
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines',
      response: ({ request }) =>
        HttpResponse.json<PipelinesResponse>({
          pipelines: [
            {
              ...PIPELINE,
              lifecycle_state:
                new URL(request.url).searchParams.get('cluster_id') === 'target'
                  ? 'ready'
                  : 'moved',
            },
          ],
        }),
    })
    customRender(
      <PipelineRequestStatusProvider>
        <ReplicationPipelineLayout />
      </PipelineRequestStatusProvider>,
      {
        queryClient: client,
        router: createPipelineDetailRouter('/project/default/database/pipelines/42'),
      }
    )
    expect(await screen.findByText('Moved')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Stop' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Pipeline options' }))
    expect(screen.queryByRole('menuitem', { name: 'Edit pipeline' })).not.toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Delete pipeline' })).toBeAriaDisabled()
  })

  test('shows a retry when the edit pipeline lookup fails', async () => {
    mockStatus('stopped')
    let fails = true
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines',
      response: () =>
        fails
          ? HttpResponse.json<APIErrorBody>(
              { message: 'Replication feature flag is required' },
              { status: 503 }
            )
          : HttpResponse.json<PipelinesResponse>({ pipelines: [PIPELINE] }),
    })
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    customRender(
      <FeatureFlagContext.Provider
        value={{
          hasLoaded: true,
          configcat: { etlEnableBigQueryPrivateAlpha: 'all' },
          posthog: {},
        }}
      >
        <PipelineRequestStatusProvider>
          <ReplicationPipelineLayout />
        </PipelineRequestStatusProvider>
      </FeatureFlagContext.Provider>,
      {
        queryClient: client,
        router: createPipelineDetailRouter('/project/default/database/pipelines/42?edit=7'),
      }
    )
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText(/Failed to retrieve pipeline information/)).toBeVisible()
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument()
    fails = false
    await userEvent.click(within(dialog).getByRole('button', { name: 'Retry' }))
    expect(await within(dialog).findByRole('textbox', { name: 'Pipeline name' })).toBeEnabled()
  })

  test('preserves an edit draft when lifecycle changes block the form', async () => {
    mockStatus('stopped')
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    customRender(
      <FeatureFlagContext.Provider
        value={{
          hasLoaded: true,
          configcat: { etlEnableBigQueryPrivateAlpha: 'all' },
          posthog: {},
        }}
      >
        <PipelineRequestStatusProvider>
          <ReplicationPipelineLayout />
        </PipelineRequestStatusProvider>
      </FeatureFlagContext.Provider>,
      {
        queryClient: client,
        router: createPipelineDetailRouter('/project/default/database/pipelines/42?edit=7'),
      }
    )
    const dialog = await screen.findByRole('dialog')
    const input = await within(dialog).findByRole('textbox', { name: 'Pipeline name' })
    fireEvent.change(input, { target: { value: 'Unsaved draft' } })
    await act(async () => {
      client.setQueryData(replicationKeys.pipelines('default'), {
        pipelines: [{ ...PIPELINE, id: '42', lifecycle_state: 'moving' }],
      })
    })
    expect(await within(dialog).findByText('Pipeline settings are unavailable')).toBeVisible()
    expect(input).toBeInTheDocument()
    expect(input).toHaveValue('Unsaved draft')
    expect(input).toBeDisabled()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(await screen.findByRole('button', { name: 'Discard changes' })).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Keep editing' }))
    expect(input).toHaveValue('Unsaved draft')
    expect(within(dialog).getByRole('button', { name: 'Apply changes' })).toBeDisabled()
    await act(async () => {
      client.setQueryData(replicationKeys.pipelines('default'), {
        pipelines: [{ ...PIPELINE, id: '42', lifecycle_state: 'ready' }],
      })
    })
    expect(input).toHaveValue('Unsaved draft')
    await waitFor(() => expect(input).toBeEnabled())
  })

  test('keeps unknown destinations read-only when opening an edit URL and returning with Back', async () => {
    mockPipeline('42', { ...DESTINATION, config: { unknown: {} } })
    mockStatus('stopped', '42')
    mockVersion(false, '42')

    const editUrl = '/project/default/database/pipelines/42?edit=7&destinationType=BigQuery'
    const { router } = customRender(
      <PipelineRequestStatusProvider>
        <ReplicationPipelineLayout />
      </PipelineRequestStatusProvider>,
      { router: createPipelineDetailRouter(editUrl) }
    )

    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Unknown destination')).toBeVisible()
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.history.location.href).toBe('/project/default/database/pipelines/42')

    await act(async () => router.history.back())
    const restored = await screen.findByRole('dialog', { name: 'Edit pipeline' })
    expect(router.history.location.href).toBe(editUrl)
    expect(await within(restored).findByText('Unknown destination')).toBeVisible()
  })

  test('keeps stopping available without allowing edits when the destination lookup fails', async () => {
    mockPipeline('42')
    mockStatus('started', '42')
    mockVersion(false, '42')
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/destinations/:destination_id',
      response: () =>
        HttpResponse.json<APIErrorBody>({ message: 'Destination unavailable' }, { status: 500 }),
    })
    addAPIMock({
      method: 'post',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/stop',
      response: () => {
        mockStatus('stopped', '42')
        return HttpResponse.json<Record<string, never>>({}, { status: 202 })
      },
    })

    customRender(
      <PipelineRequestStatusProvider>
        <ReplicationPipelineLayout />
      </PipelineRequestStatusProvider>,
      {
        router: createPipelineDetailRouter(
          '/project/default/database/pipelines/42?edit=7&destinationType=BigQuery'
        ),
      }
    )

    await waitFor(() =>
      expect(
        within(screen.getByRole('dialog')).getByText('Failed to retrieve destination information')
      ).toBeVisible()
    )
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Stop' })).toBeEnabled()
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(await screen.findByText('Stopped')).toBeVisible()
  })

  test('deletes an unknown pipeline and returns to its cluster', async () => {
    const requestedClusters = mockPipeline('42', { ...DESTINATION, config: { unknown: {} } })
    mockStatus('started', '42')
    mockVersion(false, '42')
    const deleted = vi.fn()
    addAPIMock({
      method: 'post',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/stop',
      response: () => {
        mockStatus('stopping', '42')
        return HttpResponse.json<Record<string, never>>({}, { status: 202 })
      },
    })
    addAPIMock({
      method: 'delete',
      path: '/platform/replication/:ref/destinations-pipelines/:destination_id/:pipeline_id',
      response: () => {
        deleted()
        return HttpResponse.json<
          PipelineWireResponse<components['schemas']['DeleteDestinationPipelineResponse_Output']>
        >({
          destination_deleted: true,
          destination_id: 7,
          pipeline_id: '42',
        })
      },
    })
    const queryClient = new QueryClient()
    const clusterId = 'eu-west-1'
    const { router } = renderLayout(undefined, queryClient, clusterId)
    const listHref = '/project/default/database/pipelines'
    await screen.findByRole('img', { name: 'Unknown destination' })
    expect(requestedClusters).toEqual([clusterId])
    expect(screen.getByRole('link', { name: 'Pipelines' })).toHaveAttribute('href', listHref)
    await userEvent.click(screen.getByRole('button', { name: 'Pipeline options' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete pipeline' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByPlaceholderText('Type the pipeline name'))
    await userEvent.paste('Analytics warehouse')
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Delete pipeline' })).toBeEnabled()
    )
    fireEvent.submit(dialog.querySelector('form')!)
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findAllByText('Deleting')).not.toHaveLength(0)
    await act(() =>
      queryClient.invalidateQueries({
        queryKey: replicationKeys.pipelinesStatus('default', '42', clusterId),
      })
    )
    expect(screen.getAllByText('Deleting')).not.toHaveLength(0)
    expect(deleted).not.toHaveBeenCalled()

    mockStatus('stopped', '42')
    await act(() =>
      queryClient.invalidateQueries({
        queryKey: replicationKeys.pipelinesStatus('default', '42', clusterId),
      })
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(router.history.location.href).toBe(listHref))
  })

  test.each([42, '42', '003l8j9rxqi6c8rd5mcx1w2ya'])(
    'renders pipeline %s and stops it using its original ID',
    async (pipelineId) => {
      const requestedClusters = mockPipeline(pipelineId)
      mockVersion(false, pipelineId)
      mockStatus('started', pipelineId)
      addAPIMock({
        method: 'post',
        path: '/platform/replication/:ref/pipelines/:pipeline_id/stop',
        response: ({ params }) => {
          if (params.pipeline_id !== String(pipelineId)) {
            return HttpResponse.json<APIErrorBody>({ message: 'Unknown pipeline' }, { status: 404 })
          }
          mockStatus('stopped', pipelineId)
          return HttpResponse.json<Record<string, never>>({}, { status: 202 })
        },
      })

      const queryClient = new QueryClient()
      queryClient.setQueryData(replicationKeys.clusters(), { default_cluster_id: '1', regions: [] })
      renderLayout(undefined, queryClient, '1', String(pipelineId))

      expect(await screen.findByRole('heading', { name: 'Analytics warehouse' })).toBeVisible()
      expect(requestedClusters).toEqual([null])
      expect(await screen.findByText('Running')).toBeVisible()

      await userEvent.click(screen.getByRole('button', { name: 'Stop' }))
      expect(await screen.findByRole('button', { name: 'Start' })).toBeVisible()
    }
  )

  test('keeps the pipeline identity structure in place while it loads', async () => {
    let resolvePipeline: (pipeline: PipelineResponse) => void = () => {}
    const pipelineResponse = new Promise<PipelineResponse>((resolve) => {
      resolvePipeline = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id',
      response: async () => HttpResponse.json<PipelineResponse>(await pipelineResponse),
    })
    mockStatus('started')

    renderLayout()

    expect(screen.getByText('Primary database')).toBeVisible()
    expect(screen.getByText('Loading destination')).toBeInTheDocument()
    expect(screen.queryByText('Running')).not.toBeInTheDocument()

    resolvePipeline(PIPELINE)

    expect(await screen.findByRole('heading', { name: 'Analytics warehouse' })).toBeVisible()
    expect(await screen.findByText('Running')).toBeVisible()
  })

  test('composes the legacy overview without duplicating the detail header', async () => {
    mockStatus('stopped')
    mockReplicationStatus()

    renderLayout(<ReplicationPipelineStatus />)

    expect(await screen.findByRole('heading', { name: 'Analytics warehouse' })).toBeVisible()
    expect(screen.getAllByRole('link', { name: 'View logs' })).toHaveLength(1)
    expect(await screen.findByRole('heading', { name: 'Pipeline stopped' })).toBeVisible()
  })

  test('explains the state in a tooltip when the dot is hovered', async () => {
    // The dotted underline promises a tooltip; this guards the asChild ref binding that makes it work
    mockStatus('failed')
    renderLayout()

    await userEvent.hover(await screen.findByText('Failed'))

    expect(await screen.findByRole('tooltip')).toBeVisible()
  })

  test('offers the pipeline actions the primary button does not', async () => {
    mockStatus('started')
    renderLayout()

    await screen.findByRole('heading', { name: 'Analytics warehouse' })
    await userEvent.click(screen.getByRole('button', { name: 'Pipeline options' }))

    // Primary button is Stop while running, so the menu carries Restart instead
    const restartAction = await screen.findByRole('menuitem', { name: 'Restart pipeline' })
    expect(restartAction).toBeVisible()
    expect(restartAction).toHaveAccessibleDescription(
      'Resume saved progress. Unfinished initial syncs start over.'
    )
    expect(screen.queryByRole('menuitem', { name: 'Stop pipeline' })).not.toBeInTheDocument()
  })

  test('blocks pipeline actions while a table reset is running', async () => {
    mockStatus('started')
    mockVersion(true)
    renderLayout(<TableResetFixture />)

    const lifecycleAction = await screen.findByRole('button', { name: 'Stop' })
    const options = screen.getByRole('button', { name: 'Pipeline options' })
    const update = await screen.findByRole('button', { name: 'Update available' })
    expect(lifecycleAction).toBeEnabled()
    expect(options).toBeEnabled()
    expect(update).toBeEnabled()

    await userEvent.click(screen.getByRole('button', { name: 'Begin table reset' }))
    expect(lifecycleAction).toBeDisabled()
    expect(options).toBeDisabled()
    expect(update).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Finish table reset' }))
    expect(lifecycleAction).toBeEnabled()
    expect(options).toBeEnabled()
    expect(update).toBeEnabled()
  })

  test('offers Stop from the menu when the primary button is Restart', async () => {
    mockStatus('failed')
    renderLayout()

    await screen.findByRole('heading', { name: 'Analytics warehouse' })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Restart' })).toBeEnabled())
    await userEvent.click(screen.getByRole('button', { name: 'Pipeline options' }))

    expect(await screen.findByRole('menuitem', { name: 'Stop pipeline' })).toBeVisible()
    expect(screen.queryByRole('menuitem', { name: 'Restart pipeline' })).not.toBeInTheDocument()
  })

  test('keeps an available update visible and opens its modal', async () => {
    mockStatus('started')
    mockVersion(true)

    renderLayout()

    const updateButton = await screen.findByRole('button', { name: 'Update available' })
    await userEvent.click(updateButton)
    // The trigger button shares this name, so match the dialog's heading specifically
    expect(await screen.findByRole('heading', { name: 'Update available' })).toBeVisible()
  })
})
