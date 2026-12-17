import { describe, expect, it } from 'vitest'

import { createUnifiedLogsSearch } from '../UnifiedLogs.utils'
import { getUnifiedLogsEditorSql, getUnifiedLogsEditorTimeRange } from './OpenInEditorButton.utils'
import { DEFAULT_LOG_TIME_RANGE } from '@/data/query-sources/query-source-registry'

describe('getUnifiedLogsEditorTimeRange', () => {
  it('carries a picked date range over, so the editor shows the same window of logs', () => {
    const range = getUnifiedLogsEditorTimeRange(
      createUnifiedLogsSearch({
        date: [new Date('2026-12-01T00:00:00.000Z'), new Date('2026-12-02T00:00:00.000Z')],
      })
    )

    expect(range).toEqual({
      _tag: 'absolute_time_range',
      start: '2026-12-01T00:00:00.000Z',
      end: '2026-12-02T00:00:00.000Z',
    })
  })

  it('falls back to the default window when the view has no date filter', () => {
    expect(getUnifiedLogsEditorTimeRange(createUnifiedLogsSearch({}))).toEqual(
      DEFAULT_LOG_TIME_RANGE
    )
  })
})

describe('getUnifiedLogsEditorSql', () => {
  it('keeps the view filters and ends in a runnable ordered query', () => {
    const sql = getUnifiedLogsEditorSql(createUnifiedLogsSearch({ filter: ['status:eq:418'] }))

    expect(sql).toContain('FROM logs')
    expect(sql).toContain('418')
    expect(sql).toMatch(/ORDER BY timestamp DESC\nLIMIT 100$/)
  })
})
