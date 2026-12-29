import { beforeEach, describe, expect, it, vi } from 'vitest'

import { applyAndTrackMigrations, listMigrationVersions } from './migrations'
import { executeQuery } from './query'
import { PgMetaDatabaseError } from './types'
import { assertSelfHosted } from './util'

vi.mock('./query', () => ({
  executeQuery: vi.fn(),
}))

vi.mock('./util', () => ({
  assertSelfHosted: vi.fn(),
}))

const mockExecuteQuery = vi.mocked(executeQuery)

const headers = { Authorization: 'Bearer token' }

describe('api/self-hosted/migrations', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('listMigrationVersions', () => {
    it('should return the recorded migrations and forward headers', async () => {
      const migrations = [{ version: '20261118061714', name: 'init' }]
      mockExecuteQuery.mockResolvedValue({ data: migrations, error: undefined })

      const result = await listMigrationVersions({ headers })

      expect(assertSelfHosted).toHaveBeenCalled()
      expect(mockExecuteQuery).toHaveBeenCalledWith(expect.objectContaining({ headers }))
      expect(result).toEqual({ data: migrations, error: undefined })
    })

    it('should return an empty list when the history table does not exist', async () => {
      const error = new PgMetaDatabaseError('relation does not exist', '42P01', 400, '')
      mockExecuteQuery.mockResolvedValue({ data: undefined, error })

      expect(await listMigrationVersions({})).toEqual({ data: [], error: undefined })
    })

    it('should return any other database error', async () => {
      const error = new PgMetaDatabaseError('permission denied', '42501', 400, '')
      mockExecuteQuery.mockResolvedValue({ data: undefined, error })

      expect(await listMigrationVersions({})).toEqual({ data: undefined, error })
    })
  })

  describe('applyAndTrackMigrations', () => {
    const query = 'create table todos (id int)'

    const getTrackingSql = async (name?: string) => {
      mockExecuteQuery.mockResolvedValue({ data: [], error: undefined })
      await applyAndTrackMigrations({ query, name, headers })
      return mockExecuteQuery.mock.lastCall![0].query
    }

    it('should create the history table before applying the migration', async () => {
      const applied = { data: [{ id: 1 }], error: undefined }
      mockExecuteQuery
        .mockResolvedValueOnce({ data: [], error: undefined })
        .mockResolvedValueOnce(applied)

      const result = await applyAndTrackMigrations({ query, name: 'todos', headers })

      expect(assertSelfHosted).toHaveBeenCalled()
      expect(mockExecuteQuery).toHaveBeenCalledTimes(2)
      expect(mockExecuteQuery).toHaveBeenNthCalledWith(1, {
        query: expect.stringContaining(
          'create table if not exists supabase_migrations.schema_migrations'
        ),
        headers,
      })
      expect(mockExecuteQuery).toHaveBeenNthCalledWith(2, {
        query: expect.stringContaining(query),
        headers,
      })
      expect(result).toEqual(applied)
    })

    it('should not apply the migration when creating the history table fails', async () => {
      const failure = { data: undefined, error: new Error('connection refused') }
      mockExecuteQuery.mockResolvedValue(failure)

      const result = await applyAndTrackMigrations({ query })

      expect(mockExecuteQuery).toHaveBeenCalledTimes(1)
      expect(result).toEqual(failure)
    })

    it('should return the error when applying the migration fails', async () => {
      const failure = { data: undefined, error: new Error('syntax error') }
      mockExecuteQuery
        .mockResolvedValueOnce({ data: [], error: undefined })
        .mockResolvedValueOnce(failure)

      expect(await applyAndTrackMigrations({ query })).toEqual(failure)
    })

    it('should record the name and statement as dollar-quoted literals', async () => {
      const sql = await getTrackingSql("it's todos")

      expect(sql).toMatch(/(\$\w+\$)it's todos\1/)
      expect(sql).toMatch(/array\[(\$\w+\$)create table todos \(id int\)\1\]/)
    })

    // Concurrent migrations must not read the same latest version, so the lock has to be
    // taken before the version is chosen and held until the transaction ends.
    it('should lock the history table before choosing a version, in one transaction', async () => {
      const sql = await getTrackingSql('todos')

      const positions = [
        'begin;',
        `${query};`,
        'lock table supabase_migrations.schema_migrations in share row exclusive mode;',
        'insert into supabase_migrations.schema_migrations',
        'clock_timestamp()',
        'commit;',
      ].map((statement) => sql.indexOf(statement))

      expect(positions).not.toContain(-1)
      expect(positions).toEqual([...positions].sort((a, b) => a - b))
    })

    it('should choose an unused version after the latest one', async () => {
      const sql = await getTrackingSql('todos')

      expect(sql).toContain("candidate.version > coalesce(latest.version, '')")
      expect(sql).toContain('where used.version = candidate.version')
    })

    // `latest` can be up to its cutoff ahead of now. If the candidates stopped at the same
    // point, none could be later than `latest` and the version would be null.
    it('should offer candidate versions beyond the cutoff for the latest version', async () => {
      const sql = await getTrackingSql('todos')

      const cutoffHours = Number(sql.match(/window_start\.ts \+ interval '(\d+) hour'/)?.[1])
      const candidateSeconds = Number(sql.match(/generate_series\(0, (\d+)\)/)?.[1])

      expect(cutoffHours).toBeGreaterThan(0)
      expect(candidateSeconds).toBeGreaterThan(cutoffHours * 60 * 60)
    })
  })
})
