import type { UIMessage } from 'ai'
import { describe, expect, test } from 'vitest'

import { collectExecutedSql } from './ai-assistant-sql-effects'

const messages = [
  {
    id: 'message',
    role: 'assistant',
    parts: [
      {
        type: 'tool-execute_sql',
        toolCallId: 'done',
        state: 'output-available',
        input: { sql: 'create table a ()' },
        output: {},
      },
      {
        type: 'tool-execute_sql',
        toolCallId: 'waiting-for-approval',
        state: 'approval-requested',
        input: { sql: 'drop table a' },
      },
    ],
  },
] as unknown as UIMessage[]

describe('collectExecutedSql', () => {
  test('returns only SQL that has run and has not been handled yet', () => {
    expect(collectExecutedSql(messages, new Set())).toEqual([
      { toolCallId: 'done', sql: 'create table a ()' },
    ])
    expect(collectExecutedSql(messages, new Set(['done']))).toEqual([])
  })
})
