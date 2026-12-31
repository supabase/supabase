import { beforeEach, describe, expect, it, vi } from 'vitest'

import { applyAndTrackMigrations } from './migrations'
import { executeQuery } from './query'
import { formatSql } from '@/lib/formatSql'

vi.mock('./query', () => ({ executeQuery: vi.fn() }))
vi.mock('./util', () => ({ assertSelfHosted: vi.fn() }))

describe('api/self-hosted/migrations', () => {
  beforeEach(() => {
    vi.mocked(executeQuery).mockReset()
    vi.mocked(executeQuery).mockResolvedValue({ data: [], error: undefined })
  })

  describe('applyAndTrackMigrations', () => {
    it('terminates a migration that ends with a line comment', async () => {
      await applyAndTrackMigrations({ query: 'create table t (id int) -- note' })

      const sql = vi.mocked(executeQuery).mock.lastCall?.[0].query ?? ''

      expect(formatSql(sql.replace(/\$\w+\$/g, '$tag$'))).toBe(
        formatSql(`
          begin;

          -- apply sql from post body
          create table t (id int) -- note
          ;

          -- track statements in history table
          insert into supabase_migrations.schema_migrations (version, name, statements)
          values (
            to_char(current_timestamp, 'YYYYMMDDHH24MISS'),
            '',
            array[$tag$create table t (id int) -- note$tag$]
          );

          commit;
        `)
      )
    })
  })
})
