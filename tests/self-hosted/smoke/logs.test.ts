import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { apiKeyHeaders, dashboardAuthHeaders, gatewayFetch, parseJson } from '../helpers/clients.ts'
import { compose, psql } from '../helpers/docker.ts'
import { keys, redact, stackDir } from '../helpers/env.ts'
import { createFunction } from '../helpers/functions.ts'
import { uniqueName } from '../helpers/names.ts'
import { waitFor } from '../helpers/ready.ts'
import { describeWhen, hasService, need, testWhen, type Unmet } from '../helpers/services.ts'

// The request Studio's Logs pages send. Every query here goes this way and not
// to the analytics service itself: Studio adds the project to the query, and
// Logflare treats a query with a project differently from one without
// (Logflare/logflare#4158). Only this path shows what a Studio user gets.
const LOGS_API = '/api/platform/projects/default/analytics/endpoints/logs.all'

// The tables Studio's Logs pages query, each with the Logflare source that
// Vector ships to (the `source_name` of a sink in volumes/logs/vector.yml).
// Logflare's `logs.all` endpoint maps one to the other.
const SOURCES = [
  { table: 'edge_logs', source: 'cloudflare.logs.prod' },
  { table: 'postgres_logs', source: 'postgres.logs' },
  { table: 'auth_logs', source: 'gotrue.logs.prod' },
  { table: 'postgrest_logs', source: 'postgREST.logs.prod' },
  { table: 'realtime_logs', source: 'realtime.logs.prod' },
  { table: 'storage_logs', source: 'storage.logs.prod.2' },
  { table: 'function_edge_logs', source: 'deno-relay-logs' },
  { table: 'function_logs', source: 'deno-subhosting-events' },
]

// The queries Studio's pages run for the two Edge Functions tables of a
// self-hosted stack: `genDefaultQuery` in apps/studio, under
// components/interfaces/Settings/Logs. Keep them in step with it.
const STUDIO_INVOCATIONS_SQL =
  'select id, function_edge_logs.timestamp, event_message from function_edge_logs ' +
  'order by timestamp desc limit 100'
const studioFunctionLogsSql = (functionId: string) =>
  'select id, function_logs.timestamp, event_message, metadata.event_type, ' +
  'metadata.function_id, metadata.execution_id, metadata.level from function_logs ' +
  `cross join unnest(metadata) as metadata where (metadata.function_id = '${functionId}') ` +
  'order by timestamp desc limit 100'

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

const HOUR_MS = 60 * 60 * 1000
// Logflare's own health path, as its container sees it.
const HEALTH_URL = 'http://localhost:4000/health'
// The part of Vector's log that is read: the time the queries cover. On a
// stack that has run for long, an older line would fail every run.
const VECTOR_LOG_WINDOW = ['--since', '60m']
// Vector sends in batches, and Logflare stores what it gets a moment later.
const ARRIVAL = { timeoutMs: 60_000, intervalMs: 2000 }
const QUERY_TIMEOUT_MS = 10_000
// Above the arrival time plus one more query, so a log that never arrives
// fails with what the last query returned, not with a bare test timeout.
const ARRIVAL_TEST = { timeout: 90_000 }

type Row = Record<string, unknown>

interface LogsAnswer {
  status: number
  /** The `error` of the answer as text, or `null` when it has none. */
  error: string | null
  /** The `result` of the answer, or `null` when it is not an array. */
  rows: Row[] | null
}

/** Runs a logs query through Studio, over the time from `since` until now. */
async function queryLogs(sql: string, since = Date.now() - HOUR_MS): Promise<LogsAnswer> {
  const params = new URLSearchParams({
    sql,
    iso_timestamp_start: new Date(since).toISOString(),
    iso_timestamp_end: new Date(Date.now() + 60_000).toISOString(),
  })
  const response = await gatewayFetch(`${LOGS_API}?${params}`, {
    headers: dashboardAuthHeaders(),
    timeoutMs: QUERY_TIMEOUT_MS,
  })
  const body = parseJson<{ error?: unknown; result?: unknown }>(response)
  const error =
    body.error === undefined || body.error === null
      ? null
      : redact(typeof body.error === 'string' ? body.error : JSON.stringify(body.error))
  return {
    status: response.status,
    error: error === null ? null : error.slice(0, 200),
    rows: Array.isArray(body.result) ? (body.result as Row[]) : null,
  }
}

// What an assertion compares, so a failure shows the status and the error but
// no log lines: a logged request can carry a token in its query string.
function outline(answer: LogsAnswer) {
  return { status: answer.status, error: answer.error, result: answer.rows ? 'rows' : 'none' }
}

const ANSWERED = { status: 200, error: null, result: 'rows' }

/**
 * Repeats a query until `pick` finds what it looks for in the rows, and
 * returns that. A query that fails ends the wait at once: waiting does not
 * mend it.
 */
