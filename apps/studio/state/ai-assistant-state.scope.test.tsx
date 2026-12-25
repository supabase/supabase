import { render, waitFor } from '@testing-library/react'
import { LOCAL_STORAGE_KEYS } from 'common'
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
  it('keeps the chat started during load, with its composer input, when the destination has saved history', async () => {
    window.localStorage.setItem(
      LOCAL_STORAGE_KEYS.AI_ASSISTANT_STATE('org:globex'),
      JSON.stringify({
        projectRef: 'org:globex',
        activeChatId: 'saved-chat',
        chats: {
          'saved-chat': {
            id: 'saved-chat',
            name: 'Saved globex chat',
            messages: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        },
      })
    )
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
    const chatStartedDuringLoad = state!.newChat({
      name: 'Started during load',
      initialInput: 'Explain this query',
    })

    await waitFor(() => expect(state?.isInitialized).toBe(true))
    expect(Object.values(state!.chats).map((chat) => chat.name)).toEqual(
      expect.arrayContaining(['Saved globex chat', 'Started during load'])
    )
    expect(state!.activeChatId).toBe(chatStartedDuringLoad)
    expect(state!.initialInput).toBe('Explain this query')
    window.localStorage.clear()
  })

  it('keeps pending composer input across a switch between projects', async () => {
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

    currentScope = { type: 'project', projectRef: 'abcdefghijklmnopqrst' }
    const { rerender } = render(tree())
    await waitFor(() => expect(state?.isInitialized).toBe(true))
    state!.setInitialInput('Explain this function')

    currentScope = { type: 'project', projectRef: 'tsrqponmlkjihgfedcba' }
    rerender(tree())

    await waitFor(() => expect(state?.isInitialized).toBe(true))
    expect(state!.initialInput).toBe('Explain this function')
  })

  it('keeps the chat, composer input and SQL attachment started during load when the saved record is empty', async () => {
    window.localStorage.setItem(
      LOCAL_STORAGE_KEYS.AI_ASSISTANT_STATE('org:initech'),
      JSON.stringify({ projectRef: 'org:initech', chats: {} })
    )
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

    currentScope = { type: 'org', orgSlug: 'initech' }
    rerender(tree())
    const chatStartedDuringLoad = state!.newChat({
      name: 'Started during load',
      initialInput: 'Explain this query',
      sqlSnippets: ['select 1'],
    })

    await waitFor(() => expect(state?.isInitialized).toBe(true))
    expect(Object.keys(state!.chats)).toEqual([chatStartedDuringLoad])
    expect(state!.activeChatId).toBe(chatStartedDuringLoad)
    expect(state!.initialInput).toBe('Explain this query')
    expect(state!.sqlSnippets).toEqual(['select 1'])
    window.localStorage.clear()
  })

  it("does not carry a project's composer draft into an organization chat", async () => {
    currentScope = { type: 'project', projectRef: 'abcdefghijklmnopqrst' }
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
    state!.setInitialInput('Explain this selection')
    state!.setSqlSnippets(['select * from private_table'])

    currentScope = { type: 'org', orgSlug: 'acme' }
    rerender(tree())

    await waitFor(() => expect(state?.isInitialized).toBe(true))
    expect(state!.initialInput).toBe('')
    expect(state!.sqlSnippets).toBeUndefined()
  })

  it("does not carry an organization's composer draft into another organization", async () => {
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
    state!.setInitialInput('Explain this attachment')
    state!.setSqlSnippets(['select * from acme_private'])

    currentScope = { type: 'org', orgSlug: 'globex' }
    rerender(tree())

    await waitFor(() => expect(state?.isInitialized).toBe(true))
    expect(state!.initialInput).toBe('')
    expect(state!.sqlSnippets).toBeUndefined()
  })
})
