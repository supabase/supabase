import { QueryClient } from '@tanstack/react-query'
import { waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useSelectedBucket } from './useSelectedBucket'
import { type Bucket } from '@/data/storage/buckets-query'
import { storageKeys } from '@/data/storage/keys'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'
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

  it('uses a cached bucket list, whatever its sort order, without a single-bucket request', async () => {
    const queryClient = createQueryClient()
    // The buckets page stores its list under a key that includes sort and page size
    queryClient.setQueryData(
      storageKeys.bucketsList(REF, { limit: 100, sortColumn: 'name', sortOrder: 'asc' }),
      { pages: [[bucket]], pageParams: [0] }
    )

    let onResponse: (args: { request: Request }) => void = () => {}
    const projectLoaded = new Promise<void>((resolve) => {
      onResponse = ({ request }) => {
        if (new URL(request.url).pathname.endsWith(`/platform/projects/${REF}`)) resolve()
      }
      mswServer.events.on('response:mocked', onResponse)
    })

    const { result } = customRenderHook(() => useSelectedBucket(), { queryClient })

    expect(result.current.data).toEqual(bucket)
    expect(result.current.isSuccess).toBe(true)

    // The query becomes enabled once the project is active; it should still stay on the cache
    await projectLoaded
    mswServer.events.removeListener('response:mocked', onResponse)
    await waitFor(() => expect(result.current.isFetching).toBe(false))
    expect(bucketRequests).not.toHaveBeenCalled()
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
