import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AskAssistantButton, UsageAssistantProvider } from './UsageAssistant'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import type { AssistantScope } from '@/lib/ai/assistant-scope'
import { AiAssistantStateContext, createAiAssistantState } from '@/state/ai-assistant-state'
import { sidebarManagerState } from '@/state/sidebar-manager-state'
import { customRender } from '@/tests/lib/custom-render'

const { mockScope, mockCanReadBilling, mockTrack } = vi.hoisted(() => ({
  mockScope: { current: { type: 'org', orgSlug: 'acme' } as AssistantScope },
  mockCanReadBilling: { current: true },
  mockTrack: vi.fn(),
}))

vi.mock('@/hooks/misc/useAssistantScope', () => ({ useAssistantScope: () => mockScope.current }))
vi.mock('@/lib/telemetry/track', () => ({ useTrack: () => mockTrack }))
vi.mock('@/hooks/misc/useCheckPermissionsV2', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/hooks/misc/useCheckPermissionsV2')>()),
  useAsyncCheckPermissionsV2: () => ({ can: mockCanReadBilling.current, isLoading: false }),
}))

const renderButton = (section?: string) => {
  const state = createAiAssistantState()
  customRender(
    <AiAssistantStateContext.Provider value={state}>
      <UsageAssistantProvider
        startDate="2025-12-03T00:00:00Z"
        endDate="2025-12-09T23:59:59Z"
        currentBillingCycleSelected={false}
        projectName="Acme API"
      >
        <AskAssistantButton section={section} />
      </UsageAssistantProvider>
    </AiAssistantStateContext.Provider>
  )
  return state
}

describe('AskAssistantButton', () => {
  beforeEach(() => {
    mockScope.current = { type: 'org', orgSlug: 'acme' }
    mockCanReadBilling.current = true
    mockTrack.mockClear()
    sidebarManagerState.registerSidebar(SIDEBAR_KEYS.AI_ASSISTANT, () => null)
    return () => sidebarManagerState.unregisterSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
  })

  it('opens the Assistant on a new chat with the section, range and project in the question', async () => {
    const state = renderButton('Egress')

    await userEvent.click(screen.getByRole('button', { name: 'Ask Assistant' }))

    expect(sidebarManagerState.activeSidebar?.id).toBe(SIDEBAR_KEYS.AI_ASSISTANT)
    expect(state.activeChat?.name).toBe('Usage: Egress')
    expect(state.initialInput).toContain('Egress usage for 3 Dec 2025 to 9 Dec 2025')
    expect(state.initialInput).toContain('for the project Acme API')
    expect(mockTrack).toHaveBeenCalledWith('usage_ask_assistant_button_clicked', {
      target: 'section',
      section: 'Egress',
    })
  })

  it('asks for a summary of the whole report from the page-level entry point', async () => {
    const state = renderButton()

    await userEvent.click(screen.getByRole('button', { name: 'Summarize with Assistant' }))

    expect(state.initialInput).toMatch(/^Summarize my organization's usage/)
    expect(mockTrack).toHaveBeenCalledWith('usage_ask_assistant_button_clicked', {
      target: 'page',
    })
  })

  it.each([
    ['the Assistant is not available here', () => (mockScope.current = { type: 'none' })],
    ['the user cannot read billing', () => (mockCanReadBilling.current = false)],
  ])('is hidden when %s', (_label, setup) => {
    setup()

    renderButton('Egress')

    expect(screen.queryByRole('button', { name: 'Ask Assistant' })).not.toBeInTheDocument()
  })
})
