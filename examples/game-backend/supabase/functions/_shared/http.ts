import { Hono, type Context, type MiddlewareHandler } from '@hono/hono'
import { cors } from '@hono/hono/cors'
import { HTTPException } from '@hono/hono/http-exception'
import { requestId } from '@hono/hono/request-id'
import type { ContentfulStatusCode } from '@hono/hono/utils/http-status'
import type { SupabaseContext } from 'npm:@supabase/server@^1'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

import { dbErrorStatus, RepositoryError } from './db-error.ts'

/**
 * Shared HTTP plumbing for the Hono edge functions: CORS, a request id, one access-log line per
 * request, a JSON 404, and an error handler that maps thrown errors to a status code.
 *
 * Errors are logged as one JSON object per line so the Supabase log explorer can filter on
 * `fn`, `requestId` or `userId`. Responses for 5xx never include the original error message.
 */

export type Env = {
  Bindings: { ctx: SupabaseContext }
  Variables: { requestId: string }
}

/** Throw for expected failures. The message (and details) are sent to the client as-is. */
export class AppError extends Error {
  constructor(
    readonly status: ContentfulStatusCode,
    message: string,
    readonly code?: string,
    readonly details?: unknown
  ) {
    super(message)
    this.name = 'AppError'
  }
}

type Level = 'debug' | 'info' | 'warn' | 'error'

/** Writes one JSON log line. */
export const log = (level: Level, fields: Record<string, unknown>) =>
  console[level](JSON.stringify({ level, ts: new Date().toISOString(), ...fields }))

export const serializeError = (err: unknown) =>
  err instanceof Error
    ? {
        name: err.name,
        message: err.message,
        code: (err as { code?: unknown }).code,
        stack: err.stack,
        cause: err.cause === undefined ? undefined : String(err.cause),
      }
    : { value: String(err) }

type Classified = {
  status: ContentfulStatusCode
  message: string
  code?: string
  details?: unknown
}

/** Maps a thrown value to a status, a message that is safe to return, and an optional code. */
export function classifyError(err: unknown): Classified {
  if (err instanceof AppError) {
    return { status: err.status, message: err.message, code: err.code, details: err.details }
  }
  if (err instanceof HTTPException) {
    return { status: err.status as ContentfulStatusCode, message: err.message || 'Request failed' }
  }
  if (err instanceof RepositoryError) {
    const status = dbErrorStatus({ message: err.message, code: err.code }) as ContentfulStatusCode
    return { status, message: status >= 500 ? 'Internal error' : err.message, code: err.code }
  }

  // AWS SDK v3 service errors carry $fault ('client' | 'server') and $metadata.httpStatusCode.
  const aws = err as { name?: string; $fault?: string; $metadata?: { httpStatusCode?: number } }
  if (aws && typeof aws === 'object' && aws.$metadata) {
    if (aws.name === 'ThrottlingException' || aws.$metadata.httpStatusCode === 429) {
      return { status: 429, message: 'Too many requests', code: aws.name }
    }
    if (aws.$fault === 'client')
      return { status: 502, message: 'Upstream request rejected', code: aws.name }
    return { status: 502, message: 'Upstream service error', code: aws.name }
  }

  // fetchWithTimeout / AbortSignal.timeout
  if (err instanceof DOMException && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
    return { status: 504, message: 'Upstream timeout' }
  }

  return { status: 500, message: 'Internal error' }
}

// Supabase Cloud leaves CORS to the function. Locally, the self-hosted gateway (Envoy) applies its own
// CORS policy to /functions/v1 and replaces these headers, so changes here only show up in the cloud.

/**
 * The `cors` option for withSupabase, which answers every preflight itself before the Hono app
 * runs: the headers the Supabase SDK sends, plus x-request-id.
 */
export const supabaseCors = {
  headers: {
    ...corsHeaders,
    'Access-Control-Allow-Headers': `${corsHeaders['Access-Control-Allow-Headers']}, x-request-id`,
  },
}

// Preflight never reaches Hono (see supabaseCors), so only the response headers here apply.
const corsMiddleware = cors({ origin: '*', exposeHeaders: ['x-request-id'] })

/** Logs one line per request: status, duration and caller. */
const accessLog =
  (fn: string): MiddlewareHandler<Env> =>
  async (c, next) => {
    const start = performance.now()
    await next()
    const status = c.res.status
    log(status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info', {
      fn,
      msg: 'request',
      requestId: c.get('requestId'),
      method: c.req.method,
      path: c.req.path,
      status,
      durationMs: Math.round(performance.now() - start),
      userId: c.env?.ctx?.userClaims?.id,
    })
  }

/** Hono error handler: logs the error with request context and returns a JSON error body. */
export const errorHandler = (fn: string) => (err: Error, c: Context<Env>) => {
  const { status, message, code, details } = classifyError(err)
  log(status >= 500 ? 'error' : 'warn', {
    fn,
    msg: 'request failed',
    requestId: c.get('requestId'),
    method: c.req.method,
    path: c.req.path,
    status,
    userId: c.env?.ctx?.userClaims?.id,
    error: serializeError(err),
  })
  return c.json({ error: message, code, details, requestId: c.get('requestId') }, status)
}

/**
 * A Hono app under `/<fn>` with CORS, request id, access log, JSON 404 and error handling.
 * The function name is also the log tag, so it can't drift from the route.
 */
export const createBaseApp = (fn: string) => {
  const app = new Hono<Env>().basePath(`/${fn}`)
  app.use('*', corsMiddleware)
  app.use('*', requestId())
  app.use('*', accessLog(fn))
  app.notFound((c) => c.json({ error: `No route for ${c.req.method} ${c.req.path}` }, 404))
  app.onError(errorHandler(fn))
  return app
}

/**
 * Outer safety net for errors thrown outside the Hono app (withSupabase, auth, module setup).
 * Without it the runtime returns a bare 500 with no CORS headers, which browsers report as a
 * CORS failure instead of the real error.
 */
export const safeFetch =
  (fn: string, handler: (req: Request) => Promise<Response>) =>
  async (req: Request): Promise<Response> => {
    try {
      return await handler(req)
    } catch (err) {
      const id = req.headers.get('x-request-id') ?? crypto.randomUUID()
      log('error', {
        fn,
        msg: 'unhandled outside router',
        requestId: id,
        method: req.method,
        path: new URL(req.url).pathname,
        error: serializeError(err),
      })
      return Response.json(
        { error: 'Internal error', requestId: id },
        {
          status: 500,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Expose-Headers': 'x-request-id',
            'x-request-id': id,
          },
        }
      )
    }
  }

let globalHandlersInstalled = false

/**
 * Logs promise rejections nobody awaited (e.g. EdgeRuntime.waitUntil work) instead of letting
 * them kill the worker silently. Call once from each function's index.ts, not from tests.
 */
export const installGlobalErrorHandlers = (fn: string) => {
  if (globalHandlersInstalled) return
  globalHandlersInstalled = true
  globalThis.addEventListener('unhandledrejection', (event) => {
    event.preventDefault()
    log('error', { fn, msg: 'unhandled rejection', error: serializeError(event.reason) })
  })
  globalThis.addEventListener('error', (event) => {
    log('error', { fn, msg: 'uncaught exception', error: serializeError(event.error) })
  })
}
