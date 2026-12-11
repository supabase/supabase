import { act, waitFor } from '@testing-library/react'
import { HttpResponse } from 'msw'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useApplyPrivilegeOperations, type PrivilegeOperation } from './Privileges.utils'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

const { mockUseSelectedProjectQuery } = vi.hoisted(() => ({
  mockUseSelectedProjectQuery: vi.fn(),
}))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: mockUseSelectedProjectQuery,
}))

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const GRANT_SELECT_ON_COLUMN: PrivilegeOperation = {
  object: 'column',
  type: 'grant',
  id: '16384.2',
  grantee: 'anon',
  privilege_type: 'SELECT',
}

describe('useApplyPrivilegeOperations', () => {
  beforeEach(() => {
    vi.mocked(toast.error).mockClear()
    mockUseSelectedProjectQuery.mockReturnValue({
      data: { id: 1, ref: 'default', name: 'default', connectionString: 'encrypted' },
    })
  })

  it('shows an error and stops loading when a GRANT fails', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: async ({ request }) => {
        const { query } = (await request.json()) as { query: string }
        if (/grant/i.test(query)) {
          return HttpResponse.json(
            { message: 'column "email" of relation "profiles" does not exist' },
            { status: 400 }
          )
        }
        return HttpResponse.json([])
      },
    })
    const onSuccess = vi.fn()

    const { result } = customRenderHook(() =>
      useApplyPrivilegeOperations({ schema: 'public', table: 'profiles', onSuccess })
    )

    await act(() => result.current.apply([GRANT_SELECT_ON_COLUMN]))

    expect(result.current.isLoading).toBe(false)
    expect(onSuccess).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith(
      expect.stringContaining('column "email" of relation "profiles" does not exist')
    )
  })

  it('calls onSuccess when every statement succeeds', async () => {
    addAPIMock({
      method: 'post',
      path: '/platform/pg-meta/:ref/query',
      response: () => HttpResponse.json([]),
    })
    const onSuccess = vi.fn()

    const { result } = customRenderHook(() =>
      useApplyPrivilegeOperations({ schema: 'public', table: 'profiles', onSuccess })
    )

    await act(() => result.current.apply([GRANT_SELECT_ON_COLUMN]))

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1))
    expect(result.current.isLoading).toBe(false)
    expect(toast.error).not.toHaveBeenCalled()
  })
})
