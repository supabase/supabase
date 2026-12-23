import { act, renderHook } from '@testing-library/react'
import dayjs from 'dayjs'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCheckEntitlements } from '../useCheckEntitlements'
import { useUpgradePrompt } from '../useUpgradePrompt'

vi.mock('../useCheckEntitlements', () => ({
  useCheckEntitlements: vi.fn(),
}))

const mockUseCheckEntitlements = vi.mocked(useCheckEntitlements)

function setRetentionDays(days: number | undefined) {
  mockUseCheckEntitlements.mockReturnValue({
    getEntitlementNumericValue: () => days,
  } as ReturnType<typeof useCheckEntitlements>)
}

describe('useUpgradePrompt', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows the prompt once entitlements resolve when from is outside retention', () => {
    const oldFrom = dayjs().subtract(30, 'day').toISOString()
    setRetentionDays(undefined)

    const { result, rerender } = renderHook(({ from }) => useUpgradePrompt(from), {
      initialProps: { from: oldFrom },
    })

    expect(result.current.shouldShowUpgradePrompt).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)

    // Entitlements finish loading while `from` stays the same.
    setRetentionDays(1)
    rerender({ from: oldFrom })

    expect(result.current.shouldShowUpgradePrompt).toBe(true)
    expect(result.current.showUpgradePrompt).toBe(true)
  })

  it('keeps the prompt hidden when from is within retention after entitlements resolve', () => {
    const recentFrom = dayjs().subtract(1, 'hour').toISOString()
    setRetentionDays(undefined)

    const { result, rerender } = renderHook(({ from }) => useUpgradePrompt(from), {
      initialProps: { from: recentFrom },
    })

    setRetentionDays(7)
    rerender({ from: recentFrom })

    expect(result.current.shouldShowUpgradePrompt).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)
  })

  it('stays dismissed until from changes to another out-of-retention date', () => {
    const firstOldFrom = dayjs().subtract(30, 'day').toISOString()
    const secondOldFrom = dayjs().subtract(45, 'day').toISOString()
    setRetentionDays(7)

    const { result, rerender } = renderHook(({ from }) => useUpgradePrompt(from), {
      initialProps: { from: firstOldFrom },
    })

    expect(result.current.showUpgradePrompt).toBe(true)

    act(() => {
      result.current.setShowUpgradePrompt(false)
    })
    expect(result.current.showUpgradePrompt).toBe(false)

    // Unrelated rerender with the same `from` should not reopen the dismissed prompt.
    rerender({ from: firstOldFrom })
    expect(result.current.showUpgradePrompt).toBe(false)

    // Changing `from` to another out-of-retention timestamp reopens the prompt.
    rerender({ from: secondOldFrom })
    expect(result.current.showUpgradePrompt).toBe(true)
  })

  it('stays hidden when from is empty', () => {
    setRetentionDays(1)

    const { result } = renderHook(({ from }) => useUpgradePrompt(from), {
      initialProps: { from: '' },
    })

    expect(result.current.shouldShowUpgradePrompt).toBe(false)
    expect(result.current.showUpgradePrompt).toBe(false)
  })
})
