import { QueryClient } from '@tanstack/react-query'
import { waitFor } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import type { PipelineWireResponse, DestinationWireResponse } from './api-types'
import type { ReplicationClustersData } from './clusters-query'
import { replicationDestinationsQueryOptions } from './destinations-query'
import { replicationKeys } from './keys'
import { subscribeToPipelineMoves } from './pipeline-move-sync'
import { replicationPipelinesQueryOptions } from './pipelines-query'
import { addAPIMock } from '@/tests/lib/msw'

type PipelinesResponse = PipelineWireResponse<components['schemas']['PipelinesResponse_Output']>
type DestinationsResponse = DestinationWireResponse<
  components['schemas']['DestinationsResponse_Output']
>
const pipeline = {
  id: 42,
  cluster_id: 'target',
  config: { publication_name: 'analytics' },
  destination_id: 7,
  destination_name: 'Warehouse',
  replicator_id: 1,
  source_id: 2,
  source_name: 'main',
  tenant_id: 'default',
} satisfies Omit<PipelinesResponse['pipelines'][number], 'lifecycle_state'>

test('refreshes both move participants and the target destination when a move finishes', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  subscribeToPipelineMoves(client)
  client.setQueryData<ReplicationClustersData>(replicationKeys.clusters(), {
    default_cluster_id: 'source',
    regions: [
      {
        accepts_new_pipelines: true,
        cluster_id: 'source',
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
  })
  let completed = false
  let targetRequests = 0
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines',
    response: ({ request }) => {
      const target = new URL(request.url).searchParams.get('cluster_id') === 'target'
      if (target) targetRequests++
      const lifecycle_state = target
        ? completed
          ? 'ready'
          : 'moving'
        : completed
          ? 'moved'
          : 'ready'
      return HttpResponse.json<PipelinesResponse>({ pipelines: [{ ...pipeline, lifecycle_state }] })
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/destinations',
    response: () =>
      HttpResponse.json<DestinationsResponse>({
        destinations: completed
          ? [
              {
                id: 7,
                name: 'Warehouse',
                tenant_id: 'default',
                config: {
                  big_query: {
                    connection_pool_size: 8,
                    dataset_id: 'analytics',
                    project_id: 'acme',
                  },
                },
              },
            ]
          : [],
      }),
  })
  const source = replicationPipelinesQueryOptions({ projectRef: 'default' })
  const target = replicationPipelinesQueryOptions({ projectRef: 'default', clusterId: 'target' })
  const targetDestination = replicationDestinationsQueryOptions({
    projectRef: 'default',
    clusterId: 'target',
  })
  await client.fetchQuery(source)
  await client.fetchQuery(targetDestination)
  await client.fetchQuery(target)
  completed = true
  await client.fetchQuery(target)
  await waitFor(() =>
    expect(client.getQueryData(source.queryKey)?.pipelines[0].lifecycle_state).toBe('moved')
  )
  expect(client.getQueryData(target.queryKey)?.pipelines[0].lifecycle_state).toBe('ready')
  expect(client.getQueryData(targetDestination.queryKey)?.destinations[0].name).toBe('Warehouse')
  const requestsAfterMove = targetRequests
  await client.fetchQuery(source)
  expect(targetRequests).toBe(requestsAfterMove)
  client.clear()
})
