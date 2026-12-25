import { QueryClient } from '@tanstack/react-query'
import { waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { authKeys } from './keys'
import { useUserQuery } from './user-query'
import type { User } from './users-infinite-query'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const REF = 'default'
const USER_ID = '11111111-1111-1111-1111-111111111111'

const listedUser: User = {
  id: USER_ID,
  email: 'listed@example.com',
  providers: ['email'],
  created_at: '2026-01-01T12:00:00Z',
  updated_at: '2026-01-02T12:00:00Z',
}

const listKey = authKeys.usersInfinite(REF, { sort: 'created_at', order: 'desc' })
const seedList = (queryClient: QueryClient, user: User, options?: { updatedAt: number }) =>
  queryClient.setQueryData(
    listKey,
    { pages: [{ result: [user] }], pageParams: [undefined] },
    options
  )

describe('useUserQuery', () => {
  const userRequests = vi.fn()

  const render = (queryClient: QueryClient) =>
    customRenderHook(() => useUserQuery({ projectRef: REF, userId: USER_ID }), { queryClient })

  const newQueryClient = () =>
    new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: false } } })

  beforeEach(() => {
    userRequests.mockClear()
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => {
        userRequests()
        return HttpResponse.json<User[]>([{ ...listedUser, email: 'fetched@example.com' }])
      },
    })
  })

  it('serves a user from a fresh cached list without a request', async () => {
    const queryClient = newQueryClient()
    seedList(queryClient, listedUser)

    const { result } = render(queryClient)

    expect(result.current.data?.email).toBe('listed@example.com')
    await waitFor(() => expect(queryClient.isFetching()).toBe(0))
    expect(userRequests).not.toHaveBeenCalled()
  })

  it('refreshes a user seeded from a list older than staleTime', async () => {
    const queryClient = newQueryClient()
    seedList(queryClient, listedUser, { updatedAt: Date.now() - 120_000 })

    const { result } = render(queryClient)

    expect(result.current.data?.email).toBe('listed@example.com')
    await waitFor(() => expect(result.current.data?.email).toBe('fetched@example.com'))
    expect(userRequests).toHaveBeenCalledTimes(1)
  })

  it('fetches the user when the cached row lacks updated_at', async () => {
    const queryClient = newQueryClient()
    // The improved search list does not select `updated_at`, which the user panel displays
    seedList(queryClient, { ...listedUser, updated_at: undefined })

    const { result } = render(queryClient)

    expect(result.current.data).toBeUndefined()
    await waitFor(() => expect(result.current.data?.email).toBe('fetched@example.com'))
    expect(userRequests).toHaveBeenCalledTimes(1)
  })

  it('fetches the user when the cached list has been invalidated', async () => {
    const queryClient = newQueryClient()
    seedList(queryClient, listedUser)
    await queryClient.invalidateQueries({
      queryKey: authKeys.usersInfinite(REF),
      refetchType: 'none',
    })

    const { result } = render(queryClient)

    expect(result.current.data).toBeUndefined()
    await waitFor(() => expect(result.current.data?.email).toBe('fetched@example.com'))
    expect(userRequests).toHaveBeenCalledTimes(1)
  })

  it('seeds only from the last loaded page, whose fetch time the list timestamp reflects', async () => {
    const queryClient = newQueryClient()
    const otherUser: User = { ...listedUser, id: '22222222-2222-2222-2222-222222222222' }
    // The second page was just fetched, which advances the list's timestamp, but page one was not
    queryClient.setQueryData(listKey, {
      pages: [{ result: [listedUser] }, { result: [otherUser] }],
      pageParams: [undefined, 1],
    })

    const { result } = render(queryClient)

    expect(result.current.data).toBeUndefined()
    await waitFor(() => expect(result.current.data?.email).toBe('fetched@example.com'))
    expect(userRequests).toHaveBeenCalledTimes(1)
  })
})
