import { render, waitFor } from '@testing-library/react'
import { useContext } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  AiAssistantStateContext,
  AiAssistantStateContextProvider,
  type AiAssistantState,
} from './ai-assistant-state'
import type { AssistantScope } from '@/lib/ai/assistant-scope'

let currentScope: AssistantScope = { type: 'org', orgSlug: 'acme' }

vi.mock('@/hooks/misc/useAssistantScope', () => ({
  useAssistantScope: () => currentScope,
}))

describe('AiAssistantStateContextProvider scope switching', () => {
  beforeEach(() => {
    currentScope = { type: 'org', orgSlug: 'acme' }
  })

  it("does not carry one scope's chats into a scope with no saved history", async () => {
    let state: AiAssistantState | undefined
    const Probe = () => {
      state = useContext(AiAssistantStateContext)
      return null
    }
    // A new element each time: React skips re-rendering the provider for an identical one
    const tree = () => (
      <AiAssistantStateContextProvider>
        <Probe />
      </AiAssistantStateContextProvider>
    )

    const { rerender } = render(tree())
    await waitFor(() => expect(state?.isInitialized).toBe(true))
    state!.setContext({ orgSlug: 'acme' })
    const firstChatId = state!.activeChatId
    state!.renameChat(firstChatId!, 'Billing question about acme')

    currentScope = { type: 'org', orgSlug: 'globex' }
    rerender(tree())
    // The user acts in the new scope while its history is still loading
    const chatStartedDuringLoad = state!.newChat({ name: 'Started during load' })

    await waitFor(() => expect(state?.isInitialized).toBe(true))
    expect(Object.values(state!.chats).map((chat) => chat.name)).not.toContain(
      'Billing question about acme'
    )
    expect(state!.chats[chatStartedDuringLoad]?.name).toBe('Started during load')
    expect(state!.activeChatId).toBe(chatStartedDuringLoad)
    // Request context is set by mounted components and must survive the switch
    expect(state!.context.orgSlug).toBe('acme')
  })
})
