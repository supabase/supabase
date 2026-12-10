import type { MutationErrorType } from 'common/telemetry-constants'

import { isStudioError, type StudioErrorReason } from '@/lib/errors/studio-errors'

// A Record so a new error reason fails typecheck until it gets a category here.
const MUTATION_ERROR_TYPES: Record<StudioErrorReason, MutationErrorType> = {
  unauthorized: 'permission',
  forbidden: 'permission',
  client_error: 'validation',
  user_input: 'validation',
  user_sql: 'validation',
  not_found: 'not_found',
  rate_limited: 'rate_limited',
  connection_timeout: 'timeout',
  network_unreachable: 'network',
  offline: 'network',
  request_aborted: 'network',
  server_error: 'server',
  empty_body: 'server',
  // The pooler ran out of client slots, which is a capacity limit on our side, not a bad request
  session_pool_limit: 'server',
  studio_sql: 'unknown',
  unexpected: 'unknown',
}

/**
 * Categorizes a failed mutation for telemetry, never by its message, which can quote the
 * customer's data.
 */
export function getMutationErrorType(error: unknown): MutationErrorType {
  return isStudioError(error) ? MUTATION_ERROR_TYPES[error.reason] : 'unknown'
}
