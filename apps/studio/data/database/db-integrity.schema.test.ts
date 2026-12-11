import { describe, expect, it } from 'vitest'

import { parseDbIntegritySnapshot } from './db-integrity.schema'
import {
  cleanCheckPayload,
  failedTaskPayload,
  hostBusyPayload,
  legacyFlatPayload,
  succeeded,
  vanishedDatabase,
} from '@/components/interfaces/Database/Collation/Collation.utils.fixtures'

describe('parseDbIntegritySnapshot', () => {
  it('keeps unknown keys at every level', () => {
    const snapshot = parseDbIntegritySnapshot({
      ...succeeded([
        { database: 'postgres', extra_entry: 1, result: { clean: true, extra_result: 2 } },
      ]),
      extra_envelope: 3,
    })

    expect(snapshot).toMatchObject({
      extra_envelope: 3,
      result: {
        unsupported: false,
        databases: [{ extra_entry: 1, result: { clean: true, extra_result: 2 } }],
      },
    })
  })

  it('reads null items as an empty list', () => {
    const snapshot = parseDbIntegritySnapshot(
      succeeded([{ database: 'postgres', result: { clean: true, items: null } }])
    )

    expect(snapshot?.result?.databases[0].result.items).toEqual([])
  })

  it('wraps the legacy flat result in a database list', () => {
    const snapshot = parseDbIntegritySnapshot(legacyFlatPayload)

    expect(snapshot?.result?.databases).toHaveLength(1)
    expect(snapshot?.result?.databases[0]).toMatchObject({
      database: 'postgres',
      vanished: false,
      result: { clean: false, verified: true, items: [] },
    })
  })

  it('reads an unsupported server as having no databases', () => {
    const snapshot = parseDbIntegritySnapshot({
      status: 'succeeded',
      result: { unsupported: true },
    })

    expect(snapshot?.result).toMatchObject({ unsupported: true, databases: [] })
  })

  it('reads a failed task placeholder without timestamps or a result', () => {
    expect(parseDbIntegritySnapshot(failedTaskPayload)).toMatchObject({
      status: '',
      result: null,
      error: failedTaskPayload.error,
      created_at: null,
      started_at: null,
      ended_at: null,
    })
  })

  it('reads a vanished database with an empty result', () => {
    const snapshot = parseDbIntegritySnapshot(succeeded([vanishedDatabase]))

    expect(snapshot?.result?.databases[0]).toMatchObject({
      database: 'dropped',
      vanished: true,
      message: vanishedDatabase.message,
      result: { reindex_failures: [], items: [], summary: {} },
    })
    expect(snapshot?.result?.databases[0].result.clean).toBeUndefined()
  })

  it('keeps the finish time and host lock details', () => {
    expect(parseDbIntegritySnapshot(cleanCheckPayload)?.ended_at).toBe(cleanCheckPayload.ended_at)
    expect(parseDbIntegritySnapshot(hostBusyPayload)?.host_lock_yield).toEqual(
      hostBusyPayload.host_lock_yield
    )
  })

  it('drops the parameters that carry the connection string', () => {
    const snapshot = parseDbIntegritySnapshot(cleanCheckPayload)

    expect(snapshot).not.toBeNull()
    expect(snapshot).not.toHaveProperty('parameters')
    expect(JSON.stringify(snapshot)).not.toContain('fixture-password')
  })

  it('returns null for a payload that is not a snapshot', () => {
    expect(parseDbIntegritySnapshot(undefined)).toBeNull()
    expect(parseDbIntegritySnapshot({ result: {} })).toBeNull()
    expect(
      parseDbIntegritySnapshot(succeeded([{ database: 'postgres', result: { clean: 'no' } }]))
    ).toBeNull()
  })
})
