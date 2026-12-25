import { QueryClient } from '@tanstack/react-query'
import { waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useSelectedBucket } from './useSelectedBucket'
import { type Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

const REF = 'project-ref'

vi.mock('common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('common')>()),
  useParams: () => ({ ref: REF, bucketId: 'avatars' }),
}))

const bucket: Bucket = {
  id: 'avatars',
  name: 'avatars',
  public: false,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  owner: '',
  type: 'STANDARD',
}

// Same defaults as the app, so a list fetched moments ago counts as fresh
const createQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: false } } })

describe('useSelectedBucket', () => {
  const bucketRequests = vi.fn()

  beforeEach(() => {
    bucketRequests.mockClear()
    mockProjectGrantContext({ ref: REF })
    addAPIMock({
      method: 'get',
      path: '/platform/storage/:ref/buckets/:id',
      response: () => {
        bucketRequests()
        return HttpResponse.json<Bucket>(bucket)
      },
    })
  })

  const cacheSortedList = (queryClient: QueryClient) =>
    // The buckets page stores its list under a key that includes sort and page size
    queryClient.setQueryData(
      storageKeys.bucketsList(REF, { limit: 100, sortColumn: 'name', sortOrder: 'asc' }),
      { pages: [[bucket]], pageParams: [0] }
    )

  const renderSelectedBucket = (queryClient: QueryClient) =>
    customRenderHook(
      () => ({ selected: useSelectedBucket(), project: useSelectedProjectQuery() }),
      { queryClient }
    )

  it('uses a cached bucket list, whatever its sort order, without a single-bucket request', async () => {
    const queryClient = createQueryClient()
    cacheSortedList(queryClient)

    const { result } = renderSelectedBucket(queryClient)

    expect(result.current.selected.data).toEqual(bucket)
    expect(result.current.selected.isSuccess).toBe(true)

    // Once the project is active the bucket query is enabled; it should still stay on the cache
    await waitFor(() => expect(result.current.project.isSuccess).toBe(true))
    expect(result.current.selected.isFetching).toBe(false)
    expect(bucketRequests).not.toHaveBeenCalled()
  })

  it('refetches when the cached list is older than the stale time', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { staleTime: 0, retry: false } },
    })
    cacheSortedList(queryClient)

    const { result } = renderSelectedBucket(queryClient)

    expect(result.current.selected.data).toEqual(bucket)
    await waitFor(() => expect(bucketRequests).toHaveBeenCalledTimes(1))
  })

  it('ignores a cached list that has been invalidated, such as after the bucket was edited', async () => {
    const queryClient = createQueryClient()
    cacheSortedList(queryClient)
    await queryClient.invalidateQueries({
      queryKey: storageKeys.buckets(REF),
      refetchType: 'none',
    })

    const { result } = renderSelectedBucket(queryClient)

    expect(result.current.selected.data).toBeUndefined()
    await waitFor(() => expect(result.current.selected.data).toEqual(bucket))
    expect(bucketRequests).toHaveBeenCalledTimes(1)
  })

  it('fetches the bucket when no bucket list is cached, such as on a deep link', async () => {
    const { result } = customRenderHook(() => useSelectedBucket(), {
      queryClient: createQueryClient(),
    })

    expect(result.current.data).toBeUndefined()
    await waitFor(() => expect(result.current.data).toEqual(bucket))
    expect(bucketRequests).toHaveBeenCalledTimes(1)
  })
})