async function waitForLogs<T>(
  what: string,
  sql: string,
  pick: (rows: Row[]) => T | undefined,
  since?: number
): Promise<T> {
  let seen = 'nothing'
  try {
    return await waitFor(
      what,
      async () => {
        const answer = await queryLogs(sql, since)
        if (answer.error !== null || answer.rows === null) {
          const problem = answer.error ?? 'no result'
          throw new Error(`The query for ${what} failed: status ${answer.status}, ${problem}`)
        }
        seen = `status ${answer.status}, ${answer.rows.length} rows`
        return pick(answer.rows)
      },
      ARRIVAL
    )
  } catch (error) {
    const message = (error as Error).message
    throw new Error(
      message.startsWith('Timed out') ? `${message}. The last query returned: ${seen}` : message,
      { cause: error }
    )
  }
}

const anyRows = (rows: Row[]) => (rows.length > 0 ? rows : undefined)

// The challenge of a 401, for example `Basic`. The dashboard's sign-in sends
// one, which tells its 401 apart from the 401 of a service behind the gateway.
function challenge(response: { headers: Headers }): string | null {
  return response.headers.get('www-authenticate')?.split(' ')[0] ?? null
}

// What Postgres writes to its log is set on its command line. The base file
// keeps out everything below a fatal error, and docker-compose.logs.yml lets
// warnings and errors in. The running server is asked once, before the tests
// are registered, because a stack can be started with another level.
const WRITES_WARNINGS = [
  'debug5',
  'debug4',
  'debug3',
  'debug2',
  'debug1',
  'info',
  'notice',
  'warning',
]
const postgresLogLevel =
  hasService('analytics') && need.docker() === null
    ? await psql('show log_min_messages;').catch(() => 'unknown')
    : 'unknown'
const needPostgresWarnings = (): Unmet =>
  need.service('analytics') ??
  need.docker() ??
  (WRITES_WARNINGS.includes(postgresLogLevel)
    ? null
    : `Postgres writes no warning to its log: log_min_messages is ${postgresLogLevel}`)

