import { QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { expect, test } from 'vitest'

import { usePipelineLifecycleState } from './usePipelineLifecycleState'
import type { ReplicationClustersData } from '@/data/replication/clusters-query'
import { replicationKeys } from '@/data/replication/keys'
import type { ReplicationPipelinesData } from '@/data/replication/pipelines-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

const Lifecycle = () => {
  const state = usePipelineLifecycleState(
    'default',
    { id: '42', lifecycle_state: 'ready' },
    undefined
  )
  return <output>{state}</output>
}

test('keeps actions locked after a missing regional lookup fails and unlocks after retry', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData<ReplicationClustersData>(replicationKeys.clusters(), {
    default_cluster_id: 'source',
    regions: ['source', 'target'].map((cluster_id) => ({
      cluster_id,
      region_name: cluster_id,
      region_code: 'eu-central-1',
      accepts_new_pipelines: true,
    })),
  })
  let shouldFail = true
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/pipelines',
    response: ({ request }) =>
      shouldFail && new URL(request.url).searchParams.get('cluster_id') === 'target'
        ? HttpResponse.json<APIErrorBody>({ message: 'feature flag is required' }, { status: 503 })
        : HttpResponse.json<ReplicationPipelinesData>({ pipelines: [] }),
  })
  customRender(<Lifecycle />, { queryClient: client })
  const targetKey = replicationKeys.pipelines('default', 'target')
  await waitFor(() => expect(client.getQueryState(targetKey)?.status).toBe('error'))
  expect(screen.getByRole('status')).toHaveTextContent('unknown')
  shouldFail = false
  await act(() => client.invalidateQueries({ queryKey: targetKey }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('ready'))
  client.clear()
})
