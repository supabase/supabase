import net from 'node:net'
import postgres from 'postgres'

import { config } from './config.ts'
import { addSecret, baseUrl, ports, redact, requireStackVar, stackVar } from './env.ts'
import { onCleanup } from './names.ts'

/** A port the running pooler publishes on the host of the stack. */
export interface PoolerPort {
  mode: 'transaction' | 'session'
  port: number
}

/**
 * The host of the database ports: the host of the base URL, unless
 * `SELF_HOSTED_DB_HOST` names another one.
 */
export const dbHost =
  process.env.SELF_HOSTED_DB_HOST || new URL(baseUrl).hostname.replace(/^\[|\]$/g, '')

/**
 * The ports of the running pooler. Supavisor serves transaction and session
 * mode, the PgBouncer override publishes transaction mode only.
 */
export function poolerPorts(): PoolerPort[] {
  const transaction: PoolerPort = { mode: 'transaction', port: ports.poolerTransaction }
  if (config.pooler === 'pgbouncer') return [transaction]
  return [transaction, { mode: 'session', port: ports.postgres }]
}

/** The user name a pooler expects. Supavisor reads the tenant from it. */
export function poolerUser(role = 'postgres'): string {
  return config.pooler === 'supavisor' ? `${role}.${requireStackVar('POOLER_TENANT_ID')}` : role
}

/** Whether a TCP connection to a database port can be opened. */
export function canConnect(port: number, host = dbHost): Promise<boolean> {
  return new Promise((done) => {
    const socket = net.connect({ host, port })
    const finish = (open: boolean) => {
      socket.destroy()
      done(open)
    }
    socket.setTimeout(5000, () => finish(false))
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
  })
}

export interface ConnectOptions {
  /** Port to connect to. Defaults to the transaction port. */
  port?: number
  /** Database role. Defaults to `postgres`. */
  role?: string
  password?: string
  /** Run-time parameters sent when the connection starts. */
  parameters?: Record<string, string>
}

/**
 * A postgres.js client with one connection, through the pooler, closed when the
 * test file ends. It needs no Docker. Prepared statements are off, because in
 * transaction mode two statements can reach two server connections.
 */
export function connect(options: ConnectOptions = {}): postgres.Sql {
  const password = options.password ?? requireStackVar('POSTGRES_PASSWORD')
  addSecret(password)
  const sql = postgres({
    host: dbHost,
    port: options.port ?? ports.poolerTransaction,
    user: poolerUser(options.role),
    password,
    database: stackVar('POSTGRES_DB') ?? 'postgres',
    max: 1,
    prepare: false,
    idle_timeout: 5,
    connect_timeout: 10,
    connection: options.parameters ?? {},
    onnotice: () => {},
  })
  onCleanup('database connection', () => sql.end({ timeout: 2 }))
  return sql
}

/**
 * The message of a failed connection or query, safe to print. postgres.js puts
 * the query and its parameters on the error object, so never print the error.
 */
export function dbError(error: unknown): string {
  return redact(error instanceof Error ? error.message : String(error)).slice(0, 200)
}
