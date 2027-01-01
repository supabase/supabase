import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockIntersectionObserver } from 'jsdom-testing-mocks'
import { HttpResponse } from 'msw'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { BucketsPicker } from './BucketsPicker'
import type { Bucket } from '@/data/storage/buckets-query'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, type APIErrorBody } from '@/tests/lib/msw'
import { createMockProfileContext } from '@/tests/lib/profile-helpers'
import { mockProjectGrantContext } from '@/tests/lib/project-grant-mocks'

mockIntersectionObserver()

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
})

it('lets you clear a failed search and select a bucket without reopening the picker', async () => {
  const user = userEvent.setup({
    advanceTimers: (delay) => act(() => vi.advanceTimersByTimeAsync(delay)),
  })
  const onSelectBucket = vi.fn()
  const bucket = {
    id: 'media',
    name: 'media',
    owner: '',
    public: true,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  }

  mockProjectGrantContext({ ref: 'default' })
  addAPIMock({
    method: 'post',
    path: '/platform/pg-meta/:ref/query',
    response: () => new HttpResponse(null, { status: 201 }),
  })
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref/config/storage',
    response: {
      capabilities: { iceberg_catalog: false, list_v2: false, object_versioning: false },
      external: { upstreamTarget: 'main' },
      features: {
        icebergCatalog: { enabled: false, maxCatalogs: 0, maxNamespaces: 0, maxTables: 0 },
        imageTransformation: { enabled: false },
        s3Protocol: { enabled: false },
        purgeCache: { enabled: false },
        vectorBuckets: { enabled: false, maxBuckets: 0, maxIndexes: 0 },
      },
      fileSizeLimit: 0,
      migrationVersion: 'v1',
    },
  })
  addAPIMock({
    method: 'get',
    path: '/platform/storage/:ref/buckets',
    response: ({ request }) =>
      new URL(request.url).searchParams.get('search') === 'brand'
        ? HttpResponse.json<APIErrorBody>({ message: 'Bucket search failed' }, { status: 400 })
        : HttpResponse.json<Bucket[]>([bucket]),
  })

  customRender(<BucketsPicker onSelectBucket={onSelectBucket} />, {
    profileContext: createMockProfileContext(),
  })
  await act(() => vi.advanceTimersByTimeAsync(0))
  await screen.findByText('media')
  const search = screen.getByPlaceholderText('Search for a bucket')
  await user.click(search)
  await user.paste('brand')
  await act(() => vi.advanceTimersByTimeAsync(250))

  await screen.findByText('Failed to retrieve buckets')
  expect(screen.queryByText('media')).not.toBeInTheDocument()
  expect(screen.getByPlaceholderText('Search for a bucket')).toHaveValue('brand')
  expect(search).toHaveFocus()

  await user.clear(search)
  await act(() => vi.advanceTimersByTimeAsync(250))
  await user.click(await screen.findByText('media'))
  expect(onSelectBucket).toHaveBeenCalledWith(bucket)
})
