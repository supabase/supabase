import { spy, stub, type Stub } from 'jsr:@std/testing/mock'
import type { MatchmakingTicket } from 'npm:@aws-sdk/client-gamelift'
import type { SupabaseContext, UserClaims } from 'npm:@supabase/server@^1'

import type {
  GameLiftHelper,
  GameLiftRepository,
  LatencyMap,
  LocationResponseModel,
  Match,
  MatchConnectionInfo,
} from '../../_shared/gamelift/models.ts'

export const USER_ID = 'user-1'
export const TICKET_ID = 'ticket-1'
export const LATENCY: LatencyMap = { 'eu-west-1': 24, 'us-east-1': 81 }

export const userClaims = { id: USER_ID } as UserClaims

export const makeMatch = (overrides: Partial<Match> = {}): Match => ({
  id: 7,
  ticket_id: TICKET_ID,
  status: 'INITIAL',
  created_date: '2026-12-07T10:00:00Z',
  is_new: true,
  ...overrides,
})

export const makeTicket = (overrides: Partial<MatchmakingTicket> = {}): MatchmakingTicket => ({
  TicketId: TICKET_ID,
  Status: 'QUEUED',
  ...overrides,
})

/**
 * In-memory GameLiftRepository. Reads return `match`; each update returns `match` with the
 * updated fields applied, as the database would. Every method is a spy.
 */
export function fakeRepository(match: Match = makeMatch()) {
  return {
    getCreateMatch: spy(async (_userId: string): Promise<Match> => match),
    getMatchByTicketId: spy(async (_userId: string, _ticketId: string): Promise<Match> => match),
    updateMatchStatusById: spy(
      async (
        id: number,
        status: string,
        status_message?: string,
        status_reason?: string
      ): Promise<Match> => ({
        ...match,
        id,
        status,
        status_message,
        status_reason,
      })
    ),
    updateMatchFailureById: spy(
      async (
        id: number,
        status: string,
        status_message?: string,
        status_reason?: string
      ): Promise<Match> => ({
        ...match,
        id,
        status,
        status_message,
        status_reason,
      })
    ),
    updateMatchCompletedById: spy(
      async (
        id: number,
        status: string,
        info: MatchConnectionInfo | undefined
      ): Promise<Match> => ({
        ...match,
        id,
        status,
        game_session_connection_info: info,
      })
    ),
  } satisfies GameLiftRepository
}

/** In-memory GameLiftHelper returning canned AWS results. Every method is a spy. */
export function fakeHelper(
  canned: {
    started?: MatchmakingTicket
    described?: MatchmakingTicket[]
    locations?: LocationResponseModel[]
  } = {}
) {
  return {
    startMatchMakingCommand: spy(
      async (
        _userId: string,
        _ticketId: string,
        _latency: LatencyMap
      ): Promise<MatchmakingTicket> => canned.started ?? makeTicket()
    ),
    describeMatchmakingCommand: spy(
      async (_ticketIds: string[]): Promise<MatchmakingTicket[]> => canned.described ?? []
    ),
    listLocations: spy(async (): Promise<LocationResponseModel[]> => canned.locations ?? []),
  } satisfies GameLiftHelper
}

export type QueryCall = { method: string; args: unknown[] }

export type FakeResult = { data: unknown; error: { message: string; code?: string } | null }

/**
 * Fake supabase-js client for repository tests. Every builder method (schema, from, rpc, select,
 * eq, update, single, returns, ...) is recorded in `calls` and returns the same builder; awaiting
 * the builder resolves to `result`, like a real PostgREST query. Pass a list for queries that need
 * different results: each await takes the next one, and the last one repeats.
 */
export function fakeSupabase(result: FakeResult | FakeResult[]) {
  const results = Array.isArray(result) ? [...result] : [result]
  const calls: QueryCall[] = []
  const builder: object = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === 'then') {
          const next = results.length > 1 ? results.shift()! : results[0]
          return (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
            Promise.resolve(next).then(resolve, reject)
        }
        return (...args: unknown[]) => {
          calls.push({ method: String(prop), args })
          return builder
        }
      },
    }
  )
  const client = builder as unknown as SupabaseContext['supabaseAdmin']
  return { client, calls }
}

/** Silences the code under test's console output; call the returned function to restore. */
export function silenceConsole(): () => void {
  const stubs: Stub[] = (['log', 'debug', 'info', 'warn', 'error'] as const).map((level) =>
    stub(console, level)
  )
  return () => stubs.forEach((s) => s.restore())
}
