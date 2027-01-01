import type { match } from './db-models.js'
import type {
  EventBridgeMessage,
  GameLiftDataService,
  MatchmakingEvent,
  MatchmakingEventProcessor,
  MatchmakingSucceededDetail,
} from './models.js'

export const createMatchmakingEventProcessor = (
  dataService: GameLiftDataService
): MatchmakingEventProcessor => {
  const processMatchMakingEvent = async (
    matchmakingEvent: MatchmakingEvent
  ): Promise<match[] | undefined> => {
    const ticketIds = matchmakingEvent.detail.tickets.map((f) => f.ticketId)
    // IDs only: the full event has player IDs, session IDs and IP addresses, and it's logged before
    // the ticket is known to belong to this project.
    console.debug('MatchmakingEvent:', matchmakingEvent.detail.type, matchmakingEvent.id, ticketIds)

    let matches = await dataService.lookupMatchInSupabase(ticketIds)

    if (matches.length < 1) {
      console.warn('no matchmakingEvent found in database', ticketIds)
      return
    }

    console.debug(
      matchmakingEvent.detail.type,
      matchmakingEvent.detail.tickets.map((f) => f.ticketId)
    )

    switch (matchmakingEvent.detail.type) {
      case 'MatchmakingSearching':
      case 'PotentialMatchCreated':
      case 'AcceptMatch':
      case 'AcceptMatchCompleted':
        matches = await dataService.updateMatchProgress(matchmakingEvent.detail)
        break
      case 'MatchmakingSucceeded':
        const matchmakingSucceedEvent = matchmakingEvent as EventBridgeMessage<
          'GameLift Matchmaking Event',
          MatchmakingSucceededDetail
        >
        matches = await dataService.updateMatchSucceeded(matchmakingSucceedEvent.detail)
        break
      case 'MatchmakingTimedOut':
      case 'MatchmakingCancelled':
      case 'MatchmakingFailed':
        matches = await dataService.updateMatchNotSucceeded(matchmakingEvent.detail)
        break
      default:
        throw new Error('Unknown matchmakingEvent.detail.type:' + matchmakingEvent.detail)
    }

    console.debug('matches:', matches)

    return matches
  }

  return {
    processMatchMakingEvent,
  }
}
