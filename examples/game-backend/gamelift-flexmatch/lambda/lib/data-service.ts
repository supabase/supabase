import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js'

import type { match, MatchConnectionInfo } from './db-models.js'
import type {
  AcceptMatchCompletedDetail,
  AcceptMatchDetail,
  GameLiftDataService,
  MatchmakingCancelledDetail,
  MatchmakingDetail,
  MatchmakingFailedDetail,
  MatchmakingGameSessionInfo,
  MatchmakingSearchingDetail,
  MatchmakingSucceededDetail,
  MatchmakingTicket,
  MatchmakingTimedOutDetail,
  PotentialMatchCreatedDetail,
  TicketStatus,
} from './models.js'

/*
the event lists every player in the match. keep their ids and teams, but only this ticket's own
player session ids: a game server that validates player sessions admits whoever presents one.
*/
const toMatchConnectionInfo = (
  info: MatchmakingGameSessionInfo,
  ticket: MatchmakingTicket
): MatchConnectionInfo => {
  const ownPlayerIds = new Set(ticket.players.map((p) => p.playerId))
  return {
    gameSessionArn: info.gameSessionArn,
    ipAddress: info.ipAddress,
    dnsName: info.dnsName,
    port: info.port,
    players: info.players.map(({ playerId, team, playerSessionId, accepted }) => ({
      playerId,
      team,
      playerSessionId: ownPlayerIds.has(playerId) ? playerSessionId : undefined,
      accepted,
    })),
  }
}

export const createGameLiftDataService = (supabaseAdmin: SupabaseClient): GameLiftDataService => {
  const db = () => supabaseAdmin.schema('gamelift')

  /*
  build an error that keeps the PostgREST details (code, message, details, hint).
  e.g. 42501 "permission denied for schema gamelift" means the key isn't service_role.
  */
  const dbError = (action: string, ticketIds: string[], error: PostgrestError): Error => {
    const parts = [`code=${error.code}`, `message=${error.message}`]
    if (error.details) parts.push(`details=${error.details}`)
    if (error.hint) parts.push(`hint=${error.hint}`)
    return new Error(`error ${action} for tickets: ${ticketIds} (${parts.join(', ')})`, {
      cause: error,
    })
  }

  /*
  map a matchmaking event to the ticket status it implies.
  returns undefined when the event shouldn't change the stored status.
  https://docs.aws.amazon.com/gameliftservers/latest/flexmatchguide/match-events.html
  */
  const mapMatchmakingEventToStatus = (detail: MatchmakingDetail): TicketStatus | undefined => {
    switch (detail.type) {
      case 'MatchmakingSearching':
        return 'SEARCHING'
      case 'PotentialMatchCreated':
        return detail.acceptanceRequired ? 'REQUIRES_ACCEPTANCE' : 'PLACING'
      case 'AcceptMatch':
        return 'REQUIRES_ACCEPTANCE'
      case 'AcceptMatchCompleted':
        // Rejected/TimedOut: GameLift sends a follow-up MatchmakingSearching or
        // MatchmakingCancelled event for each ticket, so leave the status alone here.
        return detail.acceptance === 'Accepted' ? 'PLACING' : undefined
      case 'MatchmakingSucceeded':
        return 'COMPLETED'
      case 'MatchmakingTimedOut':
        return 'TIMED_OUT'
      case 'MatchmakingCancelled':
        return 'CANCELLED'
      case 'MatchmakingFailed':
        return 'FAILED'
      default: {
        // compile error if a new event type is added to MatchmakingDetail without handling it
        const unhandled: never = detail
        // log rather than throw, so an unknown event doesn't poison the SQS queue with retries
        console.warn(`Unhandled matchmaking event type: ${(unhandled as { type: string }).type}`)
        return undefined
      }
    }
  }

  const updateMatchProgress = async (
    matchmakingEvent:
      | MatchmakingSearchingDetail
      | PotentialMatchCreatedDetail
      | AcceptMatchDetail
      | AcceptMatchCompletedDetail
  ): Promise<match[]> => {
    const status = mapMatchmakingEventToStatus(matchmakingEvent)
    if (!status) {
      return []
    }

    return updateOpenMatches(matchmakingEvent.tickets, (ticket) => ({
      status,
      game_session_connection_info: toMatchConnectionInfo(matchmakingEvent.gameSessionInfo, ticket),
    }))
  }

  /*
  update the match ticket status with success and gamelift connection information
  */
  const updateMatchSucceeded = async (
    matchmakingEvent: MatchmakingSucceededDetail
  ): Promise<match[]> => {
    const completedDate = new Date()

    return updateOpenMatches(matchmakingEvent.tickets, (ticket) => ({
      status: 'COMPLETED',
      game_session_connection_info: toMatchConnectionInfo(matchmakingEvent.gameSessionInfo, ticket),
      completed_date: completedDate,
    }))
  }

  // one update per ticket, because each row holds only its own ticket's player sessions
  const updateOpenMatches = async (
    tickets: MatchmakingTicket[],
    valuesFor: (ticket: MatchmakingTicket) => Partial<match>
  ): Promise<match[]> => {
    const updated = await Promise.all(
      tickets.map(async (ticket) => {
        const { data, error } = await db()
          .from('match')
          .update(valuesFor(ticket))
          .eq('ticket_id', ticket.ticketId)
          .notIn('status', ['COMPLETED', 'TIMED_OUT', 'CANCELLED', 'FAILED'])
          .filter('completed_date', 'is', 'null')
          .select('*')

        if (error) {
          throw dbError('updating match status', [ticket.ticketId], error)
        }

        return data as unknown as match[]
      })
    )

    return updated.flat()
  }

  //update the failure status, reason and message
  const updateMatchNotSucceeded = async (
    matchmakingEvent:
      | MatchmakingTimedOutDetail
      | MatchmakingCancelledDetail
      | MatchmakingFailedDetail
  ): Promise<match[]> => {
    const ticketIds = matchmakingEvent.tickets.map((f) => f.ticketId)

    const { data: updateTicketsStatusData, error: updateTicketsStatusError } = await db()
      .from('match')
      .update({
        status: mapMatchmakingEventToStatus(matchmakingEvent),
        status_message: matchmakingEvent.message,
        status_reason: matchmakingEvent.reason,
        completed_date: new Date(),
      })
      .in('ticket_id', ticketIds)
      .filter('completed_date', 'is', 'null')
      .select('*')

    if (updateTicketsStatusError) {
      throw dbError('updating matches status', ticketIds, updateTicketsStatusError)
    }

    return updateTicketsStatusData as unknown as match[]
  }

  // match the ticket id's in supabase database table.
  const lookupMatchInSupabase = async (ticketIds: string[]): Promise<match[]> => {
    const { data: matchesData, error: matchesError } = await db()
      .from('match')
      .select('*')
      .in('ticket_id', ticketIds)
      .returns<match[]>()

    if (matchesError) {
      throw dbError('getting matches', ticketIds, matchesError)
    }

    return matchesData as unknown as match[]
  }

  return {
    updateMatchProgress,
    updateMatchSucceeded,
    updateMatchNotSucceeded,
    lookupMatchInSupabase,
  }
}
