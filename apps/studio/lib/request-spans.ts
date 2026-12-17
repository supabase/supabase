import type { Span } from '@sentry/react'

// Names Sentry's `http.client` spans after the OpenAPI path template (`GET /platform/projects/{ref}`)
// instead of the raw URL (`GET https://api.supabase.com/platform/projects/abcdefghijklmnopqrst`), so
// request counts and durations aggregate per endpoint rather than per project (FE-3826).
//
// The SDK starts the span inside its patched `fetch`, after our request middleware has run, and its
// `onRequestSpanStart` hook only receives the span and the request headers. The endpoint is handed
// over through a module variable that is set only for the synchronous `fetch()` call: the SDK
// starts the span, and calls the hook, before that call returns.

interface RequestEndpoint {
  endpoint: string
  method: string
}

let dispatching: RequestEndpoint | undefined

/**
 * Runs `dispatch` (which must call `fetch` synchronously) with the request's endpoint available to
 * `nameRequestSpan`. The endpoint is cleared as soon as the call returns, so it can never leak to
 * an unrelated request.
 */
export function withRequestEndpoint<T>(request: RequestEndpoint | undefined, dispatch: () => T): T {
  dispatching = request
  try {
    return dispatch()
  } finally {
    dispatching = undefined
  }
}

/** For `onRequestSpanStart`. Leaves spans for requests that didn't go through `fetchHandler` alone. */
export function nameRequestSpan(span: Span): void {
  if (!dispatching) return
  const { endpoint, method } = dispatching
  span.updateName(`${method.toUpperCase()} ${endpoint}`)
  span.setAttribute('url.template', endpoint)
}

// Studio's own plumbing, not dashboard data. These dominate `http.client` volume (feature flags,
// telemetry events and identify calls, status page, deployment check) and would swamp
// per-route request counts.
const EXCLUDED_PATH_PREFIXES = ['/dashboard/api/']
const EXCLUDED_PATH_FRAGMENTS = ['/platform/telemetry/']

/** For `shouldCreateSpanForRequest`: false drops the span for Studio's own non-data requests. */
export function shouldCreateSpanForRequest(url: string): boolean {
  let pathname: string
  try {
    // The base only resolves relative URLs; it never leaves this function
    pathname = new URL(url, 'http://localhost').pathname
  } catch {
    return true
  }

  return !(
    EXCLUDED_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    EXCLUDED_PATH_FRAGMENTS.some((fragment) => pathname.includes(fragment))
  )
}
