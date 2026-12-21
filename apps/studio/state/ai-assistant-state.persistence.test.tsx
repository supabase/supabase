import { render, waitFor } from '@testing-library/react'
import { useContext } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  AiAssistantStateContext,
  AiAssistantStateContextProvider,
  type AiAssistantState,
} from './ai-assistant-state'
import type { AssistantScope } from '@/lib/ai/assistant-scope'

const { mockPut } = vi.hoisted(() => ({ mockPut: vi.fn() }))

let currentScope: AssistantScope = { type: 'org', orgSlug: 'acme' }

vi.mock('@/hooks/misc/useAssistantScope', () => ({
  useAssistantScope: () => currentScope,
}))

// jsdom has no IndexedDB. A fake store records writes so they can be asserted.
vi.mock('idb', () => ({
  openDB: async () => ({ get: async () => undefined, put: mockPut, clear: async () => {} }),
}))

describe('AiAssistantStateContextProvider persistence', () => {
  beforeEach(() => {
    currentScope = { type: 'org', orgSlug: 'acme' }
    mockPut.mockClear()
  })

  it("writes the outgoing scope's latest change under its own key when the scope switches", async () => {
    let state: AiAssistantState | undefined
    const Probe = () => {
      state = useContext(AiAssistantStateContext)
      return null
    }
    const tree = () => (
      <AiAssistantStateContextProvider>
        <Probe />
      </AiAssistantStateContextProvider>
    )

    const { rerender } = render(tree())
    await waitFor(() => expect(state?.isInitialized).toBe(true))
    state!.renameChat(state!.activeChatId!, 'Latest acme change')
    // State subscribers are notified in a microtask
    await Promise.resolve()

    // Switch inside the 500 ms save debounce
    currentScope = { type: 'org', orgSlug: 'globex' }
    rerender(tree())

    await waitFor(() => {
      const savedUnderAcme = mockPut.mock.calls.some(
        ([, record]) =>
          record.projectRef === 'org:acme' &&
          Object.values<{ name: string }>(record.chats).some(
            (chat) => chat.name === 'Latest acme change'
          )
      )
      expect(savedUnderAcme).toBe(true)
    })
  })

  it('does not write a pending change on unmount', async () => {
    let state: AiAssistantState | undefined
    const Probe = () => {
      state = useContext(AiAssistantStateContext)
      return null
    }

    const { unmount } = render(
      <AiAssistantStateContextProvider>
        <Probe />
      </AiAssistantStateContextProvider>
    )
    await waitFor(() => expect(state?.isInitialized).toBe(true))
    mockPut.mockClear()
    state!.renameChat(state!.activeChatId!, 'Change right before sign-out')
    await Promise.resolve()

    unmount()
    await new Promise((resolve) => setTimeout(resolve, 600))

    expect(mockPut).not.toHaveBeenCalled()
  })

  it('does not flush a snapshot of the outgoing scope while its history is still loading', async () => {
    let state: AiAssistantState | undefined
    const Probe = () => {
      state = useContext(AiAssistantStateContext)
      return null
    }
    const tree = () => (
      <AiAssistantStateContextProvider>
        <Probe />
      </AiAssistantStateContextProvider>
    )

    const { rerender } = render(tree())
    await waitFor(() => expect(state?.isInitialized).toBe(true))
    currentScope = { type: 'org', orgSlug: 'globex' }
    rerender(tree())
    // globex is still loading: a chat started now would overwrite its saved history if flushed
    state!.newChat({ name: 'Started during load' })
    await Promise.resolve()
    mockPut.mockClear()

    currentScope = { type: 'org', orgSlug: 'initech' }
    rerender(tree())
    await new Promise((resolve) => setTimeout(resolve, 600))

    expect(mockPut.mock.calls.some(([, record]) => record.projectRef === 'org:globex')).toBe(false)
  })

  it('does not flush when the scope goes away, as on sign-out', async () => {
    let state: AiAssistantState | undefined
    const Probe = () => {
      state = useContext(AiAssistantStateContext)
      return null
    }
    const tree = () => (
      <AiAssistantStateContextProvider>
        <Probe />
      </AiAssistantStateContextProvider>
    )

    const { rerender } = render(tree())
    await waitFor(() => expect(state?.isInitialized).toBe(true))
    mockPut.mockClear()
    state!.renameChat(state!.activeChatId!, 'Change right before sign-out')
    await Promise.resolve()

    currentScope = { type: 'none' }
    rerender(tree())
    await new Promise((resolve) => setTimeout(resolve, 600))

    expect(mockPut).not.toHaveBeenCalled()
  })
})
