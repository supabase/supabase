import type { SQSRecord } from 'aws-lambda'

import type {
  GameLiftEvent,
  MatchmakingEvent,
  MatchmakingEventProcessor,
  MessageProcessor,
} from './models.js'

export const createMessageProcessor = (
  matchMakingEventProcessor: MatchmakingEventProcessor
): MessageProcessor => {
  const processMessage = async (record: SQSRecord): Promise<void> => {
    console.debug('Message ID:', record.messageId)

    // Parse JSON payload if your producer sends JSON strings
    const payload = JSON.parse(record.body) as GameLiftEvent
    switch (payload['detail-type']) {
      case 'GameLift Matchmaking Event':
        await matchMakingEventProcessor.processMatchMakingEvent(payload as MatchmakingEvent)
        break
      case 'GameLift Queue Placement Event':
        console.debug(`GameLift Queue Placement Event:`, record.messageId, payload)
        break
      case 'GameLift Fleet State Change':
        console.debug(`GameLift Fleet State Change:`, record.messageId, payload)
        break
      default:
        throw new Error(`Unknown event ID:${record.messageId}: ${payload['detail-type']}`)
    }
  }

  return {
    processMessage,
  }
}
