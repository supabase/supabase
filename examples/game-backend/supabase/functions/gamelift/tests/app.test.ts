import { assertEquals } from 'jsr:@std/assert'
import { afterEach, beforeEach, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCall, assertSpyCalls, spy } from 'jsr:@std/testing/mock'
import type { SupabaseContext } from 'npm:@supabase/server@^1'

import { createApp } from '../app.ts'
import {
  fakeHelper,
  fakeRepository,
  LATENCY,
  makeMatch,
  makeTicket,
  silenceConsole,
  TICKET_ID,
  USER_ID,
  userClaims,
} from './fakes.ts'

const BASE = 'http://localhost/gamelift'
/** What withSupabase (in index.ts) would pass as c.env.ctx. */
const ctx = { userClaims } as unknown as SupabaseContext

const setup = (canned: Parameters<typeof fakeHelper>[0] = {}, match = makeMatch()) => {
  const gameLiftRepository = fakeRepository(match)
  const gameLiftHelper = fakeHelper(canned)
  const makeDeps = spy((_ctx: SupabaseContext) => ({
    gameLiftRepository,
    gameLiftHelper,
    userClaims,
  }))
  const app = createApp(makeDeps)
  const fetch = (path: string, init?: RequestInit) =>
    app.fetch(new Request(`${BASE}${path}`, init), { ctx })
  return { fetch, makeDeps, gameLiftRepository, gameLiftHelper }
}

let restoreConsole: () => void
beforeEach(() => {
  restoreConsole = silenceConsole()
})
afterEach(() => restoreConsole())

describe('GET /gamelift/locations', () => {
  it('returns the GameLift locations, building deps from the request ctx', async () => {
    const locations = [
      { locationName: 'eu-west-1', udpDomain: 'gamelift-ping.eu-west-1.api.aws', udpPort: 7770 },
    ]
    const { fetch, makeDeps, gameLiftHelper } = setup({ locations })

    const res = await fetch('/locations')

    assertEquals(res.status, 200)
    assertEquals(await res.json(), locations)
    assertSpyCall(makeDeps, 0, { args: [ctx] })
    assertSpyCalls(gameLiftHelper.listLocations, 1)
  })
})

describe('POST /gamelift/match', () => {
  it('passes the JSON body (latencies) through to matchmaking', async () => {
    const { fetch, gameLiftHelper } = setup()

    const res = await fetch('/match', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(LATENCY),
    })

    assertEquals(res.status, 200)
    assertSpyCall(gameLiftHelper.startMatchMakingCommand, 0, {
      args: [USER_ID, TICKET_ID, LATENCY],
    })
  })

  it('returns 400 when the body is missing or not JSON', async () => {
    const { fetch, gameLiftRepository } = setup()

    for (const body of [undefined, 'not json']) {
      const res = await fetch('/match', { method: 'POST', body })
      assertEquals(res.status, 400)
      assertEquals((await res.json()).error, 'Invalid request')
    }
    assertSpyCalls(gameLiftRepository.getCreateMatch, 0)
  })
})

describe('GET /gamelift/match/:matchId', () => {
  it('fetches the match by the ticket id in the path', async () => {
    const { fetch, gameLiftRepository } = setup(
      { described: [makeTicket({ Status: 'SEARCHING' })] },
      makeMatch({ status: 'SEARCHING' })
    )

    const res = await fetch(`/match/${TICKET_ID}`)

    assertEquals(res.status, 200)
    assertSpyCall(gameLiftRepository.getMatchByTicketId, 0, { args: [USER_ID, TICKET_ID] })
  })
})

describe('errors and CORS', () => {
  it('returns a JSON 404 for an unknown route', async () => {
    const { fetch } = setup()

    const res = await fetch('/nope')

    assertEquals(res.status, 404)
    assertEquals(await res.json(), { error: 'No route for GET /gamelift/nope' })
  })

  it('returns a generic 500 when a dependency throws, without leaking the error', async () => {
    const { fetch, gameLiftHelper } = setup()
    gameLiftHelper.listLocations = spy(() =>
      Promise.reject(new Error('AccessDeniedException: secret detail'))
    )

    const res = await fetch('/locations')

    assertEquals(res.status, 500)
    const body = await res.json()
    assertEquals(body.error, 'Internal error')
    // the request id lets a client report the failure; it matches the response header
    assertEquals(typeof body.requestId, 'string')
    assertEquals(res.headers.get('x-request-id'), body.requestId)
    assertEquals(JSON.stringify(body).includes('secret detail'), false)
  })

  it('answers CORS preflight requests without calling the handlers', async () => {
    const { fetch, makeDeps } = setup()

    const res = await fetch('/match', {
      method: 'OPTIONS',
      headers: { origin: 'http://localhost:5173', 'access-control-request-method': 'POST' },
    })

    assertEquals(res.status, 204)
    assertEquals(res.headers.get('access-control-allow-origin'), '*')
    assertSpyCalls(makeDeps, 0)
  })
})
