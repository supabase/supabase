import { assertEquals, assertInstanceOf, assertRejects } from 'jsr:@std/assert'
import { afterEach, beforeEach, describe, it } from 'jsr:@std/testing/bdd'
import { assertSpyCalls, stub } from 'jsr:@std/testing/mock'
import {
  DescribeMatchmakingCommand,
  GameLiftClient,
  ListLocationsCommand,
  StartMatchmakingCommand,
} from 'npm:@aws-sdk/client-gamelift'

import { createGameliftHelper } from '../../_shared/gamelift/gamelift-helper.ts'
import { LATENCY, makeTicket, silenceConsole, TICKET_ID, USER_ID } from './fakes.ts'

/** Anything the stubbed client.send can receive: every SDK command carries its `input`. */
type SentCommand = { input: Record<string, unknown> }

/**
 * A real GameLiftClient (so SDK helpers like paginators accept it) whose `send` never reaches
 * AWS: `respond` decides the response for each command.
 */
function stubbedClient(respond: (command: SentCommand) => unknown) {
  const client = new GameLiftClient({
    region: 'eu-west-1',
    credentials: { accessKeyId: 'test', secretAccessKey: 'test' },
  })
  const send = stub(client, 'send', ((command: SentCommand) =>
    Promise.resolve().then(() => respond(command))) as GameLiftClient['send'])
  return { client, send, sent: () => send.calls.map((c) => c.args[0] as unknown as SentCommand) }
}

let restoreConsole: () => void
beforeEach(() => {
  restoreConsole = silenceConsole()
})
afterEach(() => restoreConsole())

describe('startMatchMakingCommand', () => {
  it('sends StartMatchmaking for the fakegame configuration with the player and latencies', async () => {
    const ticket = makeTicket({ Status: 'QUEUED' })
    const { client, sent } = stubbedClient(() => ({ MatchmakingTicket: ticket }))

    const result = await createGameliftHelper(client).startMatchMakingCommand(
      USER_ID,
      TICKET_ID,
      LATENCY
    )

    assertEquals(result, ticket)
    const [command] = sent()
    assertInstanceOf(command, StartMatchmakingCommand)
    assertEquals(command.input, {
      ConfigurationName: 'fakegame',
      TicketId: TICKET_ID,
      Players: [
        {
          PlayerId: USER_ID,
          PlayerAttributes: {
            skill: { N: 1450 },
            role: { S: 'support' },
            mapPreferences: { SL: ['forest'] },
          },
          LatencyInMs: LATENCY,
        },
      ],
    })
  })

  it('throws when GameLift returns no ticket', async () => {
    const { client } = stubbedClient(() => ({}))

    await assertRejects(
      () => createGameliftHelper(client).startMatchMakingCommand(USER_ID, TICKET_ID, LATENCY),
      Error,
      `StartMatchmaking returned no ticket for ${TICKET_ID}`
    )
  })

  it('passes AWS errors through', async () => {
    const { client } = stubbedClient(() => {
      throw new Error('ThrottlingException')
    })

    await assertRejects(
      () => createGameliftHelper(client).startMatchMakingCommand(USER_ID, TICKET_ID, LATENCY),
      Error,
      'ThrottlingException'
    )
  })
})

describe('describeMatchmakingCommand', () => {
  it('sends DescribeMatchmaking for the ticket ids and returns the ticket list', async () => {
    const tickets = [makeTicket({ Status: 'SEARCHING' })]
    const { client, sent } = stubbedClient(() => ({ TicketList: tickets }))

    const result = await createGameliftHelper(client).describeMatchmakingCommand([TICKET_ID])

    assertEquals(result, tickets)
    const [command] = sent()
    assertInstanceOf(command, DescribeMatchmakingCommand)
    assertEquals(command.input, { TicketIds: [TICKET_ID] })
  })

  it('returns an empty list when GameLift returns no TicketList', async () => {
    const { client } = stubbedClient(() => ({}))

    assertEquals(await createGameliftHelper(client).describeMatchmakingCommand([TICKET_ID]), [])
  })
})

describe('listLocations', () => {
  it('follows NextToken across pages and maps each location to its UDP ping beacon', async () => {
    const pages: Record<string, unknown> = {
      first: {
        Locations: [
          {
            LocationName: 'eu-west-1',
            LocationArn: 'arn:aws:gamelift:eu-west-1::location/eu-west-1',
            PingBeacon: { UDPEndpoint: { Domain: 'gamelift-ping.eu-west-1.api.aws', Port: 7770 } },
          },
        ],
        NextToken: 'page-2',
      },
      'page-2': {
        Locations: [
          {
            LocationName: 'us-east-1',
            LocationArn: 'arn:aws:gamelift:us-east-1::location/us-east-1',
          },
        ],
      },
    }
    const { client, send, sent } = stubbedClient(
      (command) => pages[(command.input.NextToken as string | undefined) ?? 'first']
    )

    const locations = await createGameliftHelper(client).listLocations()

    assertEquals(locations, [
      {
        locationName: 'eu-west-1',
        locationArn: 'arn:aws:gamelift:eu-west-1::location/eu-west-1',
        udpDomain: 'gamelift-ping.eu-west-1.api.aws',
        udpPort: 7770,
      },
      // No PingBeacon: the UDP fields are missing rather than an error.
      {
        locationName: 'us-east-1',
        locationArn: 'arn:aws:gamelift:us-east-1::location/us-east-1',
        udpDomain: undefined,
        udpPort: undefined,
      },
    ])
    assertSpyCalls(send, 2)
    const [first, second] = sent()
    assertInstanceOf(first, ListLocationsCommand)
    assertEquals(first.input.Filters, ['AWS'])
    assertEquals(first.input.Limit, 200)
    assertEquals(second.input.NextToken, 'page-2')
  })

  it('returns an empty list when a page has no Locations', async () => {
    const { client } = stubbedClient(() => ({}))

    assertEquals(await createGameliftHelper(client).listLocations(), [])
  })
})
