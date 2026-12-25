import { describe, expect, it } from 'vitest'

import { buildAssistantContextMessages, NO_SCHEMA_ACCESS_MESSAGE } from '@/lib/ai/assistant-context'

const SCHEMAS = 'The available database schema names are: ["public"]'

describe('buildAssistantContextMessages', () => {
  it('describes the project when there is project context', () => {
    const messages = buildAssistantContextMessages({
      projectRef: 'abcdefghijklmnopqrst',
      chatName: 'Slow queries',
      schemasString: SCHEMAS,
      now: new Date('2026-08-20T06:53:00.000Z'),
    })

    expect(messages).toHaveLength(1)
    expect(messages[0].role).toBe('assistant')
    expect(messages[0].content).toContain('abcdefghijklmnopqrst')
    expect(messages[0].content).toContain(SCHEMAS)
    expect(messages[0].content).toContain('Slow queries')
    expect(messages[0].content).toContain('2026-08-20T06:53:00.000Z')
    expect(messages[0].content).toContain('iso_timestamp_start')
  })

  it('omits the project message when there is nothing to say', () => {
    const messages = buildAssistantContextMessages({
      schemasString: NO_SCHEMA_ACCESS_MESSAGE,
    })

    expect(messages).toEqual([])
  })

  it('tells the model the current opt-in level so it does not ask for access it has', () => {
    const messages = buildAssistantContextMessages({
      schemasString: NO_SCHEMA_ACCESS_MESSAGE,
      aiOptInLevel: 'schema_and_log_and_data',
    })

    expect(messages).toHaveLength(1)
    expect(messages[0].content).toContain('schema_and_log_and_data')
  })

  it('adds the support instructions in support mode', () => {
    const messages = buildAssistantContextMessages({
      schemasString: NO_SCHEMA_ACCESS_MESSAGE,
      supportMode: true,
    })

    expect(messages).toHaveLength(1)
    expect(messages[0].content).toContain('active support chat')
    expect(messages[0].content).toContain('only Supabase staff can take')
    expect(messages[0].content).not.toContain('wait for a human')
  })

  it('leaves the staff-only actions rule out of non-support chats', () => {
    const messages = buildAssistantContextMessages({
      projectRef: 'abcdefghijklmnopqrst',
      schemasString: SCHEMAS,
    })

    expect(messages.map((message) => message.content).join('\n')).not.toContain(
      'only Supabase staff can take'
    )
  })

  it('adds ClickHouse instructions when the conversation attached a logs query', () => {
    const messages = buildAssistantContextMessages({
      projectRef: 'abcdefghijklmnopqrst',
      schemasString: SCHEMAS,
      includesLogsSnippets: true,
    })

    expect(messages).toHaveLength(2)
    const logsContext = messages[1].content
    // The dialect rules, so it doesn't answer in Postgres...
    expect(logsContext).toContain('ClickHouse')
    // ...and the table reference, so it doesn't invent BigQuery-style unnests.
    expect(logsContext).toContain('log_attributes')
    expect(logsContext).toContain("where source = 'edge_logs'")
    expect(logsContext).not.toContain('cannot run')
  })

  it('adds nothing extra for a database-only conversation', () => {
    const messages = buildAssistantContextMessages({
      projectRef: 'abcdefghijklmnopqrst',
      schemasString: SCHEMAS,
      includesLogsSnippets: false,
    })

    expect(messages).toHaveLength(1)
    expect(messages[0].content).not.toContain('ClickHouse')
  })

  describe('org scope', () => {
    it('says the chat belongs to the org and that no project data is available', () => {
      const messages = buildAssistantContextMessages({
        scope: 'org',
        orgSlug: 'acme',
        schemasString: NO_SCHEMA_ACCESS_MESSAGE,
      })

      expect(messages).toHaveLength(1)
      expect(messages[0].content).toContain('organization acme')
      expect(messages[0].content).toContain('No project is selected')
    })

    it('never describes a project, even when a chat name is set', () => {
      const messages = buildAssistantContextMessages({
        scope: 'org',
        orgSlug: 'acme',
        chatName: 'Usage questions',
        schemasString: NO_SCHEMA_ACCESS_MESSAGE,
      })

      expect(messages.map((message) => message.content).join('\n')).not.toContain(
        'current project is'
      )
    })

    it('leaves out the logs context even when a message carries a logs snippet', () => {
      const messages = buildAssistantContextMessages({
        scope: 'org',
        orgSlug: 'acme',
        schemasString: NO_SCHEMA_ACCESS_MESSAGE,
        includesLogsSnippets: true,
      })

      expect(messages).toHaveLength(1)
      expect(messages[0].content).not.toContain('ClickHouse')
    })

    it('still tells the model the opt-in level', () => {
      const messages = buildAssistantContextMessages({
        scope: 'org',
        orgSlug: 'acme',
        schemasString: NO_SCHEMA_ACCESS_MESSAGE,
        aiOptInLevel: 'disabled',
      })

      expect(messages).toHaveLength(2)
      expect(messages[1].content).toContain('disabled')
    })

    describe('usage page context', () => {
      const orgUsage = {
        startDate: '2025-12-01T00:00:00Z',
        endDate: '2025-12-31T23:59:59Z',
        currentBillingCycleSelected: true,
        projectRef: 'abcdefghijklmnopqrst',
      }

      it('describes the selected range and project so the model defaults to them', () => {
        const messages = buildAssistantContextMessages({
          scope: 'org',
          orgSlug: 'acme',
          orgUsage,
          schemasString: NO_SCHEMA_ACCESS_MESSAGE,
        })

        const content = messages.map((message) => message.content).join('\n')
        expect(content).toContain('2025-12-01T00:00:00Z to 2025-12-31T23:59:59Z')
        expect(content).toContain('current billing cycle')
        expect(content).toContain('abcdefghijklmnopqrst')
      })

      it('says a custom range is not the billing cycle, and that no project means all of them', () => {
        const messages = buildAssistantContextMessages({
          scope: 'org',
          orgSlug: 'acme',
          orgUsage: { ...orgUsage, currentBillingCycleSelected: false, projectRef: undefined },
          schemasString: NO_SCHEMA_ACCESS_MESSAGE,
        })

        const content = messages.map((message) => message.content).join('\n')
        expect(content).toContain('a custom range')
        expect(content).toContain('across all projects')
      })

      it('ignores usage context outside the org scope', () => {
        const messages = buildAssistantContextMessages({
          projectRef: 'abcdefghijklmnopqrst',
          orgUsage,
          schemasString: 'public',
        })

        expect(messages.map((message) => message.content).join('\n')).not.toContain('Usage page')
      })
    })
  })
})
