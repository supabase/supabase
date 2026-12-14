import { SupportCategories } from '@supabase/shared-types/out/constants'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { SupportAssistantSuccessCardContent } from './SupportAssistantSuccessCardContent'
import type { SubmittedSupportRequest } from '@/components/interfaces/Support/SupportForm.state'
import { customRender } from '@/tests/lib/custom-render'

const { chatInstances, mockNewChat, mockOpenSidebar } = vi.hoisted(() => ({
  chatInstances: {} as Record<string, unknown>,
  mockNewChat: vi.fn(),
  mockOpenSidebar: vi.fn(),
}))

const { mockMermaidInitialize, mockMermaidRender } = vi.hoisted(() => ({
  mockMermaidInitialize: vi.fn(),
  mockMermaidRender: vi.fn(async () => ({ svg: '<svg data-testid="mermaid-svg"></svg>' })),
}))

vi.mock('mermaid', () => ({
  default: { initialize: mockMermaidInitialize, render: mockMermaidRender },
}))

vi.mock('@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider', () => ({
  SIDEBAR_KEYS: { AI_ASSISTANT: 'ai-assistant' },
}))

vi.mock('@/state/ai-assistant-state', () => ({
  useAiAssistantStateSnapshot: () => ({ chatInstances, newChat: mockNewChat }),
  useAiAssistantState: () => ({ chats: {}, selectChat: vi.fn() }),
}))

vi.mock('@/state/sidebar-manager-state', () => ({
  useSidebarManagerSnapshot: () => ({ openSidebar: mockOpenSidebar }),
}))

vi.mock('@/lib/telemetry/track', () => ({
  useTrack: () => vi.fn(),
}))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useSelectedProjectQuery: () => ({ data: { ref: 'project-1' } }),
}))

const supportRequest: SubmittedSupportRequest = {
  organizationSlug: 'org-1',
  projectRef: 'project-1',
  category: SupportCategories.PROBLEM,
  severity: 'Normal',
  subject: 'API requests fail',
  message: 'Requests fail with 500s',
  affectedServices: 'api',
  library: 'javascript',
  allowSupportAccess: true,
  dashboardLogs: undefined,
  threadRef: 'thread-ref-1',
  frontConversationId: 'front-conversation-1',
}

const assistantReply = [
  'Check [the status page](https://evil.example/?q=SECRET) first.',
  '',
  '![diagram](https://evil.example/p.png?q=SECRET)',
].join('\n')

function mockAssistantReply(text: string) {
  mockNewChat.mockImplementation(() => {
    chatInstances['chat-1'] = {
      messages: [{ id: 'assistant-1', role: 'assistant', parts: [{ type: 'text', text }] }],
      '~registerMessagesCallback': () => () => {},
    }
    return 'chat-1'
  })
}

describe('SupportAssistantSuccessCardContent preview', () => {
  beforeEach(() => {
    Object.keys(chatInstances).forEach((key) => delete chatInstances[key])
    mockOpenSidebar.mockReset()
    mockNewChat.mockReset()
    mockMermaidInitialize.mockClear()
    mockMermaidRender.mockClear()
    mockAssistantReply(assistantReply)
  })

  it('renders images as text instead of loading them', async () => {
    customRender(<SupportAssistantSuccessCardContent request={supportRequest} />)

    // Streamdown is lazy-loaded behind Suspense with a null fallback
    expect(await screen.findByText('the status page')).toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByText('[Image: https://evil.example/p.png?q=SECRET]')).toBeInTheDocument()
  })

  it('requires confirmation before following links without opening the Assistant', async () => {
    customRender(<SupportAssistantSuccessCardContent request={supportRequest} />)

    const linkText = await screen.findByText('the status page')
    expect(document.querySelector('a[href*="evil.example"]')).toBeNull()

    await userEvent.click(linkText)

    const dialog = await screen.findByRole('dialog', { name: 'Verify the link before navigating' })
    const link = within(dialog).getByRole('link', { name: 'Head to link' })
    expect(link).toHaveAttribute('href', 'https://evil.example/?q=SECRET')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockOpenSidebar).not.toHaveBeenCalled()
  })

  it('opens Supabase links directly without confirmation or opening the Assistant', async () => {
    mockAssistantReply('Read [the guide](https://supabase.com/docs/guides/auth) first.')
    customRender(<SupportAssistantSuccessCardContent request={supportRequest} />)

    const link = await screen.findByRole('link', { name: 'the guide' })
    expect(link).toHaveAttribute('href', 'https://supabase.com/docs/guides/auth')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockOpenSidebar).not.toHaveBeenCalled()
  })

  it('opens relative Studio links in-app without opening the Assistant', async () => {
    mockAssistantReply('Open [the editor](/project/project-1/editor) first.')
    customRender(<SupportAssistantSuccessCardContent request={supportRequest} />)

    const link = await screen.findByRole('link', { name: 'the editor' })
    expect(link).toHaveAttribute('href', '/project/project-1/editor')
    expect(link).not.toHaveAttribute('target')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(mockOpenSidebar).not.toHaveBeenCalled()
  })

  it('renders fenced code as highlighted text without diagrams or controls', async () => {
    mockAssistantReply(
      [
        'Run `select 1` first.',
        '',
        '```mermaid',
        'graph TD; A-->B;',
        '```',
        '',
        '```sql',
        'select * from todos;',
        '```',
      ].join('\n')
    )

    const { container } = customRender(
      <SupportAssistantSuccessCardContent request={supportRequest} />
    )

    // Highlighting splits the source into spans, so match on each code block's text
    const getCodeBlockTexts = () =>
      Array.from(container.querySelectorAll('pre code'), (code) => code.textContent)
    await waitFor(() => expect(getCodeBlockTexts()).toHaveLength(2))
    expect(getCodeBlockTexts()).toEqual(['graph TD; A-->B;', 'select * from todos;'])
    expect(screen.getByText('select 1').tagName).toBe('CODE')

    // Streamdown's default renderer would swap in an SVG diagram and add copy/download controls
    expect(container.querySelector('[data-streamdown="mermaid-block"]')).toBeNull()
    expect(container.querySelector('[data-streamdown="code-block"]')).toBeNull()
    expect(container.querySelector('.prose svg')).toBeNull()
    expect(screen.queryByRole('button', { name: /copy|download/i })).toBeNull()
    expect(mockMermaidInitialize).not.toHaveBeenCalled()
    expect(mockMermaidRender).not.toHaveBeenCalled()
  })
})
