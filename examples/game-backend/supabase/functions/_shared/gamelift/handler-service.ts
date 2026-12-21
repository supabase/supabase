import { type MatchmakingTicket } from 'npm:@aws-sdk/client-gamelift'

import { json } from '../helper.ts'
import { GameLiftDeps, Match, type MatchConnectionInfo } from './models.ts'
import { validateGameLiftMatchRequest } from './validation.ts'

// DescribeMatchmaking returns only this ticket's players and player sessions.
const toMatchConnectionInfo = (
  ticket: MatchmakingTicket
): MatchConnectionInfo | undefined => {
  const info = ticket.GameSessionConnectionInfo
  if (!info) return undefined

  const teams = new Map((ticket.Players ?? []).map((p) => [p.PlayerId, p.Team]))
  return {
    gameSessionArn: info.GameSessionArn,
    ipAddress: info.IpAddress,
    dnsName: info.DnsName,
    port: info.Port,
    players: (info.MatchedPlayerSessions ?? []).flatMap((s) =>
      s.PlayerId
        ? [{ playerId: s.PlayerId, team: teams.get(s.PlayerId), playerSessionId: s.PlayerSessionId }]
        : []
    ),
  }
}

export const createHandlerService = ({
  gameLiftRepository,
  gameLiftHelper,
  userClaims,
}: GameLiftDeps) => {
  const startMatchMakingHandler = async (body: unknown): Promise<Response> => {
    //validate the body
    const gameLiftMatchRequest = validateGameLiftMatchRequest(body)
    if (!gameLiftMatchRequest.valid || gameLiftMatchRequest.value == undefined) {
      return json({ error: 'Invalid request', props: gameLiftMatchRequest.props }, 400)
    }

    let match = await gameLiftRepository.getCreateMatch(userClaims.id)
    if (match.status.toUpperCase() == 'INITIAL') {
      //request a match from gamelift
      const matchMakingTicket = await gameLiftHelper.startMatchMakingCommand(
        userClaims.id,
        match.ticket_id,
        gameLiftMatchRequest.value
      )
      console.debug('startMatchMakingCommand matchMakingTicket', matchMakingTicket)
      match = await processStatusChange(matchMakingTicket, match)
    } else {
      match = await updateMatchStatusFromAWS(match)
    }

    return json(match)
  }

  const updateMatchStatusFromAWS = async (match: Match): Promise<Match> => {
    //describe existing match
    const ticketList = await gameLiftHelper.describeMatchmakingCommand([match.ticket_id])
    console.debug('describeMatchmakingCommand matchMakingTicket', ticketList)
    const matchMakingTicket = ticketList.find(
      (f: MatchmakingTicket) => f.TicketId == match.ticket_id
    )
    if (!matchMakingTicket) {
      console.warn('describe ticket not found', match.ticket_id)
      return match
    }

    if (match.status != matchMakingTicket.Status) {
      match = await processStatusChange(matchMakingTicket, match)
    }
    return match
  }

  const processStatusChange = async (
    matchMakingTicket: MatchmakingTicket,
    match: Match
  ): Promise<Match> => {
    switch (matchMakingTicket.Status) {
      case 'QUEUED':
      case 'SEARCHING':
      case 'REQUIRES_ACCEPTANCE':
      case 'PLACING':
        match = await gameLiftRepository.updateMatchStatusById(
          match.id,
          matchMakingTicket.Status,
          matchMakingTicket.StatusMessage,
          matchMakingTicket.StatusReason
        )
        break
      case 'FAILED':
      case 'TIMED_OUT':
      case 'CANCELLED':
        match = await gameLiftRepository.updateMatchFailureById(
          match.id,
          matchMakingTicket.Status,
          matchMakingTicket.StatusMessage,
          matchMakingTicket.StatusReason
        )
        break
      case 'COMPLETED':
        match = await gameLiftRepository.updateMatchCompletedById(
          match.id,
          matchMakingTicket.Status,
          toMatchConnectionInfo(matchMakingTicket)
        )
        break
      default:
        throw new Error(`Unknown matchMakingTicket.Status ${matchMakingTicket.Status}`)
    }

    return match
  }

  const listLocationsHandler = async (): Promise<Response> => {
    const locations = await gameLiftHelper.listLocations()
    return json(locations)
  }

  const getUserMatchByTicketHandler = async (ticketId: string): Promise<Response> => {
    let match = await gameLiftRepository.getMatchByTicketId(userClaims.id, ticketId)
    match = await updateMatchStatusFromAWS(match)
    return json(match)
  }

  return {
    startMatchMakingHandler,
    listLocationsHandler,
    getUserMatchByTicketHandler,
  }
}