describeWhen(need.service('analytics'))('logs', () => {
  // How many rows a table has is not part of any case: postgres_logs, for
  // one, has none on a new stack. The counts are printed for whoever reads
  // the run, after the cases below have made their traffic.
  afterAll(async () => {
    const counts: string[] = []
    for (const { table } of SOURCES) {
      const answer = await queryLogs(`select id from ${table} limit 100`).catch(() => null)
      // A stack that does not answer one query will not answer the next.
      if (!answer?.rows) break
      counts.push(`${table} ${answer.rows.length === 100 ? '100+' : answer.rows.length}`)
    }
    if (counts.length === SOURCES.length) {
      console.log(`Log rows of the last hour: ${counts.join(', ')}`)
    }
  })

  describe('queries through Studio', () => {
    // A query that Logflare cannot run still returns 200, with an `error` in
    // the body, so the body is what counts.
    test.for(SOURCES)('$table answers a query', async ({ table }) => {
      const answer = await queryLogs(
        `select id, timestamp, event_message from ${table} order by timestamp desc limit 5`
      )
      expect(outline(answer)).toEqual(ANSWERED)
    })

    test('edge_logs answers the nested form the Logs Explorer uses', async () => {
      const answer = await queryLogs(
        'select t.timestamp, r.method, r.path, s.status_code from edge_logs as t ' +
          'cross join unnest(metadata) as m cross join unnest(m.request) as r ' +
          'cross join unnest(m.response) as s order by t.timestamp desc limit 5'
      )
      expect(outline(answer)).toEqual(ANSWERED)
    })

    // A sink that is added to vector.yml needs a row in SOURCES, and with it a
    // query case above.
    testWhen(need.docker())('cover every source Vector ships to', async () => {
      const vectorConfig = await readFile(join(stackDir, 'volumes', 'logs', 'vector.yml'), 'utf8')
      const shipped = [...vectorConfig.matchAll(/[?&]source_name=([^'"&\s]+)/g)].map((m) => m[1])
      expect([...new Set(shipped)].sort()).toEqual(SOURCES.map((row) => row.source).sort())
    })
  })

  // Each case makes its own traffic, with a name no other request has, and
  // looks for exactly that. Matches are by equality, which Logflare translates
  // for its Postgres backend for every field used here.
  describe('ingestion', () => {
    test('a request through the gateway arrives in edge_logs', ARRIVAL_TEST, async () => {
      // No such table, so PostgREST refuses it. The gateway logs it all the same.
      const path = `/rest/v1/${uniqueName('request')}`
      const response = await gatewayFetch(path, { headers: apiKeyHeaders(keys.publishable) })

      const rows = await waitForLogs(
        'the request in edge_logs',
        'select r.method, r.path, s.status_code from edge_logs as t ' +
          'cross join unnest(metadata) as m cross join unnest(m.request) as r ' +
          `cross join unnest(m.response) as s where r.path = '${path}'`,
        anyRows
      )
      expect(rows[0]).toEqual({ method: 'GET', path, status_code: response.status })
    })

    test('a failed sign-in arrives in auth_logs', ARRIVAL_TEST, async () => {
      const response = await gatewayFetch('/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { ...apiKeyHeaders(keys.publishable), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `${uniqueName('user')}@example.com`,
          password: 'not-a-real-password',
        }),
      })
      expect(response.status).toBe(400)

      // Auth's request log has no field a client can set, so this case is
      // found by what it is and by when it happened. The time is the stack's
      // own, from the response, because its clock can differ from this host's.
      // The header has whole seconds, hence the margin.
      const answeredAt = Date.parse(response.headers.get('date') ?? '')
      const since = (Number.isNaN(answeredAt) ? Date.now() : answeredAt) - 5000

      const rows = await waitForLogs(
        'the failed sign-in in auth_logs',
        'select m.path, m.status, m.error_code from auth_logs as t ' +
          'cross join unnest(metadata) as m ' +
          "where m.path = '/token' and m.error_code = 'invalid_credentials'",
        anyRows,
        since
      )
      expect(rows[0]).toEqual({ path: '/token', status: 400, error_code: 'invalid_credentials' })
    })

    testWhen(needPostgresWarnings())(
      'a warning of Postgres arrives in postgres_logs',
      ARRIVAL_TEST,
      async () => {
        const message = uniqueName('warning')
        await psql(`do $$ begin raise warning '${message}'; end $$;`)

        // The wait is the assertion: it throws when no such row arrives.
        await waitForLogs(
          'the warning in postgres_logs',
          `select event_message from postgres_logs where regexp_contains(event_message, '${message}')`,
          anyRows
        )
      }
    )

    test(
      'a request for a function that does not exist arrives in function_edge_logs',
      ARRIVAL_TEST,
      async () => {
        // The functions router answers this request itself, and logs it like
        // any other. So this case needs no function, and no Docker tier.
        const name = uniqueName('missing')
        const response = await gatewayFetch(`/functions/v1/${name}`, {
          headers: apiKeyHeaders(keys.publishable),
        })
        expect(response.status).toBe(404)

        // The wait is the assertion: it throws when no such row arrives.
        await waitForLogs(
          'the request in function_edge_logs',
          `select event_message from function_edge_logs where event_message = 'GET /${name} 404'`,
          anyRows
        )
      }
    )
  })

  // The functions router writes one record per request. A second worker next
  // to it passes on what a function prints and when it boots or stops. Vector
  // sends the first kind to function_edge_logs and the second to
  // function_logs. Needs the Docker tier for the throwaway function, which is
  // a directory in the stack's volumes/functions.
  describeWhen(need.docker())('Edge Functions logs', () => {
    const message = uniqueName('message')
    let name: string

    // The record of the request that was answered, with its fields by name.
    const requestRecord = () =>
      waitForLogs(
        "the function's request record in function_edge_logs",
        'select event_message, response.status_code, request.method, request.pathname, ' +
          'm.function_id, m.execution_id, m.execution_time_ms from function_edge_logs ' +
          'cross join unnest(metadata) as m cross join unnest(m.response) as response ' +
          `cross join unnest(m.request) as request where m.function_id = '${name}'`,
        (rows) => rows.find((row) => row.status_code === 200)
      )

    beforeAll(async () => {
      name = await createFunction(
        'logs',
        `Deno.serve(() => {\n  console.log(${JSON.stringify(message)})\n  return new Response('ok')\n})\n`
      )
      // The first request starts the function's worker. Every request that is
      // answered writes one request record and one line of output.
      let seen = 'no answer'
      await waitFor(
        'the throwaway function to answer',
        async () => {
          const response = await gatewayFetch(`/functions/v1/${name}`, {
            headers: apiKeyHeaders(keys.publishable),
            timeoutMs: 10_000,
          }).catch(() => undefined)
          seen = response === undefined ? 'no answer' : `status ${response.status}`
          return response?.status === 200 ? true : undefined
        },
        { timeoutMs: 45_000 }
      ).catch((error: Error) => {
        throw new Error(`${error.message}. Its last answer: ${seen}`, { cause: error })
      })
    })

    test("a function's request arrives in function_edge_logs", ARRIVAL_TEST, async () => {
      // Studio's list of invocations has the request. The wait is the
      // assertion: it throws when no such row arrives.
      await waitForLogs(
        "the function's request in Studio's list of invocations",
        STUDIO_INVOCATIONS_SQL,
        (rows) => rows.find((row) => row.event_message === `GET /${name} 200`)
      )

      expect(await requestRecord()).toEqual({
        event_message: `GET /${name} 200`,
        status_code: 200,
        method: 'GET',
        pathname: `/${name}`,
        function_id: name,
        execution_id: expect.stringMatching(UUID),
        execution_time_ms: expect.any(Number),
      })
    })

    test("a function's console output arrives in function_logs", ARRIVAL_TEST, async () => {
      // console.log ends its line with a newline, which is stored as part of
      // the message.
      const output = await waitForLogs(
        "the function's console output in Studio's logs of the function",
        studioFunctionLogsSql(name),
        (rows) => rows.find((row) => String(row.event_message).trimEnd() === message)
      )
      expect({
        event_type: output.event_type,
        function_id: output.function_id,
        level: output.level,
      }).toEqual({ event_type: 'Log', function_id: name, level: 'info' })

      // One worker ran the function: what it printed and the request it
      // answered carry the same execution id.
      expect(output.execution_id).toMatch(UUID)
      expect(output.execution_id).toBe((await requestRecord()).execution_id)
    })

    test("a function's boot arrives in function_logs", ARRIVAL_TEST, async () => {
      const boot = await waitForLogs(
        "the function's boot in Studio's logs of the function",
        studioFunctionLogsSql(name),
        (rows) => rows.find((row) => row.event_type === 'Boot')
      )
      expect({ function_id: boot.function_id, level: boot.level }).toEqual({
        function_id: name,
        level: 'info',
      })
    })
  })

  // The analytics service is for Studio and Vector, which reach it on the
  // stack's network. The gateway has no route to it, so a request for it ends
  // at the dashboard's sign-in, like every other path that is not an API. The
  // `Basic` challenge shows that the 401 is the dashboard's: Logflare answers
  // a request without its own token with a 401 too, but without a challenge,
  // and its health path with a 200.
  describe('exposure', () => {
    test.for([
      {
        name: 'the query API without a key',
        path: '/analytics/v1/api/endpoints/query/logs.all',
        headers: () => ({}),
      },
      {
        name: 'the query API with a publishable key',
        path: '/analytics/v1/api/endpoints/query/logs.all',
        headers: () => apiKeyHeaders(keys.publishable),
      },
      {
        name: 'the query API with a secret key',
        path: '/analytics/v1/api/endpoints/query/logs.all',
        headers: () => apiKeyHeaders(keys.secret),
      },
      { name: 'the health path', path: '/analytics/v1/health', headers: () => ({}) },
    ])('the gateway does not route to analytics: $name', async ({ path, headers }) => {
      const response = await gatewayFetch(path, { headers: headers() })
      expect({ status: response.status, challenge: challenge(response) }).toEqual({
        status: 401,
        challenge: 'Basic',
      })
    })

    test("Studio's logs API returns 401 without the dashboard credentials", async () => {
      const response = await gatewayFetch(`${LOGS_API}?sql=select+1`)
      expect({ status: response.status, challenge: challenge(response) }).toEqual({
        status: 401,
        challenge: 'Basic',
      })
    })
  })

  describe('services', () => {
    testWhen(need.docker())('Logflare reports healthy on the stack network', async () => {
      const curl = ['curl', '-sS', '--fail', '--max-time', '10', '-o', '/dev/null']
      const result = await compose(['exec', '-T', 'analytics', ...curl, HEALTH_URL])
      // The output is shown on a failure but not compared: compose can add a
      // warning of its own to it.
      const output = redact(result.stderr.trim()).slice(-300)
      expect({ code: result.code, problem: result.problem }, output).toEqual({
        code: 0,
        problem: null,
      })
    })

    // Vector gives up on a batch that Logflare refuses, for example one sent
    // with an API key Logflare does not know, and says so in its own log. The
    // logs of that batch are lost. Runs last, so it also sees this file's traffic.
    testWhen(need.docker())('Vector has dropped no request', async () => {
      const logs = await compose([
        'logs',
        '--no-color',
        '--no-log-prefix',
        ...VECTOR_LOG_WINDOW,
        'vector',
      ])
      expect({ code: logs.code, problem: logs.problem }).toEqual({ code: 0, problem: null })

      const dropped = `${logs.stdout}\n${logs.stderr}`
        .split('\n')
        .filter((line) => line.includes('Not retriable; dropping the request'))
      // Named fields of Vector's own lines, not the lines themselves.
      const distinct = (pattern: RegExp) => [
        ...new Set(dropped.map((line) => redact(pattern.exec(line)?.[1] ?? '?'))),
      ]
      expect({
        dropped: dropped.length,
        sinks: distinct(/component_id=(\w+)/),
        reasons: distinct(/reason="([^"]*)"/),
      }).toEqual({ dropped: 0, sinks: [], reasons: [] })
    })
  })
})
