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

const REF = 'project-ref'

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: REF }),
}))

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

  it('follows the cached bucket list while it stays mounted', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    })
    queryClient.setQueryData(listKey, { pages: [[privateBucket]], pageParams: [0] })

    const { result } = renderBucketInfo(queryClient)
    expect(result.current.bucket?.public).toBe(false)
    // Let the project query settle, so later re-renders can only come from the list changing
    await waitFor(() => expect(result.current.project.isSuccess).toBe(true))

    act(() => {
      queryClient.setQueryData(listKey, {
        pages: [[{ ...privateBucket, public: true }]],
        pageParams: [0],
      })
    })

    await waitFor(() => expect(result.current.bucket?.public).toBe(true))
    expect(bucketRequests).not.toHaveBeenCalled()
  })

  it('fetches the bucket once its cached list is invalidated', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 60_000, retry: false } },
    })
    queryClient.setQueryData(listKey, { pages: [[privateBucket]], pageParams: [0] })

    const { result } = renderBucketInfo(queryClient)
    expect(result.current.bucket?.public).toBe(false)
    // Let the project query settle, so later re-renders can only come from the list changing
    await waitFor(() => expect(result.current.project.isSuccess).toBe(true))

    await act(() =>
      queryClient.invalidateQueries({ queryKey: storageKeys.buckets(REF), refetchType: 'none' })
    )

    await waitFor(() => expect(result.current.bucket?.public).toBe(true))
    expect(bucketRequests).toHaveBeenCalledTimes(1)
  })
})
