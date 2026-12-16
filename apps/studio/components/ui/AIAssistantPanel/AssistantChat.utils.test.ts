import type { UIMessage } from 'ai'
import { describe, expect, it } from 'vitest'

import { getToolTypeForApproval } from './AssistantChat.utils'

const makeMessage = (type: string, approvalId: string): UIMessage =>
  ({
    id: `message-${approvalId}`,
    role: 'assistant',
    parts: [
      { type: 'text', text: 'hello' },
      {
        type,
        toolCallId: `call-${approvalId}`,
        state: 'approval-requested',
        input: {},
        approval: { id: approvalId },
      },
    ],
  }) as UIMessage

describe('getToolTypeForApproval', () => {
  it.each([
    ['tool-execute_sql', 'sql'],
    ['tool-deploy_edge_function', 'edge_function'],
    ['tool-create_notebook', 'notebook'],
    ['tool-update_notebook', 'notebook'],
    ['tool-delete_notebook', 'notebook'],
    ['tool-run_notebook', 'notebook_run'],
  ])('maps %s to %s', (partType, toolType) => {
    expect(getToolTypeForApproval([makeMessage(partType, 'a1')], 'a1')).toBe(toolType)
  })

  it('finds the part whose approval id matches across messages', () => {
    const messages = [makeMessage('tool-execute_sql', 'a1'), makeMessage('tool-run_notebook', 'a2')]
    expect(getToolTypeForApproval(messages, 'a1')).toBe('sql')
    expect(getToolTypeForApproval(messages, 'a2')).toBe('notebook_run')
  })

  it('ignores opt-in level requests', () => {
    expect(
      getToolTypeForApproval([makeMessage('tool-update_opt_in_level', 'a1')], 'a1')
    ).toBeUndefined()
  })

  it('returns undefined for an unknown approval id', () => {
    expect(
      getToolTypeForApproval([makeMessage('tool-execute_sql', 'a1')], 'missing')
    ).toBeUndefined()
  })
})
