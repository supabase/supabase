import { beforeEach, describe, expect, it, vi } from 'vitest'

import { applyAndTrackMigrations } from './migrations'
import { executeQuery } from './query'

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

      const sql = vi.mocked(executeQuery).mock.lastCall?.[0].query

      // A `;` on the comment's line would be part of the comment
      expect(sql).toMatch(/create table t \(id int\) -- note\n\s*;/)
    })
  })
})
