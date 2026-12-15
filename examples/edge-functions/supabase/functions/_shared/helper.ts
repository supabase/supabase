export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

export const json = (body: unknown, status = 200, allow: string = 'POST, OPTIONS') =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
      Allow: allow,
    },
  })

export const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Reads a JSON body, or returns undefined when the body is empty or not valid JSON. */
export const readJson = async (req: Request): Promise<unknown> => {
  try {
    return await req.json()
  } catch {
    return undefined
  }
}

/**
 * A fetch that gives up after `timeoutMs`, for supabase-js clients (pass it as
 * `supabaseOptions.global.fetch`). Without it, a request to an overloaded PostgREST waits until
 * the runtime kills the worker, and nothing is logged. On timeout supabase-js returns an
 * `error` rather than throwing, so callers' existing `if (error)` branches handle it.
 * Aborting only stops waiting: a query that already reached Postgres still runs to completion.
 */
export const fetchWithTimeout =
  (timeoutMs: number): typeof fetch =>
  async (input, init) => {
    const timeout = AbortSignal.timeout(timeoutMs)
    const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout
    try {
      return await fetch(input, { ...init, signal })
    } catch (err) {
      if (timeout.aborted) {
        const url = new URL(input instanceof Request ? input.url : String(input))
        console.error('upstream request timed out', {
          method: init?.method ?? (input instanceof Request ? input.method : 'GET'),
          path: url.pathname,
          timeoutMs,
        })
      }
      throw err
    }
  }
