import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { UserImpersonationSelector } from './UserImpersonationSelector'
import type { RoleImpersonationController } from '@/state/role-impersonation-state'
import { customRender } from '@/tests/lib/custom-render'

const { track } = vi.hoisted(() => ({ track: vi.fn() }))

vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => track }))
vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({ data: { ref: 'default', connectionString: '' } }),
}))
vi.mock('@/hooks/misc/useCustomAccessTokenHookDetails', () => ({
  useCustomAccessTokenHookDetails: () => undefined,
}))
vi.mock('@/data/auth/users-infinite-query', () => ({
  useUsersInfiniteQuery: () => ({
    data: { pages: [{ result: [] }] },
    isSuccess: true,
    isPending: false,
    isError: false,
    error: null,
    isFetching: false,
    isPlaceholderData: false,
  }),
}))

const createState = (setRole: RoleImpersonationController['setRole']) =>
  ({ role: undefined, claims: undefined, setRole }) as RoleImpersonationController

const applyExternalUser = async () => {
  const user = userEvent.setup()
  await user.click(screen.getByRole('radio', { name: 'External' }))
  await user.type(screen.getByPlaceholderText('External user ID'), 'user_123')
  await user.click(screen.getByRole('button', { name: 'Apply' }))
}

describe('UserImpersonationSelector telemetry', () => {
  beforeEach(() => {
    track.mockClear()
  })

  test('tracks the authenticated role once the user is applied', async () => {
    const setRole = vi.fn().mockResolvedValue(undefined)
    customRender(
      <UserImpersonationSelector state={createState(setRole)} telemetrySurface="sql_editor" />
    )

    await applyExternalUser()

    await waitFor(() =>
      expect(track).toHaveBeenCalledWith('role_impersonation_updated', {
        role: 'authenticated',
        surface: 'sql_editor',
      })
    )
    expect(track).toHaveBeenCalledTimes(1)
  })

  test('does not track when applying the user fails', async () => {
    const setRole = vi.fn().mockRejectedValue(new Error('nope'))
    customRender(
      <UserImpersonationSelector state={createState(setRole)} telemetrySurface="sql_editor" />
    )

    await applyExternalUser()

    await waitFor(() => expect(setRole).toHaveBeenCalled())
    expect(track).not.toHaveBeenCalled()
  })

  test('tracks nothing without a telemetry surface', async () => {
    const setRole = vi.fn().mockResolvedValue(undefined)
    customRender(<UserImpersonationSelector state={createState(setRole)} />)

    await applyExternalUser()

    await waitFor(() => expect(setRole).toHaveBeenCalled())
    expect(track).not.toHaveBeenCalled()
  })
})
