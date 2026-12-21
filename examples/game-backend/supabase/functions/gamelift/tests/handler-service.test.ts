import { assertEquals, assertRejects } from 'jsr:@std/assert'
import { afterEach, beforeEach, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCall, assertSpyCalls } from 'jsr:@std/testing/mock'

import { createHandlerService } from '../../_shared/gamelift/handler-service.ts'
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

const IN_PROGRESS = ['QUEUED', 'SEARCHING', 'REQUIRES_ACCEPTANCE', 'PLACING'] as const
const FAILED = ['FAILED', 'TIMED_OUT', 'CANCELLED'] as const
const AWS_CONNECTION_INFO = {
  GameSessionArn: 'arn:gs',
  IpAddress: '10.0.0.1',
  DnsName: 'gs.example',
  Port: 37016,
  MatchedPlayerSessions: [{ PlayerId: USER_ID, PlayerSessionId: 'psess-1' }],
}
const CONNECTION_INFO = {
  gameSessionArn: 'arn:gs',
  ipAddress: '10.0.0.1',
  dnsName: 'gs.example',
  port: 37016,
  players: [{ playerId: USER_ID, team: 'red', playerSessionId: 'psess-1' }],
}

const setup = (match = makeMatch(), canned: Parameters<typeof fakeHelper>[0] = {}) => {
  const gameLiftRepository = fakeRepository(match)
  const gameLiftHelper = fakeHelper(canned)
  const service = createHandlerService({ gameLiftRepository, gameLiftHelper, userClaims })
  return { service, gameLiftRepository, gameLiftHelper }
}

let restoreConsole: () => void
beforeEach(() => {
  restoreConsole = silenceConsole()
})
afterEach(() => restoreConsole())

describe('startMatchMakingHandler', () => {
  it('returns 400 with the validation errors and touches nothing else', async () => {
    const { service, gameLiftRepository, gameLiftHelper } = setup()

    const res = await service.startMatchMakingHandler({ global: 10 })

    assertEquals(res.status, 400)
    assertEquals(await res.json(), {
      error: 'Invalid request',
      props: { global: 'region must be an AWS region name, e.g. us-east-1' },
    })
    assertSpyCalls(gameLiftRepository.getCreateMatch, 0)
    assertSpyCalls(gameLiftHelper.startMatchMakingCommand, 0)
  })

  it('starts GameLift matchmaking for a new (INITIAL) match with the user, ticket and latencies', async () => {
    const { service, gameLiftRepository, gameLiftHelper } = setup(makeMatch({ status: 'INITIAL' }))

    const res = await service.startMatchMakingHandler(LATENCY)

    assertEquals(res.status, 200)
    assertSpyCall(gameLiftRepository.getCreateMatch, 0, { args: [USER_ID] })
    assertSpyCall(gameLiftHelper.startMatchMakingCommand, 0, {
      args: [USER_ID, TICKET_ID, LATENCY],
    })
    assertSpyCalls(gameLiftHelper.describeMatchmakingCommand, 0)
    assertEquals((await res.json()).status, 'QUEUED')
  })

  it('treats the INITIAL status case-insensitively', async () => {
    const { service, gameLiftHelper } = setup(makeMatch({ status: 'initial' }))

    await service.startMatchMakingHandler(LATENCY)

    assertSpyCalls(gameLiftHelper.startMatchMakingCommand, 1)
  })

  it('refreshes an existing open match from GameLift instead of starting a new one', async () => {
    const { service, gameLiftRepository, gameLiftHelper } = setup(
      makeMatch({ status: 'QUEUED', is_new: false }),
      { described: [makeTicket({ Status: 'SEARCHING' })] }
    )

    const res = await service.startMatchMakingHandler(LATENCY)

    assertSpyCalls(gameLiftHelper.startMatchMakingCommand, 0)
    assertSpyCall(gameLiftHelper.describeMatchmakingCommand, 0, { args: [[TICKET_ID]] })
    assertSpyCall(gameLiftRepository.updateMatchStatusById, 0, {
      args: [7, 'SEARCHING', undefined, undefined],
    })
    assertEquals((await res.json()).status, 'SEARCHING')
  })
})

