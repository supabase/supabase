import { MutationCache, onlineManager, QueryCache, QueryClient } from '@tanstack/react-query'

import {
  getProjectRefFromQueryKey,
  getProjectRefFromVariables,
  recordProjectQuarantine,
} from './projects/project-quarantine-query'
import { IS_PLATFORM } from '@/lib/constants'
import { reportQueryError } from '@/lib/errors/report-studio-error'
import { isStudioError } from '@/lib/errors/studio-errors'
import { trackResourceAction } from '@/lib/telemetry/mutation-telemetry'

// When running locally we don't need the internet
// so we can pretend we're online all the time
if (!IS_PLATFORM) {
  onlineManager.setOnline(true)
}

// OpenAPI path patterns, as set on `error.endpoint`
const PG_META_QUERY_ENDPOINT = '/platform/pg-meta/{ref}/query'
export const SKIP_RETRY_ENDPOINTS = new Set([
  '/platform/projects/{ref}/run-lints',
  '/platform/organizations/{slug}/usage',
  PG_META_QUERY_ENDPOINT,
  '/v1/projects/{ref}/analytics/endpoints/logs.all',
])

export const MAX_RETRY_FAILURE_COUNT = 3

function isQueryEndpointStatementTimeout(error: unknown) {
  return (
    isStudioError(error) &&
    error.endpoint === PG_META_QUERY_ENDPOINT &&
    !!error.message?.includes('canceling statement due to statement timeout')
  )
}

let queryClient: QueryClient | undefined

export function getQueryClient() {
  const _queryClient: QueryClient =
    queryClient ??
    new QueryClient({
      // Report once per failed fetch, after retries are exhausted
      queryCache: new QueryCache({
        onError: (error, query) => {
          reportQueryError(error)
          recordProjectQuarantine(_queryClient, error, getProjectRefFromQueryKey(query.queryKey))
        },
      }),
      mutationCache: new MutationCache({
        onSuccess: (_data, variables, _context, mutation) =>
          trackResourceAction(mutation, variables, { result: 'success' }),
        onError: (error, variables, _context, mutation) => {
          reportQueryError(error)
          recordProjectQuarantine(_queryClient, error, getProjectRefFromVariables(variables))
          trackResourceAction(mutation, variables, { result: 'error', error })
        },
      }),
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000, // 1 minute
          retry(failureCount, error) {
            // Don't retry on 4xx errors
            if (
              isStudioError(error) &&
              error.code !== undefined &&
              error.code >= 400 &&
              error.code < 500 &&
              // Still retry on 429s (rate limit)
              error.code !== 429
            ) {
              return false
            }

            // Skip retries for specific endpoints to avoid unnecessary load
            // CRITICAL: We must still retry 429 (rate limit) errors even on these endpoints.
            // Without this exception, queries fail immediately on rate limits, causing the
            // frontend to issue fresh requests (via refetch/user actions), which amplifies
            // the rate limiting problem. By retrying 429s with proper backoff (using the
            // retryAfter header below), we respect rate limits and prevent request storms.
            if (
              isStudioError(error) &&
              error.endpoint !== undefined &&
              SKIP_RETRY_ENDPOINTS.has(error.endpoint) &&
              error.code !== 429
            ) {
              return false
            }

            if (failureCount < MAX_RETRY_FAILURE_COUNT) {
              return true
            }

            return false
          },
          retryDelay(failureCount, error) {
            if (isStudioError(error) && error.retryAfter) {
              return error.retryAfter * 1000
            }

            // react-query default: doubles, starting at 1000ms, with each attempt, but will not exceed 30 seconds
            return Math.min(1000 * 2 ** failureCount, 30000)
          },
          refetchOnWindowFocus(query) {
            // [Joshen] Opting to not refetch a /query request that failed due to a statement
            // timeout, presumably that it'll just run into the same issue. Can however be overriden
            // on a per case basis on each individual query hook
            if (isQueryEndpointStatementTimeout(query.state.error)) return false
            return true
          },
          refetchOnReconnect(query) {
            if (isQueryEndpointStatementTimeout(query.state.error)) return false
            return true
          },
        },
      },
    })

  // For SSG and SSR always create a new queryClient
  if (typeof window === 'undefined') return _queryClient
  // Create the queryClient once in the client
  if (!queryClient) queryClient = _queryClient

  return queryClient
}
