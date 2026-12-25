import { assert, assertEquals, assertInstanceOf, assertRejects } from 'jsr:@std/assert'
import { afterEach, beforeEach, describe, it } from 'jsr:@std/testing/bdd'

import { RepositoryError } from '../../_shared/db-error.ts'
import { createSupabaseGameLiftRepository } from '../../_shared/gamelift/gamelift-repository.ts'
import type { GameLiftRepository } from '../../_shared/gamelift/models.ts'
import {
  fakeSupabase,
  makeMatch,
  silenceConsole,
  TICKET_ID,
  USER_ID,
  type QueryCall,
} from './fakes.ts'

const MATCH = makeMatch()
const DB_ERROR = { message: 'permission denied for table match', code: '42501' }
const CONNECTION_INFO = { ipAddress: '10.0.0.1', port: 37016, players: [] }

/** The `update(...)` payload from the recorded calls. */
const updatePayload = (calls: QueryCall[]) =>
  calls.find((c) => c.method === 'update')!.args[0] as Record<string, unknown>

let restoreConsole: () => void
beforeEach(() => {
  restoreConsole = silenceConsole()
})
afterEach(() => restoreConsole())

describe('getCreateMatch', () => {
  it('calls gamelift.create_or_get_match for the user and returns the row', async () => {
    const { client, calls } = fakeSupabase({ data: MATCH, error: null })

    const match = await createSupabaseGameLiftRepository(client).getCreateMatch(USER_ID)

    assertEquals(match, MATCH)
    assertEquals(calls, [
      { method: 'schema', args: ['gamelift'] },
      { method: 'rpc', args: ['create_or_get_match', { p_user_id: USER_ID }] },
      { method: 'single', args: [] },
      { method: 'returns', args: [] },
    ])
  })

  it('throws a RepositoryError carrying the database error code', async () => {
    const { client } = fakeSupabase({ data: null, error: DB_ERROR })

    const error = await assertRejects(
      () => createSupabaseGameLiftRepository(client).getCreateMatch(USER_ID),
      RepositoryError,
      DB_ERROR.message
    )
    assertEquals(error.code, '42501')
  })

  it('throws a RepositoryError with code 5001 when no row comes back', async () => {
    const { client } = fakeSupabase({ data: null, error: null })

    const error = await assertRejects(
      () => createSupabaseGameLiftRepository(client).getCreateMatch(USER_ID),
      RepositoryError,
      `no match returned for user ${USER_ID}`
    )
    assertEquals(error.code, '5001')
  })
})

describe('getMatchByTicketId', () => {
  it("selects the match by user id AND ticket id, so users can't read each other's matches", async () => {
    const { client, calls } = fakeSupabase({ data: MATCH, error: null })

    const match = await createSupabaseGameLiftRepository(client).getMatchByTicketId(
      USER_ID,
      TICKET_ID
    )

    assertEquals(match, MATCH)
    assertEquals(calls, [
      { method: 'schema', args: ['gamelift'] },
      { method: 'from', args: ['match'] },
      { method: 'select', args: ['*'] },
      { method: 'eq', args: ['user_id', USER_ID] },
      { method: 'eq', args: ['ticket_id', TICKET_ID] },
      { method: 'single', args: [] },
      { method: 'returns', args: [] },
    ])
  })

  it('throws a RepositoryError on a database error', async () => {
    const { client } = fakeSupabase({ data: null, error: DB_ERROR })

    await assertRejects(
      () => createSupabaseGameLiftRepository(client).getMatchByTicketId(USER_ID, TICKET_ID),
      RepositoryError,
      DB_ERROR.message
    )
  })

  it('throws a RepositoryError with code 5001 when no row comes back', async () => {
    const { client } = fakeSupabase({ data: null, error: null })

    const error = await assertRejects(
      () => createSupabaseGameLiftRepository(client).getMatchByTicketId(USER_ID, TICKET_ID),
      RepositoryError
    )
    assertEquals(error.code, '5001')
  })
})

