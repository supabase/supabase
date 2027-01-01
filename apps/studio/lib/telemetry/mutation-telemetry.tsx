import type { Mutation } from '@tanstack/react-query'
import type { MutationErrorType } from 'common/telemetry-constants'
import { useEffect } from 'react'

import { isStudioError, type StudioErrorReason } from '@/lib/errors/studio-errors'
import { useTrack } from '@/lib/telemetry/track'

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
  project_quarantined: 'server',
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

function getProjectRef(variables: unknown): string | undefined {
  if (typeof variables !== 'object' || variables === null) return undefined
  for (const key of ['ref', 'projectRef']) {
    const value: unknown = Reflect.get(variables, key)
    if (typeof value === 'string') return value
  }
  return undefined
}

let registeredTrack: ReturnType<typeof useTrack> | undefined
const trackedMutations = new WeakSet<Mutation<unknown, unknown, unknown>>()

/**
 * Sends `resource_action_completed` for a mutation that opts in with `meta: { telemetry }`. Called
 * from the `MutationCache` callbacks in `data/query-client.ts`.
 */
export function trackResourceAction(
  mutation: Mutation<unknown, unknown, unknown>,
  variables: unknown,
  outcome: { result: 'success' } | { result: 'error'; error: unknown }
) {
  const resourceAction = mutation.options.meta?.telemetry
  if (
    resourceAction === undefined ||
    registeredTrack === undefined ||
    trackedMutations.has(mutation)
  ) {
    return
  }
  trackedMutations.add(mutation)

  // The route may have changed before the request finished, so attribute the event to the
  // project the mutation ran against
  const project = getProjectRef(variables)
  registeredTrack(
    'resource_action_completed',
    {
      resourceAction,
      ...(outcome.result === 'success'
        ? { result: 'success' }
        : { result: 'error', errorType: getMutationErrorType(outcome.error) }),
    },
    project === undefined ? undefined : { project }
  )
}

/**
 * Gives `trackResourceAction` the current page's telemetry context. Mount it once, inside the
 * router and the query client provider.
 */
export const MutationTelemetry = () => {
  const track = useTrack()

  useEffect(() => {
    registeredTrack = track
    return () => {
      registeredTrack = undefined
    }
  }, [track])

  return null
}
