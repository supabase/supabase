import { createRootRoute, createRoute } from '@tanstack/react-router'
import { screen, within } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, test } from 'vitest'

import { ReplicationPipelineStatus } from './ReplicationPipelineStatus'
import { Route as PipelinesLayoutRoute } from '@/routes/project/$ref/database/pipelines'
import { Route as PipelineDetailRoute } from '@/routes/project/$ref/database/pipelines/$pipelineId'
import { PipelineRequestStatusProvider } from '@/state/replication-pipeline-request-status'
import { createTestRouter, customRender } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const createPipelineDetailRouter = (initialUrl = '/project/default/database/pipelines/42') => {
  const rootRoute = createRootRoute()
  const projectRoute = createRoute({ getParentRoute: () => rootRoute, path: 'project/$ref' })
  const pipelinesRoute = createRoute({
    getParentRoute: () => projectRoute,
    path: 'database/pipelines',
    validateSearch: PipelinesLayoutRoute.options.validateSearch,
  })
  const detailRoute = createRoute({
    getParentRoute: () => pipelinesRoute,
    path: '$pipelineId',
    validateSearch: PipelineDetailRoute.options.validateSearch,
  })
  const routeTree = rootRoute.addChildren([
    projectRoute.addChildren([pipelinesRoute.addChildren([detailRoute])]),
  ])
  return createTestRouter(initialUrl, routeTree)
}

type PipelineResponse = components['schemas']['PipelineResponse_Output']
type PipelineStatusResponse = components['schemas']['PipelineStatusResponse_Output']
type PipelineReplicationStatusResponse =
  components['schemas']['PipelineReplicationStatusResponse_Output']

const pipeline: PipelineResponse = {
  id: '42',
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

const mockPipelineQueries = ({
  tableStatuses = [],
}: {
  tableStatuses?: PipelineReplicationStatusResponse['table_statuses']
} = {}) => {
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id',
    response: () => HttpResponse.json<PipelineResponse>(pipeline),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
    response: () =>
      HttpResponse.json<PipelineStatusResponse>({
        pipeline_id: '42',
        status: { name: 'started' },
      }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines/:pipeline_id/replication-status',
    response: () =>
      HttpResponse.json<PipelineReplicationStatusResponse>({
        pipeline_id: '42',
        apply_lag: {
          active: true,
          wal_status: 'reserved',
          restart_lsn_bytes: 0,
          confirmed_flush_lsn_bytes: 0,
          safe_wal_size_bytes: null,
        },
        table_statuses: tableStatuses,
      }),
  })
}

describe('ReplicationPipelineStatus', () => {
  beforeEach(() => {
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines',
      response: () =>
        HttpResponse.json<components['schemas']['PipelinesResponse_Output']>({
          pipelines: [pipeline],
        }),
    })
  })

  test('preserves the overview structure while pipeline details load', async () => {
    let resolvePipeline: (value: PipelineResponse) => void = () => {}
    let resolvePipelineStatus: (value: PipelineStatusResponse) => void = () => {}
    const pipelineResponse = new Promise<PipelineResponse>((resolve) => {
      resolvePipeline = resolve
    })
    const pipelineStatusResponse = new Promise<PipelineStatusResponse>((resolve) => {
      resolvePipelineStatus = resolve
    })

    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id',
      response: async () => HttpResponse.json<PipelineResponse>(await pipelineResponse),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/status',
      response: async () => HttpResponse.json<PipelineStatusResponse>(await pipelineStatusResponse),
    })
    addAPIMock({
      method: 'get',
      path: '/platform/replication/:ref/pipelines/:pipeline_id/replication-status',
      response: () =>
        HttpResponse.json<PipelineReplicationStatusResponse>({
          pipeline_id: '42',
          apply_lag: {
            active: true,
            wal_status: 'reserved',
            restart_lsn_bytes: 0,
            confirmed_flush_lsn_bytes: 0,
            safe_wal_size_bytes: null,
          },
          table_statuses: [],
        }),
    })

    customRender(
      <PipelineRequestStatusProvider>
        <ReplicationPipelineStatus />
      </PipelineRequestStatusProvider>,
      { router: createPipelineDetailRouter() }
    )

    expect(screen.getByRole('status')).toHaveTextContent('Loading pipeline details')
    expect(screen.getByRole('heading', { name: 'Pipeline health' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Replicated tables' })).toBeVisible()
    expect(screen.getByRole('columnheader', { name: 'Table' })).toBeVisible()
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeVisible()
    expect(screen.getByRole('columnheader', { name: 'Details' })).toBeVisible()

    resolvePipeline(pipeline)

    expect(screen.getByRole('status')).toHaveTextContent('Loading pipeline details')

    resolvePipelineStatus({
      pipeline_id: '42',
      status: { name: 'started' },
    })

    expect(await screen.findByText('No table data yet')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  test('defaults to sorting replicated tables by schema and name', async () => {
    // API order is reverse of schema.name, and statuses would reorder differently if status
    // were the default (error before copying before live).
    mockPipelineQueries({
      tableStatuses: [
        {
          id: 3,
          schema: 'public',
          name: 'zebra',
          table_id: 3,
          table_name: 'public.zebra',
          state: {
            name: 'error',
            reason: 'sync failed',
            retry_policy: { policy: 'manual_retry' },
          },
        },
        {
          id: 2,
          schema: 'public',
          name: 'alpha',
          table_id: 2,
          table_name: 'public.alpha',
          state: { name: 'following_wal' },
        },
        {
          id: 1,
          schema: 'auth',
          name: 'users',
          table_id: 1,
          table_name: 'auth.users',
          state: { name: 'copying_table' },
        },
      ],
    })

    customRender(
      <PipelineRequestStatusProvider>
        <ReplicationPipelineStatus />
      </PipelineRequestStatusProvider>,
      { router: createPipelineDetailRouter() }
    )

    expect(await screen.findByText('zebra')).toBeVisible()
    expect(screen.getByRole('columnheader', { name: 'Table' })).toHaveAttribute(
      'aria-sort',
      'ascending'
    )

    const table = screen.getByRole('table')
    const tableNames = within(table)
      .getAllByRole('row')
      .map((row) => within(row).queryAllByRole('cell')[0]?.textContent)
      .filter((name): name is string => Boolean(name))

    expect(tableNames).toEqual(['auth.users', 'public.alpha', 'public.zebra'])
  })
})