describe('getUserMatchByTicketHandler', () => {
  it("looks the match up by the caller's user id and the ticket id", async () => {
    const { service, gameLiftRepository } = setup(makeMatch({ status: 'SEARCHING' }), {
      described: [makeTicket({ Status: 'SEARCHING' })],
    })

    const res = await service.getUserMatchByTicketHandler(TICKET_ID)

    assertEquals(res.status, 200)
    assertSpyCall(gameLiftRepository.getMatchByTicketId, 0, { args: [USER_ID, TICKET_ID] })
  })

  it('returns the stored match unchanged when the status has not changed', async () => {
    const match = makeMatch({ status: 'SEARCHING' })
    const { service, gameLiftRepository } = setup(match, {
      described: [makeTicket({ Status: 'SEARCHING' })],
    })

    const res = await service.getUserMatchByTicketHandler(TICKET_ID)

    assertEquals(await res.json(), match)
    assertSpyCalls(gameLiftRepository.updateMatchStatusById, 0)
    assertSpyCalls(gameLiftRepository.updateMatchFailureById, 0)
    assertSpyCalls(gameLiftRepository.updateMatchCompletedById, 0)
  })

  it('returns the stored match unchanged when GameLift no longer knows the ticket', async () => {
    const match = makeMatch({ status: 'SEARCHING' })
    const { service, gameLiftRepository } = setup(match, {
      described: [makeTicket({ TicketId: 'some-other-ticket', Status: 'FAILED' })],
    })

    const res = await service.getUserMatchByTicketHandler(TICKET_ID)

    assertEquals(await res.json(), match)
    assertSpyCalls(gameLiftRepository.updateMatchFailureById, 0)
  })

  for (const status of IN_PROGRESS) {
    it(`records ${status} as an in-progress status with its message and reason`, async () => {
      // getUserMatchByTicketHandler never starts matchmaking, so INITIAL is just "different".
      const { service, gameLiftRepository } = setup(makeMatch({ status: 'INITIAL' }), {
        described: [makeTicket({ Status: status, StatusMessage: 'msg', StatusReason: 'reason' })],
      })

      await service.getUserMatchByTicketHandler(TICKET_ID)

      assertSpyCall(gameLiftRepository.updateMatchStatusById, 0, {
        args: [7, status, 'msg', 'reason'],
      })
      assertSpyCalls(gameLiftRepository.updateMatchFailureById, 0)
    })
  }

  for (const status of FAILED) {
    it(`records ${status} as a failure with its message and reason`, async () => {
      const { service, gameLiftRepository } = setup(makeMatch({ status: 'SEARCHING' }), {
        described: [makeTicket({ Status: status, StatusMessage: 'msg', StatusReason: 'reason' })],
      })

      await service.getUserMatchByTicketHandler(TICKET_ID)

      assertSpyCall(gameLiftRepository.updateMatchFailureById, 0, {
        args: [7, status, 'msg', 'reason'],
      })
      assertSpyCalls(gameLiftRepository.updateMatchStatusById, 0)
    })
  }

  it('records COMPLETED with the connection info in the stored shape', async () => {
    const { service, gameLiftRepository } = setup(makeMatch({ status: 'PLACING' }), {
      described: [
        makeTicket({
          Status: 'COMPLETED',
          Players: [{ PlayerId: USER_ID, Team: 'red' }],
          GameSessionConnectionInfo: AWS_CONNECTION_INFO,
        }),
      ],
    })

    const res = await service.getUserMatchByTicketHandler(TICKET_ID)

    assertSpyCall(gameLiftRepository.updateMatchCompletedById, 0, {
      args: [7, 'COMPLETED', CONNECTION_INFO],
    })
    assertEquals((await res.json()).game_session_connection_info, CONNECTION_INFO)
  })

  it('throws on a status it does not know', async () => {
    const { service } = setup(makeMatch({ status: 'SEARCHING' }), {
      described: [makeTicket({ Status: 'SOMETHING_NEW' as never })],
    })

    await assertRejects(
      () => service.getUserMatchByTicketHandler(TICKET_ID),
      Error,
      'Unknown matchMakingTicket.Status SOMETHING_NEW'
    )
  })
})

describe('listLocationsHandler', () => {
  it('returns the locations from GameLift as JSON', async () => {
    const locations = [
      { locationName: 'eu-west-1', udpDomain: 'gamelift-ping.eu-west-1.api.aws', udpPort: 7770 },
    ]
    const { service } = setup(makeMatch(), { locations })

    const res = await service.listLocationsHandler()

    assertEquals(res.status, 200)
    assertEquals(res.headers.get('content-type'), 'application/json')
    assertEquals(await res.json(), locations)
  })
})
