import { randomBytes } from 'node:crypto'
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { addSecret, baseUrl, dashboard, keys, redact } from './env.ts'

// The suite is a short-lived Node process: nothing to persist or refresh.
const clientOptions = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
}

/** A supabase-js client with the publishable key. The default for feature tests. */
export function publishableClient(): SupabaseClient {
  return createClient(baseUrl, keys.publishable, clientOptions)
}

/** A supabase-js client with the secret key, for setup, cleanup and admin calls. */
export function secretClient(): SupabaseClient {
  return createClient(baseUrl, keys.secret, clientOptions)
}

/** supabase-js clients with the legacy JWT keys. For the compatibility cases only. */
export const legacyClients = {
  anon(): SupabaseClient {
    return createClient(baseUrl, keys.legacy.anon, clientOptions)
  },
  serviceRole(): SupabaseClient {
    return createClient(baseUrl, keys.legacy.serviceRole, clientOptions)
  },
}

/** Headers for an `sb_` key: the key goes into `apikey` and nothing else. */
export function apiKeyHeaders(key: string): Record<string, string> {
  return { apikey: key }
}

/** Headers for a legacy JWT key, the way older clients send it. */
export function legacyKeyHeaders(key: string): Record<string, string> {
  return { apikey: key, Authorization: `Bearer ${key}` }
}

/** Basic auth headers with the dashboard credentials from the stack's `.env`. */
export function dashboardAuthHeaders(): Record<string, string> {
  const credentials = Buffer.from(`${dashboard.username}:${dashboard.password}`).toString('base64')
  addSecret(credentials)
  return { Authorization: `Basic ${credentials}` }
}

export interface GatewayRequest {
  method?: string
  headers?: Record<string, string>
  body?: string | Uint8Array<ArrayBuffer>
  /** Redirects are returned as they are by default. `follow` follows them. */
  redirect?: 'manual' | 'follow'
  timeoutMs?: number
}

export interface GatewayResponse {
  status: number
  headers: Headers
  /** The response body as text. */
  body: string
  /** The response body as bytes, for binary payloads. */
  bytes: Uint8Array
}

/**
 * Sends one request to the stack and returns what came back. For gateway
 * assertions, where the exact status and headers are the contract: no
 * retries, no redirect following by default, no interpretation of the body.
 *
 * `path` is relative to the base URL and starts with a slash.
 */
export async function gatewayFetch(
  path: string,
  request: GatewayRequest = {}
): Promise<GatewayResponse> {
  if (!path.startsWith('/')) throw new Error(`gatewayFetch needs a path that starts with /`)
  const method = request.method ?? 'GET'

  let response: Response
  let bytes: Uint8Array
  try {
    response = await fetch(baseUrl + path, {
      method,
      headers: request.headers,
      body: request.body,
      redirect: request.redirect ?? 'manual',
      signal: AbortSignal.timeout(request.timeoutMs ?? 30_000),
    })
    bytes = new Uint8Array(await response.arrayBuffer())
  } catch (error) {
    // The query string is left out: it can carry a token.
    throw new Error(`${method} ${path.split('?')[0]} got no response: ${describeError(error)}`)
  }

  return {
    status: response.status,
    headers: response.headers,
    body: new TextDecoder().decode(bytes),
    bytes,
  }
}

/**
 * The status a WebSocket upgrade request is answered with: 101 when the gateway
 * and the service accept it. `fetch` can't send an upgrade request. The
 * connection is closed right away.
 */
export function upgradeStatus(path: string): Promise<number> {
  const send = baseUrl.startsWith('https:') ? httpsRequest : httpRequest
  return new Promise((resolve, reject) => {
    const request = send(baseUrl + path, {
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Version': '13',
        'Sec-WebSocket-Key': randomBytes(16).toString('base64'),
      },
      signal: AbortSignal.timeout(10_000),
    })
    request.on('upgrade', (response, socket) => {
      socket.destroy()
      resolve(response.statusCode ?? 0)
    })
    request.on('response', (response) => {
      response.resume()
      resolve(response.statusCode ?? 0)
    })
    // The query string is left out: it carries the key.
    request.on('error', (error) =>
      reject(new Error(`Upgrade of ${path.split('?')[0]} got no response: ${describeError(error)}`))
    )
    request.end()
  })
}

/** Parses a response body as JSON. A body that is not JSON fails with the status and a short excerpt. */
export function parseJson<T = unknown>(response: GatewayResponse): T {
  try {
    return JSON.parse(response.body) as T
  } catch {
    const excerpt = redact(response.body.slice(0, 200))
    throw new Error(`Expected a JSON body, got status ${response.status} with: ${excerpt}`)
  }
}

/** A short, secret-free description of a failed `fetch`. */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return redact(String(error))
  const cause = error.cause
  const code = cause instanceof Error && 'code' in cause ? ` (${String(cause.code)})` : ''
  return redact(`${error.name}: ${error.message}${code}`)
}
