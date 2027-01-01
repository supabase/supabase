import { beforeEach, describe, expect, it, vi } from 'vitest'

import { applyAndTrackMigrations } from './migrations'
import { executeQuery } from './query'

vi.mock('./query', () => ({ executeQuery: vi.fn() }))
vi.mock('./util', () => ({ assertSelfHosted: vi.fn() }))
vi.mock('@/lib/helpers', () => ({ makeRandomString: () => 'tag' }))

describe('api/self-hosted/migrations', () => {
  beforeEach(() => {
    vi.mocked(executeQuery).mockReset()
    vi.mocked(executeQuery).mockResolvedValue({ data: [], error: undefined })
  })

  describe('applyAndTrackMigrations', () => {
    it.each([
      ['LF', '\n'],
      ['CRLF', '\r\n'],
    ])('applies and records a multi-line migration as sent (%s)', async (_label, lineBreak) => {
      const query = [
        'create table notes (',
        '  id int primary key, -- surrogate key',
        '  body text',
        ');',
        "insert into notes (id, body) values (1, 'first line",
        "second line');",
      ].join(lineBreak)

      await applyAndTrackMigrations({ query, name: 'create_notes' })

      expect(vi.mocked(executeQuery).mock.lastCall?.[0].query).toBe(
        [
          'begin;',
          '',
          '-- apply sql from post body',
          `${query};`,
          '',
          '-- track statements in history table',
          'insert into supabase_migrations.schema_migrations (version, name, statements)',
          'values (',
          "  to_char(current_timestamp, 'YYYYMMDDHH24MISS'),",
          '  $tag$create_notes$tag$,',
          `  array[$tag$${query}$tag$]`,
          ');',
          '',
          'commit;',
        ].join('\n')
      )
    })
  })
})
