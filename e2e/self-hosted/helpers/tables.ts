import { expect } from 'vitest'

import { gatewayFetch, type GatewayResponse } from './clients.ts'
import { config, type Gateway, type Service } from './config.ts'
import { credentialHeaders, type Credential } from './credentials.ts'
import { need, testWhen } from './services.ts'

/**
 * A value in a table row: the same on both gateways, or one per gateway with
 * the reason they differ.
 */
export type PerGateway<T> = T | ({ why: string } & Record<Gateway, T>)

export function forGateway<T>(value: PerGateway<T>): T {
  if (typeof value === 'object' && value !== null && 'why' in value) return value[config.gateway]
  return value as T
}

/** What has to come back: a status, and a pattern for the body where the status alone could be anyone's. */
export interface Answer {
  expect: PerGateway<number>
  /** Tells apart answers with the same status, for example by who gave it. */
  bodyMatches?: PerGateway<RegExp>
}

const OWN_WORDS = 'each gateway words its own answers'

/** The gateway's own 401: the request has no key that the gateway knows. */
export const REFUSED: Answer = {
  expect: 401,
  bodyMatches: { envoy: /^Unauthorized$/, kong: /"request_id"/, why: OWN_WORDS },
}

/** The gateway's own 403 for a key it knows on a route that is not for that key. */
export const NOT_FOR_THIS_KEY: Answer = {
  expect: 403,
  bodyMatches: {
    envoy: /^RBAC: access denied$/,
    kong: /You cannot consume this service/,
    why: OWN_WORDS,
  },
}

/** The gateway's own 403 on a route that is closed to everyone. */
export const BLOCKED: Answer = {
  expect: 403,
  bodyMatches: { envoy: /^RBAC: access denied$/, kong: /Access is forbidden/, why: OWN_WORDS },
}

/** The expected status as it appears in the name of a row. */
export function statusLabel(expected: PerGateway<number>): string {
  return typeof expected === 'number' ? String(expected) : 'a status per gateway'
}

/** One request to the gateway and what has to come back. */
export interface Row extends Answer {
  name: string
  /** The service that has to be part of the config for the row to run. */
  service: Service
  method?: string
  path: string
  /** Who the request is from. See `helpers/credentials.ts`. */
  as: Credential
  headers?: Record<string, string>
  body?: string
}

/** Sends the request of a row. */
export async function send(
  row: Omit<Row, 'name' | 'service' | 'expect'>,
  timeoutMs?: number
): Promise<GatewayResponse> {
  const headers = {
    ...(row.body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...row.headers,
    ...(await credentialHeaders(row.as)),
  }
  return gatewayFetch(row.path, { method: row.method, headers, body: row.body, timeoutMs })
}

/**
 * Sends the request of a row and checks the answer. A failure shows the status
 * only: a body can carry a token.
 */
export async function check(row: Row): Promise<void> {
  const response = await send(row)
  expect(response.status, `${row.method ?? 'GET'} ${row.path} as ${row.as}`).toBe(
    forGateway(row.expect)
  )
  if (row.bodyMatches !== undefined) {
    const pattern = forGateway(row.bodyMatches)
    expect(pattern.test(response.body), `the body matches ${pattern}`).toBe(true)
  }
}

/**
 * The rows of one route, one per credential: `{ secret: 200, none: 401 }`.
 * Each is named after the route, the credential and the status.
 */
export function routeRows(
  route: Pick<Row, 'service' | 'path' | 'method' | 'body'> & { route: string },
  expectations: Partial<Record<Credential, number | Answer>>
): Row[] {
  const { route: title, ...request } = route
  return Object.entries(expectations).map(([as, expected]) => {
    const answer = typeof expected === 'number' ? { expect: expected } : expected
    const status = statusLabel(answer.expect)
    return { ...request, ...answer, as: as as Credential, name: `${title}, ${as} -> ${status}` }
  })
}

/** One test per row. A row whose service the config lacks is reported as skipped. */
export function testRows(rows: Row[]): void {
  for (const row of rows) {
    testWhen(need.service(row.service))(row.name, () => check(row))
  }
}
