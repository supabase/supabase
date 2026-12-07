import type { SupabaseClient } from '@supabase/supabase-js'

import type { match } from './db-models.js'
import type {
  AcceptMatchCompletedDetail,
  AcceptMatchDetail,
  EventBridgeMessage,
  GameLiftDataService,
  GameLiftEvent,
  MatchmakingCancelledDetail,
  MatchmakingDetail,
  MatchmakingEvent,
  MatchmakingFailedDetail,
  MatchmakingSearchingDetail,
  MatchmakingSucceededDetail,
  MatchmakingTimedOutDetail,
  PotentialMatchCreatedDetail,
  TicketStatus,
} from './models.js'

export const createGameLiftDataService = (supabaseAdmin: SupabaseClient): GameLiftDataService => {
  const db = () => supabaseAdmin.schema('gamelift')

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
    const ticketIds = matchmakingEvent.tickets.map((f) => f.ticketId)

    const status = mapMatchmakingEventToStatus(matchmakingEvent)
    if (!status) {
      return []
    }

    const { data: updateTicketsStatusData, error: updateTicketsStatusError } = await db()
      .from('match')
      .update({
        status,
        game_session_connection_info: matchmakingEvent.gameSessionInfo,
      })
      .in('ticket_id', ticketIds)
      .notIn('status', ['COMPLETED', 'TIMED_OUT', 'CANCELLED', 'FAILED'])
      .filter('completed_date', 'is', 'null')
      .select('*')

    if (updateTicketsStatusError) {
      throw new Error(`error updating matches status for tickets: ${ticketIds}`)
    }

    return updateTicketsStatusData as unknown as match[]
  }

  /*
  update the match ticket status with success and gamelift connection information
  */
  const updateMatchSucceeded = async (
    matchmakingEvent: MatchmakingSucceededDetail
  ): Promise<match[]> => {
    const ticketIds = matchmakingEvent.tickets.map((f) => f.ticketId)

    const { data: updateTicketsStatusData, error: updateTicketsStatusError } = await db()
      .from('match')
      .update({
        status: mapMatchmakingEventToStatus(matchmakingEvent),
        game_session_connection_info: matchmakingEvent.gameSessionInfo,
        completed_date: new Date(),
      })
      .in('ticket_id', ticketIds)
      .filter('completed_date', 'is', 'null')
      .select('*')

    if (updateTicketsStatusError) {
      throw new Error(`error updating matches status for tickets: ${ticketIds}`)
    }

    return updateTicketsStatusData as unknown as match[]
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
      throw new Error(`error updating matches status for tickets: ${ticketIds}`)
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
      throw new Error(`error getting matches for tickets: ${ticketIds}`)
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
