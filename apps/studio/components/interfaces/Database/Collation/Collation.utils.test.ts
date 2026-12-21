import { describe, expect, it, test } from 'vitest'

import {
  getCheckVerdict,
  getReindexTargets,
  hasCollationIssues,
  isOrgInCollationUpgradeUxAllowlist,
} from './Collation.utils'
import {
  checkDatabase,
  cleanCheckPayload,
  dirtyCheckDatabase,
  dirtyCheckPayload,
  legacyFlatPayload,
  databaseFixture,
  snapshotFixture,
  succeeded,
  vanishedDatabase,
  verifiedFixDatabase,
} from './Collation.utils.fixtures'

const MIB = 1024 * 1024

describe('hasCollationIssues', () => {
  it('is false when there is no task or the payload did not parse', () => {
    expect(hasCollationIssues(null)).toBe(false)
    expect(hasCollationIssues(undefined)).toBe(false)
  })

  it('is false for a clean check', () => {
    expect(hasCollationIssues(snapshotFixture(cleanCheckPayload))).toBe(false)
  })

  it('is true when a database is not clean', () => {
    expect(hasCollationIssues(snapshotFixture(dirtyCheckPayload))).toBe(true)
  })

  test.each(['accepted', 'running', 'failed', 'cancelled'])(
    'is false while the task is %s, even with a dirty result',
    (status) => {
      expect(hasCollationIssues(snapshotFixture({ ...dirtyCheckPayload, status }))).toBe(false)
    }
  )

  it('is true when a clean database still has indexes left invalid by an earlier run', () => {
    const payload = succeeded([
      checkDatabase('postgres', true, { reindex_failures: [{ invalid_index: 'a_ccnew' }] }),
    ])
    expect(hasCollationIssues(snapshotFixture(payload))).toBe(true)
  })

  it('is true when a fix result reports new invalid indexes', () => {
    const payload = succeeded([
      verifiedFixDatabase({ clean: true, new_failures: [{ invalid_index: 'a_ccnew' }] }),
    ])
    expect(hasCollationIssues(snapshotFixture(payload))).toBe(true)
  })

  it('does not treat a missing clean flag as an issue', () => {
    const payload = succeeded([{ database: 'postgres', result: {} }])
    expect(hasCollationIssues(snapshotFixture(payload))).toBe(false)
  })

  it('ignores vanished databases', () => {
    const payload = succeeded([
      checkDatabase('postgres', true),
      { ...vanishedDatabase, result: { clean: false } },
    ])
    expect(hasCollationIssues(snapshotFixture(payload))).toBe(false)
  })

  it('reads the legacy flat result', () => {
    expect(hasCollationIssues(snapshotFixture(legacyFlatPayload))).toBe(true)
  })

  it('is false for an unsupported server', () => {
    const payload = { status: 'succeeded', result: { unsupported: true } }
    expect(hasCollationIssues(snapshotFixture(payload))).toBe(false)
  })
})

describe('getCheckVerdict', () => {
  it('reports a vanished database as unreachable', () => {
    expect(getCheckVerdict(databaseFixture(vanishedDatabase))).toEqual({
      kind: 'unreachable',
      message: 'database "dropped" does not exist',
    })
  })

  it('reports a clean database without failures as clean', () => {
    expect(getCheckVerdict(databaseFixture(checkDatabase('postgres', true)))).toEqual({
      kind: 'clean',
    })
  })

  it('counts indexes to rebuild, their total size and invalid indexes', () => {
    expect(getCheckVerdict(databaseFixture(dirtyCheckDatabase))).toEqual({
      kind: 'needs_fix',
      indexCount: 1,
      totalSizeBytes: 2 * MIB,
      invalidIndexCount: 1,
    })
  })

  it('needs a fix when a clean database has indexes left invalid', () => {
    const database = checkDatabase('postgres', true, { reindex_failures: [{}, {}] })
    expect(getCheckVerdict(databaseFixture(database))).toEqual({
      kind: 'needs_fix',
      indexCount: 0,
      totalSizeBytes: 0,
      invalidIndexCount: 2,
    })
  })

  it('needs a fix when the clean flag is missing', () => {
    expect(getCheckVerdict(databaseFixture({ database: 'postgres', result: {} }))).toEqual({
      kind: 'needs_fix',
      indexCount: 0,
      totalSizeBytes: 0,
      invalidIndexCount: 0,
    })
  })

  it('reads targets nested under the planning snapshot and counts a missing size as zero', () => {
    const database = checkDatabase('postgres', false, {
      check: { reindex_targets: [{ size_bytes: MIB }, { index: 'no_size_idx' }] },
    })
    expect(getCheckVerdict(databaseFixture(database))).toEqual({
      kind: 'needs_fix',
      indexCount: 2,
      totalSizeBytes: MIB,
      invalidIndexCount: 0,
    })
  })
})

describe('getReindexTargets', () => {
  it('maps targets that name their index', () => {
    const database = checkDatabase('postgres', false, {
      reindex_targets: [
        { oid: 1, schema: 'auth', table: 'users', index: 'users_email_key', size_bytes: 8192 },
        { oid: 2, schema: 'public', table: 'posts', index: 'posts_title_idx' },
      ],
    })
    expect(getReindexTargets(databaseFixture(database))).toEqual([
      { schema: 'auth', table: 'users', index: 'users_email_key', sizeBytes: 8192 },
      { schema: 'public', table: 'posts', index: 'posts_title_idx', sizeBytes: null },
    ])
  })

  it('is undefined when a target does not name its index', () => {
    expect(getReindexTargets(databaseFixture(dirtyCheckDatabase))).toBeUndefined()
  })

  it('is empty when there is nothing to rebuild', () => {
    expect(getReindexTargets(databaseFixture(checkDatabase('postgres', true)))).toEqual([])
  })
})

describe('isOrgInCollationUpgradeUxAllowlist', () => {
  test.each([undefined, false, ''])('is disabled for %j', (flagValue) => {
    expect(isOrgInCollationUpgradeUxAllowlist(flagValue, 'a')).toBe(false)
  })

  it('matches the organization slug exactly, ignoring whitespace and empty entries', () => {
    expect(isOrgInCollationUpgradeUxAllowlist('a, b ,,c', 'b')).toBe(true)
    expect(isOrgInCollationUpgradeUxAllowlist('a, b ,,c', 'd')).toBe(false)
    expect(isOrgInCollationUpgradeUxAllowlist('abc', 'a')).toBe(false)
    expect(isOrgInCollationUpgradeUxAllowlist('a,b', undefined)).toBe(false)
  })

  it('enables every organization when any entry is the wildcard', () => {
    expect(isOrgInCollationUpgradeUxAllowlist('*', 'a')).toBe(true)
    expect(isOrgInCollationUpgradeUxAllowlist('a,*', 'z')).toBe(true)
    expect(isOrgInCollationUpgradeUxAllowlist('*', undefined)).toBe(true)
  })
})
