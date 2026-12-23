import { QueryClient } from '@tanstack/react-query'
import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { type Bucket, useBucketInfoQueryPreferCached } from './buckets-query'
import { storageKeys } from './keys'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const REF = 'default'

const privateBucket: Bucket = {
  id: 'avatars',
  name: 'avatars',
  public: false,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  owner: '',
  type: 'STANDARD',
}

const listKey = storageKeys.bucketsList(REF, { limit: 100, sortColumn: 'name', sortOrder: 'asc' })

const renderBucketInfo = (queryClient: QueryClient) =>
  customRenderHook(
    () => ({
      bucket: useBucketInfoQueryPreferCached('avatars', REF),
      project: useSelectedProjectQuery(),
    }),
    { queryClient }
  )

describe('useBucketInfoQueryPreferCached', () => {
  const bucketRequests = vi.fn()

  beforeEach(() => {
    bucketRequests.mockClear()
    mockProjectGrantContext({ ref: REF })
    addAPIMock({
      method: 'get',
      path: '/platform/storage/:ref/buckets/:id',
      response: () => {
        bucketRequests()
        return HttpResponse.json<Bucket>({ ...privateBucket, public: true })
      },
    })
  })

  it('serves a fresh cached list without requesting the bucket', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    })
    queryClient.setQueryData(listKey, { pages: [[privateBucket]], pageParams: [0] })

    const { result } = renderBucketInfo(queryClient)
    expect(result.current.bucket?.public).toBe(false)
    // Let the project query settle, so a request would have been sent by now
    await waitFor(() => expect(result.current.project.isSuccess).toBe(true))

    expect(result.current.bucket?.public).toBe(false)
    expect(bucketRequests).not.toHaveBeenCalled()
  })

  it('refreshes a bucket seeded from a list older than staleTime', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    })
    queryClient.setQueryData(
      listKey,
      { pages: [[privateBucket]], pageParams: [0] },
      { updatedAt: Date.now() - 120_000 }
    )

    const { result } = renderBucketInfo(queryClient)
    expect(result.current.bucket?.public).toBe(false)

    await waitFor(() => expect(result.current.bucket?.public).toBe(true))
    expect(bucketRequests).toHaveBeenCalledTimes(1)
  })

  it('refetches the bucket when the project buckets are invalidated', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    })
    queryClient.setQueryData(listKey, { pages: [[privateBucket]], pageParams: [0] })

    const { result } = renderBucketInfo(queryClient)
    await waitFor(() => expect(result.current.project.isSuccess).toBe(true))
    expect(bucketRequests).not.toHaveBeenCalled()

    // Bucket mutations invalidate the whole `buckets` prefix, which covers the single bucket key
    await act(() => queryClient.invalidateQueries({ queryKey: storageKeys.buckets(REF) }))

    await waitFor(() => expect(result.current.bucket?.public).toBe(true))
    expect(bucketRequests).toHaveBeenCalledTimes(1)
  })

  it('seeds only from the last loaded page, whose fetch time the list timestamp reflects', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    })
    // The second page was just fetched, which advances the list's timestamp, but page one was not
    queryClient.setQueryData(listKey, {
      pages: [[privateBucket], [{ ...privateBucket, id: 'photos', name: 'photos' }]],
      pageParams: [0, 1],
    })

    const { result } = renderBucketInfo(queryClient)

    expect(result.current.bucket).toBeUndefined()
    await waitFor(() => expect(result.current.bucket?.public).toBe(true))
    expect(bucketRequests).toHaveBeenCalledTimes(1)
  })
})
