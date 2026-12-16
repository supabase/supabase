import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { components } from 'api-types'
import { HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'

import { usePipelineCreationSourceAvailability } from './usePipelineCreationSourceAvailability'
import { replicationKeys } from '@/data/replication/keys'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'

vi.mock('@/components/interfaces/Database/Replication/useReplicationClusters', () => {
  const clusters = [
    { clusterId: undefined, regionName: undefined, regionCode: null, isDefault: true },
  ]
  return {
    useReplicationClusters: () => ({
      clusters,
      error: null,
      refetch: vi.fn(),
      hasMultipleRegions: false,
      isDiscovering: false,
    }),
  }
})

type Sources = components['schemas']['SourcesResponse_Output']
const projectRef = 'default'
const withSource: Sources = {
  sources: [
    {
      id: 1,
      name: projectRef,
      tenant_id: 'tenant',
      config: { host: 'localhost', port: 5432, name: 'postgres', username: 'postgres' },
    },
  ],
}
const withoutSource: Sources = { sources: [] }

let respond: () => Promise<Response> | Response

beforeEach(() => {
  addAPIMock({
    method: 'get',
    path: '/platform/replication/:ref/sources',
    response: () => respond(),
  })
})

const ok = (body: Sources) => () => HttpResponse.json<Sources>(body)
// A 503 feature-flag error is the one failure the sources query does not retry.
const fail = () =>
  HttpResponse.json<APIErrorBody>({ message: 'feature flag is required' }, { status: 503 })

const setup = (initial: { enabled: boolean } = { enabled: true }) => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const hook = renderHook(
    ({ enabled }) => usePipelineCreationSourceAvailability({ projectRef, enabled }),
    { wrapper, initialProps: initial }
  )
  return { queryClient, ...hook }
}

test('reports the source once a fresh fetch confirms it', async () => {
  respond = ok(withSource)
  const { result } = setup()

  expect(result.current).toMatchObject({ hasSource: false, isPending: true })
  await waitFor(() => expect(result.current.hasSource).toBe(true))
  expect(result.current.isPending).toBe(false)
})

test('does not trust a stale cached source when the fetch fails', async () => {
  respond = fail
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(replicationKeys.sources(projectRef), withSource)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(
    () => usePipelineCreationSourceAvailability({ projectRef, enabled: true }),
    { wrapper }
  )

  await waitFor(() => expect(result.current.isPending).toBe(false))
  expect(result.current.hasSource).toBe(false)
  expect(result.current.error).toBeDefined()
})

test('does not trust a stale cached source while the fresh fetch is in flight', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  respond = async () => {
    await gate
    return HttpResponse.json<Sources>(withoutSource)
  }
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(replicationKeys.sources(projectRef), withSource)
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(
    () => usePipelineCreationSourceAvailability({ projectRef, enabled: true }),
    { wrapper }
  )

  expect(result.current).toMatchObject({ hasSource: false, isPending: true })
  release()
  await waitFor(() => expect(result.current.isPending).toBe(false))
  expect(result.current.hasSource).toBe(false)
})

test('keeps the source after a verified source fails a background refetch', async () => {
  respond = ok(withSource)
  const { result, queryClient } = setup()
  await waitFor(() => expect(result.current.hasSource).toBe(true))

  respond = fail
  await act(async () => {
    await queryClient.refetchQueries({ queryKey: replicationKeys.sources(projectRef) })
  })

  expect(queryClient.getQueryState(replicationKeys.sources(projectRef))?.status).toBe('error')
  expect(result.current).toMatchObject({ hasSource: true, isPending: false, error: undefined })
})

test('drops the source when a later refetch succeeds without it', async () => {
  respond = ok(withSource)
  const { result, queryClient } = setup()
  await waitFor(() => expect(result.current.hasSource).toBe(true))

  respond = ok(withoutSource)
  await act(async () => {
    await queryClient.refetchQueries({ queryKey: replicationKeys.sources(projectRef) })
  })

  await waitFor(() => expect(result.current.hasSource).toBe(false))
})

test('waits for a fresh fetch again when re-enabled with cached data', async () => {
  respond = ok(withSource)
  const { result, rerender } = setup()
  await waitFor(() => expect(result.current.hasSource).toBe(true))

  rerender({ enabled: false })
  expect(result.current.hasSource).toBe(false)

  let release!: () => void
  const gate = new Promise<void>((resolve) => (release = resolve))
  respond = async () => {
    await gate
    return HttpResponse.json<Sources>(withSource)
  }
  rerender({ enabled: true })

  expect(result.current).toMatchObject({ hasSource: false, isPending: true })
  release()
  await waitFor(() => expect(result.current.hasSource).toBe(true))
})

test('after a failed re-enable, a cached source from before is not trusted', async () => {
  respond = ok(withSource)
  const { result, rerender } = setup()
  await waitFor(() => expect(result.current.hasSource).toBe(true))

  rerender({ enabled: false })
  respond = fail
  rerender({ enabled: true })

  await waitFor(() => expect(result.current.isPending).toBe(false))
  expect(result.current.hasSource).toBe(false)
  expect(result.current.error).toBeDefined()
})
