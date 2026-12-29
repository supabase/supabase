import { SupportCategories } from '@supabase/shared-types/out/constants'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { SupportAssistantSuccessCardContent } from './SupportAssistantSuccessCardContent'
import type { SubmittedSupportRequest } from '@/components/interfaces/Support/SupportForm.state'
import { SIDEBAR_KEYS } from '@/components/layouts/ProjectLayout/LayoutSidebar/LayoutSidebarProvider'
import { AiAssistantStateContext, createAiAssistantState } from '@/state/ai-assistant-state'
import { sidebarManagerState } from '@/state/sidebar-manager-state'
import { customRender } from '@/tests/lib/custom-render'
import { addAPIMock, mswServer } from '@/tests/lib/msw'

// Matches the `ref` that `useParams` returns in tests, so the ticket's project is the current one.
const PROJECT_REF = 'default'

const supportRequest: SubmittedSupportRequest = {
  organizationSlug: 'org-1',
  projectRef: PROJECT_REF,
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
  const events = [
    { type: 'start' },
    { type: 'text-start', id: 'text-1' },
    { type: 'text-delta', id: 'text-1', delta: text },
    { type: 'text-end', id: 'text-1' },
    { type: 'finish' },
  ]
  const body = [...events.map((event) => JSON.stringify(event)), '[DONE]']
    .map((data) => `data: ${data}\n\n`)
    .join('')

  mswServer.use(
    http.post(
      '/api/ai/sql/generate-v4',
      () =>
        new HttpResponse(body, {
          headers: { 'content-type': 'text/event-stream', 'x-vercel-ai-ui-message-stream': 'v1' },
        })
    )
  )
}

function renderCard() {
  addAPIMock({
    method: 'get',
    path: '/platform/projects/:ref',
    response: {
      id: 1,
      ref: PROJECT_REF,
      organization_id: 1,
      name: 'Test project',
      status: 'ACTIVE_HEALTHY',
      cloud_provider: 'AWS',
      region: 'us-east-1',
      db_host: `db.${PROJECT_REF}.supabase.co`,
      restUrl: `https://${PROJECT_REF}.supabase.co`,
      inserted_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
      integration_source: null,
      is_branch_enabled: false,
      is_physical_backups_enabled: false,
      high_availability: false,
      subscription_id: 'subscription-1',
      connectionString: 'postgresql://postgres:password@localhost:5432/postgres',
    },
  })

  return customRender(
    <AiAssistantStateContext.Provider value={createAiAssistantState()}>
      <SupportAssistantSuccessCardContent request={supportRequest} />
    </AiAssistantStateContext.Provider>
  )
}

describe('SupportAssistantSuccessCardContent preview', () => {
  beforeEach(() => {
    sidebarManagerState.registerSidebar(SIDEBAR_KEYS.AI_ASSISTANT, () => null)
    mockAssistantReply(assistantReply)
  })

  afterEach(() => {
    sidebarManagerState.unregisterSidebar(SIDEBAR_KEYS.AI_ASSISTANT)
  })

  it('renders images as text instead of loading them', async () => {
    renderCard()

    // Streamdown is lazy-loaded behind Suspense with a null fallback
    expect(await screen.findByText('the status page')).toBeInTheDocument()
    expect(document.querySelector('img')).toBeNull()
    expect(screen.getByText('[Image: https://evil.example/p.png?q=SECRET]')).toBeInTheDocument()
  })

  it('requires confirmation before following links without opening the Assistant', async () => {
    renderCard()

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
    expect(sidebarManagerState.activeSidebar).toBeUndefined()
  })

  it('opens Supabase links directly without confirmation or opening the Assistant', async () => {
    mockAssistantReply('Read [the guide](https://supabase.com/docs/guides/auth) first.')
    renderCard()

    const link = await screen.findByRole('link', { name: 'the guide' })
    expect(link).toHaveAttribute('href', 'https://supabase.com/docs/guides/auth')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link.getAttribute('rel')).toContain('noopener')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(sidebarManagerState.activeSidebar).toBeUndefined()
  })

  it('opens relative Studio links in-app without opening the Assistant', async () => {
    mockAssistantReply('Open [the editor](/project/default/editor) first.')
    renderCard()

    const link = await screen.findByRole('link', { name: 'the editor' })
    expect(link).toHaveAttribute('href', '/project/default/editor')
    expect(link).not.toHaveAttribute('target')

    await userEvent.click(link)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(sidebarManagerState.activeSidebar).toBeUndefined()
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

    const { container } = renderCard()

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
  })
})
