// GameLift (AWS JSON 1.1): StartMatchmaking, DescribeMatchmaking, StopMatchmaking, ListLocations.

import type { ErrorRule } from '../config.ts';
import type { Player } from '../gamelift/tickets.ts';
import { toApiTicket } from '../gamelift/tickets.ts';
import {
  AwsError,
  jsonResponse,
  optionalInt,
  optionalString,
  optionalStringArray,
  requireString,
} from '../protocol.ts';
import type { MockState } from '../state.ts';

type Handler = (state: MockState, input: Record<string, unknown>) => Response

const handlers: Record<string, Handler> = {
  StartMatchmaking(state, input) {
    const configurationName = requireString(input, 'ConfigurationName')
    const ticketId = optionalString(input, 'TicketId')
    if (ticketId !== undefined && !/^[a-zA-Z0-9-.]{1,128}$/.test(ticketId)) {
      throw new AwsError('InvalidRequestException', 'TicketId must be 1-128 letters, digits, hyphens or periods')
    }
    const players = parsePlayers(input.Players)
    applyErrorRules(state.config.gamelift.errorRules, 'StartMatchmaking', players)
    const ticket = state.engine.start({ ticketId, configurationName, players })
    return jsonResponse('1.1', { MatchmakingTicket: toApiTicket(ticket) })
  },

  DescribeMatchmaking(state, input) {
    const ticketIds = optionalStringArray(input, 'TicketIds')
    if (!ticketIds || ticketIds.length === 0 || ticketIds.length > 10) {
      throw new AwsError('InvalidRequestException', 'TicketIds must have 1 to 10 ticket ids')
    }
    // Like GameLift, unknown ids are left out rather than failing the call.
    const tickets = ticketIds.flatMap((id) => {
      const ticket = state.engine.get(id)
      return ticket ? [toApiTicket(ticket)] : []
    })
    return jsonResponse('1.1', { TicketList: tickets })
  },

  StopMatchmaking(state, input) {
    state.engine.stop(requireString(input, 'TicketId'))
    return jsonResponse('1.1', {})
  },

  ListLocations(state, input) {
    const filters = optionalStringArray(input, 'Filters')
    const limit = optionalInt(input, 'Limit', 1, 200) ?? 100
    const nextToken = optionalString(input, 'NextToken')
    const start = nextToken === undefined ? 0 : Number(Buffer.from(nextToken, 'base64').toString('utf8'))
    if (!Number.isInteger(start) || start < 0) throw new AwsError('InvalidRequestException', 'NextToken is not valid')

    // All configured locations are AWS locations, so a CUSTOM-only filter returns none.
    const all = filters && !filters.includes('AWS') ? [] : state.config.gamelift.locations
    const page = all.slice(start, start + limit).map((loc) => ({
      LocationName: loc.name,
      LocationArn: `arn:aws:gamelift:${state.config.region}::location/${loc.name}`,
      PingBeacon: { UDPEndpoint: { Domain: loc.udpDomain, Port: loc.udpPort } },
    }))
    const body: Record<string, unknown> = { Locations: page }
    if (start + limit < all.length) body.NextToken = Buffer.from(String(start + limit)).toString('base64')
    return jsonResponse('1.1', body)
  },
}

export function handleGameLift(state: MockState, operation: string, input: Record<string, unknown>): Response {
  // Own properties only, so an operation such as "toString" isn't found on Object.prototype.
  const handler = Object.hasOwn(handlers, operation) ? handlers[operation] : undefined
  if (!handler) throw new AwsError('UnknownOperationException', `GameLift.${operation} isn't mocked`)
  return handler(state, input)
}

function parsePlayers(value: unknown): Player[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 200) {
    throw new AwsError('InvalidRequestException', 'Players must have 1 to 200 players')
  }
  return value.map((p, i) => {
    if (typeof p !== 'object' || p === null || typeof (p as Player).PlayerId !== 'string' || (p as Player).PlayerId === '') {
      throw new AwsError('InvalidRequestException', `Players[${i}].PlayerId is required`)
    }
    const latency = (p as Player).LatencyInMs
    if (latency !== undefined && (typeof latency !== 'object' || latency === null || Object.values(latency).some((ms) => typeof ms !== 'number'))) {
      throw new AwsError('InvalidRequestException', `Players[${i}].LatencyInMs must map regions to numbers`)
    }
    return p as Player
  })
}

/** Fails the call as configured when a player reports latency to one of the rule's regions. */
function applyErrorRules(rules: ErrorRule[], operation: string, players: Player[]): void {
  for (const rule of rules) {
    if (rule.operation !== operation) continue
    if (players.some((p) => p.LatencyInMs && rule.whenLatencyRegion in p.LatencyInMs)) {
      throw new AwsError(rule.type, rule.message, rule.status)
    }
  }
}
