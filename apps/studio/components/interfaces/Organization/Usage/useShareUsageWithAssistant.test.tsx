import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useShareUsageWithAssistant } from './useShareUsageWithAssistant'
import { useAssistantScope } from '@/hooks/misc/useAssistantScope'
import type { AssistantScope } from '@/lib/ai/assistant-scope'

vi.mock('@/hooks/misc/useAssistantScope', () => ({ useAssistantScope: vi.fn() }))

const assistantState = vi.hoisted(() => ({
  context: {} as Record<string, unknown>,
  setContext(partial: Record<string, unknown>) {
    this.context = { ...this.context, ...partial }
  },
}))
vi.mock('@/state/ai-assistant-state', () => ({ useAiAssistantState: () => assistantState }))

const selection = {
  startDate: '2026-12-01T00:00:00.000Z',
  endDate: '2026-12-31T00:00:00.000Z',
  currentBillingCycleSelected: true,
  projectRef: undefined,
}
const org: AssistantScope = { type: 'org', orgSlug: 'acme' }
const none: AssistantScope = { type: 'none' }

describe('useShareUsageWithAssistant', () => {
  beforeEach(() => {
    assistantState.context = {}
    vi.mocked(useAssistantScope).mockReturnValue(org)
  })

  it('publishes the selection and clears it when the page unmounts', () => {
    const { unmount } = renderHook(() =>
      useShareUsageWithAssistant({ ...selection, isShown: true })
    )

    expect(assistantState.context.orgUsage).toEqual(selection)

    unmount()

    expect(assistantState.context.orgUsage).toBeUndefined()
  })

  it('publishes the selection again when the Assistant scope comes back', () => {
    const { rerender } = renderHook(() =>
      useShareUsageWithAssistant({ ...selection, isShown: true })
    )

    // The provider drops the context while the Assistant has no scope
    vi.mocked(useAssistantScope).mockReturnValue(none)
    rerender()
    assistantState.context = {}

    vi.mocked(useAssistantScope).mockReturnValue(org)
    rerender()

    expect(assistantState.context.orgUsage).toEqual(selection)
  })

  it('publishes nothing while the page is not showing usage for the selection', () => {
    const { rerender } = renderHook(
      ({ isShown }) => useShareUsageWithAssistant({ ...selection, isShown }),
      { initialProps: { isShown: false } }
    )

    expect(assistantState.context.orgUsage).toBeUndefined()

    rerender({ isShown: true })

    expect(assistantState.context.orgUsage).toEqual(selection)
  })
})
