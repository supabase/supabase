import {
  DescribeMatchmakingCommand,
  GameLiftClient,
  paginateListLocations,
  StartMatchmakingCommand,
  type DescribeMatchmakingCommandInput,
  type LocationModel,
  type MatchmakingTicket,
  type StartMatchmakingCommandInput,
} from 'npm:@aws-sdk/client-gamelift'

import { GameLiftHelper, LatencyMap, LocationResponseModel } from './models.ts'

/** The real client, built on first use so importing this module never needs AWS config. */
let defaultClient: GameLiftClient | undefined
const getDefaultClient = (): GameLiftClient => {
  if (!defaultClient) {
    const awsRegion = Deno.env.get('AWS_REGION')
    console.log('awsRegion', awsRegion)
    defaultClient = new GameLiftClient({ region: awsRegion })
  }
  return defaultClient
}

/** @param client GameLift client to use; tests pass one with a stubbed `send`. */
export const createGameliftHelper = (
  client: GameLiftClient = getDefaultClient()
): GameLiftHelper => {
  const listLocations = async (): Promise<LocationResponseModel[]> => {
    const locations: LocationModel[] = []

    // Use the built-in paginator to handle NextToken automatically
    const paginator = paginateListLocations(
      { client },
      {
        Filters: ['AWS'], // Optional: "AWS" | "CUSTOM" (omit to return both)
        Limit: 200, // Max 200 per page
      }
    )

    for await (const page of paginator) {
      if (page.Locations) {
        locations.push(...page.Locations)
      }
    }

    // Extract the UDP endpoint domain and port for each location
    return locations.map((loc) => ({
      locationName: loc.LocationName,
      locationArn: loc.LocationArn,
      udpDomain: loc.PingBeacon?.UDPEndpoint?.Domain,
      udpPort: loc.PingBeacon?.UDPEndpoint?.Port,
    }))
  }

  const startMatchMakingCommand = async (
    userId: string,
    ticketId: string,
    latencyInMs: LatencyMap
  ): Promise<MatchmakingTicket> => {
    const input: StartMatchmakingCommandInput = {
      // Name of your FlexMatch MatchmakingConfiguration
      ConfigurationName: 'fakegame',

      // Optional: omit to let GameLift auto-generate a UUID
      TicketId: ticketId,

      // Players to match together (must include attributes expected by your rule set)
      Players: [
        {
          PlayerId: userId,
          PlayerAttributes: {
            skill: { N: 1450 }, // Number attribute
            role: { S: 'support' }, // String attribute
            mapPreferences: { SL: ['forest'] }, // String list attribute
          },
          LatencyInMs: latencyInMs,
        },
      ],
    }
    console.debug('startMatchMakingCommand', input)

    const response = await client.send(new StartMatchmakingCommand(input))
    console.debug('Ticket ID:', response.MatchmakingTicket?.TicketId)
    console.debug('Status:', response.MatchmakingTicket?.Status) // Initially "QUEUED"
    console.debug('MatchmakingTicket', response.MatchmakingTicket)
    if (!response.MatchmakingTicket) {
      throw new Error(`StartMatchmaking returned no ticket for ${ticketId}`)
    }
    return response.MatchmakingTicket
  }

  const describeMatchmakingCommand = async (ticketIds: string[]): Promise<MatchmakingTicket[]> => {
    const input: DescribeMatchmakingCommandInput = {
      TicketIds: ticketIds, // Accepts up to 10 ticket IDs per call
    }

    console.debug('describeMatchmakingCommand')

    const response = await client.send(new DescribeMatchmakingCommand(input))

    for (const ticket of response.TicketList ?? []) {
      console.log({
        ticketId: ticket.TicketId,
        status: ticket.Status,
        statusReason: ticket.StatusReason,
        statusMessage: ticket.StatusMessage,
        estimatedWaitTime: ticket.EstimatedWaitTime,
        connectionInfo: ticket.GameSessionConnectionInfo, // Populated when Status === "COMPLETED"
      })
    }

    console.debug('TicketList', response.TicketList)

    return response.TicketList ?? []
  }

  return {
    listLocations,
    startMatchMakingCommand,
    describeMatchmakingCommand,
  }
}
