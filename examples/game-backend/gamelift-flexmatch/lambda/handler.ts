import { createClient } from '@supabase/supabase-js'
import type { SQSBatchItemFailure, SQSBatchResponse, SQSEvent } from 'aws-lambda'

import { loadSupabaseConfig } from './lib/config.js'
import { createGameLiftDataService } from './lib/data-service.js'
import { createMatchmakingEventProcessor } from './lib/matchmaking-event-processor.js'
import { createMessageProcessor } from './lib/message-processor.js'

// Top-level await runs once per cold start (Lambda init phase), so the secret is read once and
// reused by every invocation in this execution environment.
const supabaseConfig = await loadSupabaseConfig()
export const supabase = createClient(supabaseConfig.url, supabaseConfig.serviceRoleKey)

const dataService = createGameLiftDataService(supabase)
const matchMakingEventProcessor = createMatchmakingEventProcessor(dataService)
const messageProcessor = createMessageProcessor(matchMakingEventProcessor)

export const handler = async (event: SQSEvent): Promise<SQSBatchResponse> => {
  const batchItemFailures: SQSBatchItemFailure[] = []

  for (const record of event.Records) {
    try {
      await messageProcessor.processMessage(record)
    } catch (error) {
      console.error(`Failed to process message ${record.messageId}:`, error)
      // Add failed message ID so SQS retries only this specific record
      batchItemFailures.push({ itemIdentifier: record.messageId })
    }
  }

  return { batchItemFailures }
}
