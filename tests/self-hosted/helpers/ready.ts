import { apiKeyHeaders, dashboardAuthHeaders, describeError, gatewayFetch } from './clients.ts'
import { keys, proxy } from './env.ts'

export interface WaitOptions {
  timeoutMs?: number
  intervalMs?: number
}

/** Waits for a time. */
export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Calls `attempt` until it returns something other than `undefined`, and
 * returns that. For anything that settles a moment after the request that
 * causes it. Throws when the time is up, naming what was waited for.
 */
export async function waitFor<T>(
  what: string,
  attempt: () => Promise<T | undefined>,
  options: WaitOptions = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 30_000
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const value = await attempt()
    if (value !== undefined) return value
    if (Date.now() >= deadline) {
      throw new Error(`Timed out after ${timeoutMs / 1000} s waiting for ${what}`)
    }
    await sleep(options.intervalMs ?? 1000)
  }
}

interface Upstream {
  name: string
  path: string
  redirect?: 'follow'
  headers: () => Record<string, string>
}

// One cheap request per upstream of the gateway. Each carries credentials the
// gateway accepts, so the answer comes from the service behind it, not from
// the gateway's own auth check.
const UPSTREAMS: Upstream[] = [
  { name: 'auth', path: '/auth/v1/health', headers: () => apiKeyHeaders(keys.publishable) },
  { name: 'rest', path: '/rest/v1/', headers: () => apiKeyHeaders(keys.secret) },
  {
    name: 'realtime',
    path: '/realtime/v1/api/ping',
    headers: () => apiKeyHeaders(keys.publishable),
  },
  { name: 'storage', path: '/storage/v1/status', headers: () => apiKeyHeaders(keys.publishable) },
  {
    name: 'functions',
    path: '/functions/v1/hello',
    headers: () => apiKeyHeaders(keys.publishable),
  },
  // Caddy and nginx have no route to pg-meta: the path would reach Studio.
  ...(proxy() === null
    ? [{ name: 'meta', path: '/pg/schemas', headers: () => apiKeyHeaders(keys.secret) }]
    : []),
  { name: 'studio', path: '/', redirect: 'follow', headers: dashboardAuthHeaders },
]

/** Returns `null` when the upstream answered, or a short note on what happened instead. */
async function probe(upstream: Upstream): Promise<string | null> {
  // Outside the try: a missing key is a setup error, not an upstream to wait for.
  const headers = upstream.headers()
  try {
    const response = await gatewayFetch(upstream.path, {
      headers,
      redirect: upstream.redirect,
      timeoutMs: 10_000,
    })
    return response.status === 200 ? null : `status ${response.status}`
  } catch (error) {
    return describeError(error)
  }
}

/**
 * Waits until the gateway serves every upstream. A gateway can answer 503 for
 * a service for a moment after that service's container was recreated, so
 * call this after any restart or recreate. Don't sleep for a fixed time.
 */
export async function waitForGateway(options: WaitOptions = {}): Promise<void> {
  let pending: string[] = []
  try {
    await waitFor(
      'the gateway to serve every upstream',
      async () => {
        const notes = await Promise.all(UPSTREAMS.map(probe))
        pending = UPSTREAMS.flatMap((upstream, i) =>
          notes[i] === null ? [] : [`${upstream.name}: ${notes[i]}`]
        )
        return pending.length === 0 ? true : undefined
      },
      { timeoutMs: 60_000, ...options }
    )
  } catch (error) {
    throw new Error(`${(error as Error).message}. Not ready: ${pending.join('; ')}`)
  }
}
