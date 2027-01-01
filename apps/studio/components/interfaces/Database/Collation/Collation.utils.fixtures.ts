import { Result } from 'effect'
import { assert } from 'vitest'

import {
  DbIntegritySnapshotSchema,
  type DbIntegrityDatabase,
  type DbIntegritySnapshot,
} from '@/data/database/db-integrity.schema'

const MIB = 1024 * 1024

const parseSnapshotFixture = (payload: unknown): Result.Result<DbIntegritySnapshot, string> => {
  const parsed = DbIntegritySnapshotSchema.safeParse(payload)
  return parsed.success
    ? Result.succeed(parsed.data)
    : Result.fail(`Fixture does not match the snapshot schema: ${parsed.error.message}`)
}

/** Parses a single per-database entry the way it arrives inside `result.databases`. */
const parseDatabaseFixture = (
  entry: Record<string, unknown>
): Result.Result<DbIntegrityDatabase, string> => {
  const snapshot = parseSnapshotFixture({ status: 'succeeded', result: { databases: [entry] } })
  if (Result.isFailure(snapshot)) return Result.fail(snapshot.failure)

  const database = snapshot.success.result?.databases[0]
  return database ? Result.succeed(database) : Result.fail('Fixture has no database entry')
}

// A fixture that fails to parse fails the test with the parse error as the assertion message.
const expectSuccess = <T>(result: Result.Result<T, string>): T => {
  assert(Result.isSuccess(result), Result.isFailure(result) ? result.failure : undefined)
  return result.success
}

export const snapshotFixture = (payload: unknown) => expectSuccess(parseSnapshotFixture(payload))

export const databaseFixture = (entry: Record<string, unknown>) =>
  expectSuccess(parseDatabaseFixture(entry))

export const succeeded = (databases: Record<string, unknown>[]) => ({
  status: 'succeeded',
  result: { databases, unsupported: false },
})

export const checkDatabase = (
  name: string,
  clean: boolean,
  extra: Record<string, unknown> = {}
) => ({
  database: name,
  result: { clean, drift: clean ? [] : [{ collation: 'default' }], ...extra },
})

export const cleanCheckPayload = {
  status: 'succeeded',
  result: {
    databases: [
      {
        database: 'postgres',
        result: {
          database: 'postgres',
          server_version_num: 170011,
          clean: true,
          summary: {
            total: 0,
            succeeded: 0,
            needs_manual_attention: 0,
            failed: 0,
            skipped: 0,
            blocked: false,
          },
        },
      },
      {
        database: 'template1',
        result: {
          database: 'template1',
          server_version_num: 170011,
          clean: true,
          summary: {
            total: 0,
            succeeded: 0,
            needs_manual_attention: 0,
            failed: 0,
            skipped: 0,
            blocked: false,
          },
        },
      },
    ],
  },
  id: '00000000000000000000000000000000',
  operation: 'collation_check',
  parameters: {
    connection_string: 'postgres://fixture-user:fixture-password@db.example.com:5432/postgres',
  },
  created_at: '2026-11-12T19:01:07.389879315Z',
  started_at: '2026-11-12T19:01:07.397142837Z',
  ended_at: '2026-11-12T19:01:08.400802601Z',
}

export const dirtyCheckDatabase = {
  database: 'postgres',
  result: {
    clean: false,
    drift: [{ scope: 'database' }, { scope: 'collation' }],
    reindex_targets: [{ size_bytes: 2 * MIB }],
    reindex_failures: [{ schema: 'public', invalid_index: 'foo_idx_ccnew' }],
  },
}

export const dirtyCheckPayload = succeeded([dirtyCheckDatabase])

export const vanishedDatabase = {
  database: 'dropped',
  vanished: true,
  message: 'database "dropped" does not exist',
}

export const verifiedFixDatabase = (overrides: Record<string, unknown> = {}) => ({
  database: 'postgres',
  result: {
    items: [{ kind: 'reindex', status: 'succeeded' }],
    summary: { total: 1, succeeded: 1, failed: 0 },
    verified: true,
    post_drift: [],
    ...overrides,
  },
})

export const failedTaskPayload = {
  database_ref: '',
  operation: '',
  status: '',
  created_at: '0001-01-01T00:00:00Z',
  started_at: '0001-01-01T00:00:00Z',
  ended_at: '0001-01-01T00:00:00Z',
  result: null,
  error: 'host_unreachable: dial tcp: connection refused\nretrying',
}

export const hostBusyPayload = {
  status: 'accepted',
  host_lock_yield: {
    state: 'held',
    info: { op: 'restore', phase: 'wal-replay', host: 'db-1' },
  },
}

export const legacyFlatPayload = {
  status: 'succeeded',
  reused: true,
  result: {
    database: 'postgres',
    server_version_num: 170006,
    clean: false,
    verified: true,
    summary: { total: 2, succeeded: 2, failed: 0, needs_manual_attention: 0, blocked: false },
    drift: [{ scope: 'database_default', provider: 'icu', name: 'postgres' }],
    items: null,
  },
}
