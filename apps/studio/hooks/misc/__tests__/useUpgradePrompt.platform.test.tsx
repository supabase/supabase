import { QueryClient } from '@tanstack/react-query'
import { act, waitFor } from '@testing-library/react'
import type { platformComponents as components } from 'api-types'
import dayjs from 'dayjs'
import { HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { useUpgradePrompt } from '../useUpgradePrompt'
import { organizationKeys } from '@/data/organizations/keys'
import { projectKeys } from '@/data/projects/keys'
import { customRenderHook } from '@/tests/lib/custom-render'
import { addAPIMock } from '@/tests/lib/msw'

type ListEntitlementsResponse = components['schemas']['ListEntitlementsResponse_Output']

const ORG_SLUG = 'free-org'

const createOrgQueryClient = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  })
  queryClient.setQueryData(projectKeys.detail('default'), { organization_id: 1 })
  queryClient.setQueryData(organizationKeys.list(), [
    { id: 1, slug: ORG_SLUG, plan: { id: 'free' } },
  ])
  return queryClient
}

const entitlementsPayload = (days: number): ListEntitlementsResponse => ({
  entitlements: [
    {
      feature: { key: 'log.retention_days', type: 'numeric' },
      hasAccess: true,
      type: 'numeric',
      config: { enabled: true, unlimited: false, value: days, unit: 'days' },
    },
  ],
})

const mockEntitlements = (days: number, waitForRelease?: Promise<void>) => {
  let markResolved!: () => void
  const resolved = new Promise<void>((resolve) => {
    markResolved = resolve
  })
  addAPIMock({
    method: 'get',
    path: '/platform/organizations/:slug/entitlements',
    response: async () => {
      if (waitForRelease) await waitForRelease
      markResolved()
      return HttpResponse.json<ListEntitlementsResponse>(entitlementsPayload(days))
    },
  })
  return { resolved }
}

describe('useUpgradePrompt', () => {
  it('shows the prompt once entitlements resolve when from is outside retention', async () => {
    const oldFrom = dayjs().subtract(30, 'day').toISOString()
    let releaseEntitlements!: () => void
    const pendingEntitlements = new Promise<void>((resolve) => {
      releaseEntitlements = resolve
    })
    mockEntitlements(1, pendingEntitlements)

    const { result } = customRenderHook(() => useUpgradePrompt(oldFrom), {
      queryClient: createOrgQueryClient(),
    })

    // While entitlements are still pending, `from` is unchanged and the prompt stays hidden.
    expect(result.current.shouldShowUpgradePrompt).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)

    await act(async () => {
      releaseEntitlements()
    })

    await waitFor(() => {
      expect(result.current.shouldShowUpgradePrompt).toBe(true)
      expect(result.current.showUpgradePrompt).toBe(true)
    })
  })

  it('keeps the prompt hidden when from is within retention after entitlements resolve', async () => {
    const recentFrom = dayjs().subtract(1, 'hour').toISOString()
    const { resolved } = mockEntitlements(7)

    const { result } = customRenderHook(() => useUpgradePrompt(recentFrom), {
      queryClient: createOrgQueryClient(),
    })

    await resolved
    await act(async () => {})

    expect(result.current.shouldShowUpgradePrompt).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)
  })

  it('stays dismissed until from changes to another out-of-retention date', async () => {
    const firstOldFrom = dayjs().subtract(30, 'day').toISOString()
    const secondOldFrom = dayjs().subtract(45, 'day').toISOString()
    let currentFrom = firstOldFrom
    mockEntitlements(7)

    const { result, rerender } = customRenderHook(() => useUpgradePrompt(currentFrom), {
      queryClient: createOrgQueryClient(),
    })

    await waitFor(() => expect(result.current.showUpgradePrompt).toBe(true))

    act(() => {
      result.current.setShowUpgradePrompt(false)
    })
    expect(result.current.showUpgradePrompt).toBe(false)

    // Unrelated rerender with the same `from` should not reopen the dismissed prompt.
    rerender()
    expect(result.current.showUpgradePrompt).toBe(false)

    // Changing `from` to another out-of-retention timestamp reopens the prompt.
    currentFrom = secondOldFrom
    rerender()
    await waitFor(() => expect(result.current.showUpgradePrompt).toBe(true))
  })

  it('stays hidden when from is empty', async () => {
    const { resolved } = mockEntitlements(1)

    const { result } = customRenderHook(() => useUpgradePrompt(''), {
      queryClient: createOrgQueryClient(),
    })

    await resolved
    await act(async () => {})

    expect(result.current.shouldShowUpgradePrompt).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)
  })
})
