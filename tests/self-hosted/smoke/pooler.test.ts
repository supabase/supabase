import { beforeAll, describe, expect, test, type TestContext } from 'vitest'

import { canConnect, connect, dbError, dbHost, poolerPorts } from '../helpers/db.ts'
import { addSecret } from '../helpers/env.ts'
import { config, describeWhen, need } from '../helpers/services.ts'

// The connection pooler as an app uses it: a Postgres client on the host,
// through the published ports.

const PARAMETER_BYTES = 4 * 1024 * 1024
const QUERY_TIMEOUT_MS = 15_000
// `simple` is not in the option types of postgres.js, which reads it.
const EXTENDED_PROTOCOL = { prepare: false, simple: false }

// A query that the pooler never answers would otherwise only end with the
// test's own timeout, without saying what hung. A failed query is thrown again
// as its message only: the runner prints every property of an error, and
// postgres.js puts the query's arguments on it.
function within<T>(what: string, query: PromiseLike<T>): Promise<T> {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`no answer in ${QUERY_TIMEOUT_MS / 1000} s`)),
      QUERY_TIMEOUT_MS
    )
  })
  return Promise.race([query, timeout])
    .catch((error) => {
      throw new Error(`${what}: ${dbError(error)}`)
    })
    .finally(() => clearTimeout(timer))
}

// A remote stack may not publish its database ports, so a closed port skips
// there. With the Docker tier the stack is on this host, where the ports are
// published, so a closed one fails.
function requireOpen(open: boolean, port: number, context: TestContext) {
  const closed = `nothing accepts connections on ${dbHost}:${port}`
  if (need.docker() === null && !open) throw new Error(closed)
  context.skip(!open, closed)
}

describe.each(poolerPorts())(`${config.pooler}, $mode mode`, ({ port }) => {
  let open = false
  beforeAll(async () => {
    open = await canConnect(port)
  })

  test('accepts the login and keeps a setting for the length of a transaction', async (context) => {
    requireOpen(open, port, context)
    const sql = connect({ port })
    const timeout = await within(
      'transaction',
      sql.begin(async (tx) => {
        await tx`set local statement_timeout = 12345`
        const [row] = await tx`show statement_timeout`
        return String(row.statement_timeout)
      })
    )
    expect(timeout).toBe('12345ms')
  })

  // supabase/supavisor#1239: queries sent before the answer to the first one
  // was in were never answered. postgres.js sends them that way only on an open
  // connection, and only without parameters: with one, and no prepared
  // statements, it waits for each answer. `simple: false` keeps the extended
  // query protocol.
  test('answers 6 queries that are sent together on one connection', async (context) => {
    requireOpen(open, port, context)
    const sql = connect({ port })
    const numbers = [1, 2, 3, 4, 5, 6]
    await within('connect', sql`select 1`)
    const rows = await within(
      'pipelined queries',
      Promise.all(
        numbers.map((n) =>
          sql.unsafe(`select ${n}::int as n, pg_sleep(0.05)`, [], EXTENDED_PROTOCOL)
        )
      )
    )
    expect(rows.map((result) => result[0].n)).toEqual(numbers)
  })

  test('passes a 4 MB parameter through', async (context) => {
    requireOpen(open, port, context)
    const sql = connect({ port })
    const value = 'x'.repeat(PARAMETER_BYTES)
    const [row] = await within(
      'large parameter',
      sql`
        select length(v) as length, v = repeat('x', length(v)) as same
        from (select ${value}::text as v) as sent
      `
    )
    expect(row).toEqual({ length: PARAMETER_BYTES, same: true })
  })

  test('rejects a wrong password', async (context) => {
    requireOpen(open, port, context)
    const password = 'sh-test-wrong-password'
    addSecret(password)
    const sql = connect({ port, password })
    const started = Date.now()
    const outcome = await within(
      'wrong password',
      sql`select 1`.then(
        () => 'accepted',
        (error) => dbError(error)
      )
    )
    // Reported only: a pooler may slow down the answer to a failed login.
    console.log(`wrong password rejected after ${((Date.now() - started) / 1000).toFixed(1)} s`)
    expect(outcome).toMatch(/password|authentication|SASL/i)
  })
})

describeWhen(need.pooler('pgbouncer'))('PgBouncer startup parameters', () => {
  // docker-compose.pgbouncer.yml lists search_path in
  // IGNORE_STARTUP_PARAMETERS: in transaction mode the value could stay on a
  // server connection that another client gets next
  // (pgbouncer/pgbouncer#1635). So the connection is accepted and keeps the
  // default search_path.
  test('accepts search_path at connect and ignores it', async (context) => {
    const [{ port }] = poolerPorts()
    requireOpen(await canConnect(port), port, context)
    const show = async (parameters?: Record<string, string>) => {
      const sql = connect({ port, parameters })
      const [row] = await within('show search_path', sql`show search_path`)
      return String(row.search_path)
    }
    const byDefault = await show()
    expect(byDefault).not.toBe('extensions')
    expect(await show({ options: '-c search_path=extensions' })).toBe(byDefault)
  })
})