describe('updateMatchStatusById', () => {
  it('updates status, message and reason for the match id and returns the row', async () => {
    const updated = makeMatch({ status: 'SEARCHING' })
    const { client, calls } = fakeSupabase({ data: updated, error: null })

    const match = await createSupabaseGameLiftRepository(client).updateMatchStatusById(
      7,
      'SEARCHING',
      'msg',
      'reason'
    )

    assertEquals(match, updated)
    assertEquals(calls, [
      { method: 'schema', args: ['gamelift'] },
      { method: 'from', args: ['match'] },
      {
        method: 'update',
        args: [{ status: 'SEARCHING', status_message: 'msg', status_reason: 'reason' }],
      },
      { method: 'eq', args: ['id', 7] },
      { method: 'filter', args: ['completed_date', 'is', 'null'] },
      { method: 'select', args: ['*'] },
      { method: 'maybeSingle', args: [] },
      { method: 'returns', args: [] },
    ])
  })

  it('does not set completed_date, since the match is still in progress', async () => {
    const { client, calls } = fakeSupabase({ data: MATCH, error: null })

    await createSupabaseGameLiftRepository(client).updateMatchStatusById(7, 'QUEUED')

    assert(!('completed_date' in updatePayload(calls)))
  })

  it('throws a RepositoryError on a database error', async () => {
    const { client } = fakeSupabase({ data: null, error: DB_ERROR })

    await assertRejects(
      () => createSupabaseGameLiftRepository(client).updateMatchStatusById(7, 'QUEUED'),
      RepositoryError,
      DB_ERROR.message
    )
  })
})

describe('updateMatchFailureById', () => {
  it('records the failure and sets completed_date', async () => {
    const { client, calls } = fakeSupabase({ data: MATCH, error: null })

    await createSupabaseGameLiftRepository(client).updateMatchFailureById(
      7,
      'TIMED_OUT',
      'msg',
      'reason'
    )

    const payload = updatePayload(calls)
    assertEquals(payload.status, 'TIMED_OUT')
    assertEquals(payload.status_message, 'msg')
    assertEquals(payload.status_reason, 'reason')
    assertInstanceOf(payload.completed_date, Date)
    assertEquals(calls.find((c) => c.method === 'eq')!.args, ['id', 7])
  })

  it('throws a RepositoryError on a database error', async () => {
    const { client } = fakeSupabase({ data: null, error: DB_ERROR })

    await assertRejects(
      () => createSupabaseGameLiftRepository(client).updateMatchFailureById(7, 'FAILED'),
      RepositoryError
    )
  })
})

describe('updateMatchCompletedById', () => {
  it('stores the connection info and sets completed_date', async () => {
    const { client, calls } = fakeSupabase({ data: MATCH, error: null })

    await createSupabaseGameLiftRepository(client).updateMatchCompletedById(
      7,
      'COMPLETED',
      CONNECTION_INFO
    )

    const payload = updatePayload(calls)
    assertEquals(payload.status, 'COMPLETED')
    assertEquals(payload.game_session_connection_info, CONNECTION_INFO)
    assertInstanceOf(payload.completed_date, Date)
    assertEquals(calls.find((c) => c.method === 'eq')!.args, ['id', 7])
  })

  it('throws a RepositoryError on a database error', async () => {
    const { client } = fakeSupabase({ data: null, error: DB_ERROR })

    await assertRejects(
      () =>
        createSupabaseGameLiftRepository(client).updateMatchCompletedById(
          7,
          'COMPLETED',
          CONNECTION_INFO
        ),
      RepositoryError
    )
  })
})

describe('updates on a match the Lambda already completed', () => {
  const COMPLETED = makeMatch({ status: 'COMPLETED' })
  const updates = {
    updateMatchStatusById: (repo: GameLiftRepository) => repo.updateMatchStatusById(7, 'SEARCHING'),
    updateMatchFailureById: (repo: GameLiftRepository) => repo.updateMatchFailureById(7, 'FAILED'),
    updateMatchCompletedById: (repo: GameLiftRepository) =>
      repo.updateMatchCompletedById(7, 'COMPLETED', CONNECTION_INFO),
  }

  for (const [name, update] of Object.entries(updates)) {
    it(`${name} only updates an open match`, async () => {
      const { client, calls } = fakeSupabase({ data: MATCH, error: null })

      await update(createSupabaseGameLiftRepository(client))

      assertEquals(calls.find((c) => c.method === 'filter')!.args, ['completed_date', 'is', 'null'])
    })

    it(`${name} returns the stored row when nothing was updated`, async () => {
      const { client, calls } = fakeSupabase([
        { data: null, error: null },
        { data: COMPLETED, error: null },
      ])

      const match = await update(createSupabaseGameLiftRepository(client))

      assertEquals(match, COMPLETED)
      assertEquals(calls.slice(-6), [
        { method: 'schema', args: ['gamelift'] },
        { method: 'from', args: ['match'] },
        { method: 'select', args: ['*'] },
        { method: 'eq', args: ['id', 7] },
        { method: 'single', args: [] },
        { method: 'returns', args: [] },
      ])
    })
  }
})
