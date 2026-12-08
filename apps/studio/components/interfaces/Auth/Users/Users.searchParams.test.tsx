import { getRouteApi } from '@tanstack/react-router'
import { waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createRef } from 'react'
import type { DataGridHandle } from 'react-data-grid'
import { describe, expect, it, vi } from 'vitest'

import { useAuthUsersShortcuts } from './useAuthUsersShortcuts'
import { Route as AuthUsersRoute } from '@/routes/project/$ref/auth/users'
import { customRenderHook } from '@/tests/lib/custom-render'

const authUsersRouteApi = getRouteApi('/project/$ref/auth/users')
const authUsersSearchValidator = AuthUsersRoute.options.validateSearch
const authUsersSearchMiddlewares = AuthUsersRoute.options.search?.middlewares

describe('authUsersSearchSchema', () => {
  it('parses legacy CSV and repeated-key bookmarks for columns and providers and preserves UserLogs f filter', () => {
    const { result } = customRenderHook(() => authUsersRouteApi.useSearch(), {
      routeId: '/project/$ref/auth/users',
      initialUrl:
        '/project/default/auth/users?columns=email,phone&providers=google&providers=github&f=%7B%22search_query%22%3A%22u1%22%7D&show=u1',
      searchValidator: authUsersSearchValidator,
      searchMiddlewares: authUsersSearchMiddlewares,
    })

    expect(result.current).toEqual({
      filter: 'email',
      userType: 'all',
      keywords: '',
      sortBy: 'created_at:desc',
      columns: ['email', 'phone'],
      providers: ['google', 'github'],
      show: 'u1',
      invite: false,
      new: false,
      f: { search_query: 'u1' },
    })
  })

  it('falls back per-field on malformed enum params without discarding valid sibling params', () => {
    const { result } = customRenderHook(() => authUsersRouteApi.useSearch(), {
      routeId: '/project/$ref/auth/users',
      initialUrl:
        '/project/default/auth/users?filter=bogus&userType=bogus&sortBy=id&keywords=alice&show=u1',
      searchValidator: authUsersSearchValidator,
      searchMiddlewares: authUsersSearchMiddlewares,
    })

    expect(result.current).toMatchObject({
      filter: 'email',
      userType: 'all',
      sortBy: 'created_at:desc',
      keywords: 'alice',
      show: 'u1',
    })
  })

  it('resets keywords, userType, and providers in one atomic URL update via shortcut without dropping show or sortBy', async () => {
    const user = userEvent.setup()
    const setSearch = vi.fn()
    const { router } = customRenderHook(
      () =>
        useAuthUsersShortcuts({
          gridRef: createRef<DataGridHandle>(),
          searchInputRef: createRef<HTMLInputElement>(),
          users: [],
          selectedUsers: new Set(),
          setSelectedUsers: vi.fn(),
          setSearch,
          onRefresh: vi.fn(),
        }),
      {
        routeId: '/project/$ref/auth/users',
        initialUrl:
          '/project/default/auth/users?keywords=alice&userType=verified&providers=google,github&show=u1&sortBy=email:asc',
        searchValidator: authUsersSearchValidator,
        searchMiddlewares: authUsersSearchMiddlewares,
      }
    )

    const replaceSpy = vi.spyOn(router.history, 'replace')
    const pushSpy = vi.spyOn(router.history, 'push')

    await user.keyboard('fc')

    await waitFor(() => {
      const params = new URLSearchParams(router.state.location.searchStr)
      expect(params.get('keywords')).toBeNull()
      expect(params.get('userType')).toBeNull()
      expect(params.getAll('providers')).toEqual([])
      expect(params.get('show')).toBe('u1')
      expect(params.get('sortBy')).toBe('email:asc')
    })

    expect(setSearch).toHaveBeenCalledWith('')
    expect(replaceSpy).toHaveBeenCalledTimes(1)
    expect(pushSpy).not.toHaveBeenCalled()
  })
})
