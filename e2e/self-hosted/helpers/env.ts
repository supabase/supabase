import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { callerDir, stackDir } from './dirs.ts'
import { parseDotenv } from './dotenv.ts'

export { stackDir } from './dirs.ts'
export { parseDotenv } from './dotenv.ts'

function loadStackVars(dir: string): Record<string, string> {
  const file = join(dir, '.env')
  if (!existsSync(file)) {
    throw new Error(
      `No .env in ${dir}. Set SELF_HOSTED_DIR to the docker/ directory of a running ` +
        `self-hosted stack. The suite reads keys, ports and COMPOSE_FILE from its .env.`
    )
  }
  return parseDotenv(readFileSync(file, 'utf8'))
}

/** A reverse proxy in front of the stack, added by its override file. */
export type Proxy = 'caddy' | 'nginx'

function proxyIn(files: string[]): Proxy | null {
  for (const file of files) {
    const name = /(?:^|\/)docker-compose\.(caddy|nginx)\.ya?ml$/.exec(file)?.[1]
    if (name !== undefined) return name as Proxy
  }
  return null
}

// Behind a proxy the gateway has no port on the host, so the proxy's address
// is the way in.
function baseUrlFrom(vars: Record<string, string>): { source: string; value?: string } {
  if (process.env.SELF_HOSTED_BASE_URL) {
    return { source: 'SELF_HOSTED_BASE_URL', value: process.env.SELF_HOSTED_BASE_URL }
  }
  if (proxyIn(composeFiles()) !== null) {
    const domain = vars.PROXY_DOMAIN?.trim()
    return { source: 'PROXY_DOMAIN', value: domain ? `https://${domain}` : undefined }
  }
  return { source: 'SUPABASE_PUBLIC_URL', value: vars.SUPABASE_PUBLIC_URL }
}

function resolveBaseUrl(source: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `No base URL: ${source} is not set in ${join(stackDir, '.env')}. ` +
        `Set it there, or set SELF_HOSTED_BASE_URL.`
    )
  }
  const url = URL.parse(value.trim())
  // The value is not echoed: a URL can embed credentials.
  if (url === null) throw new Error(`${source} is not a valid URL`)
  if (url.username !== '' || url.password !== '') {
    throw new Error(`${source} must not contain credentials`)
  }
  return (url.origin + url.pathname).replace(/\/+$/, '')
}

/**
 * The directory that groups write their result files into, from
 * `SELF_HOSTED_RESULTS_DIR`. `undefined` when it is not set: nothing is
 * written then.
 */
export const resultsDir = process.env.SELF_HOSTED_RESULTS_DIR
  ? resolve(callerDir, process.env.SELF_HOSTED_RESULTS_DIR)
  : undefined

/** Where the upgrade tests keep what they wrote, for a later run that reads it back. */
export const stateDir = process.env.SELF_HOSTED_STATE_DIR
  ? resolve(callerDir, process.env.SELF_HOSTED_STATE_DIR)
  : undefined

const vars = loadStackVars(stackDir)

const chosen = baseUrlFrom(vars)

/** Base URL of the stack, without a trailing slash. */
export const baseUrl = resolveBaseUrl(chosen.source, chosen.value)

/** The variable that `baseUrl` came from. */
export const baseUrlSource = chosen.source

/**
 * The URL the stack itself is set up with, `SUPABASE_PUBLIC_URL`, without a
 * trailing slash. `undefined` when the stack's `.env` doesn't set it. It is
 * the base URL unless `SELF_HOSTED_BASE_URL` names another address.
 */
export const publicUrl = vars.SUPABASE_PUBLIC_URL?.trim().replace(/\/+$/, '') || undefined

/** A variable from the stack's `.env`, or `undefined` when it is unset or empty. */
export function stackVar(name: string): string | undefined {
  return vars[name] || undefined
}

/** A variable from the stack's `.env`. Throws, naming the variable, when it is unset or empty. */
export function requireStackVar(name: string): string {
  const value = stackVar(name)
  if (value === undefined) {
    throw new Error(`${name} is not set in ${join(stackDir, '.env')}`)
  }
  return value
}

function port(name: string): number {
  const value = Number(requireStackVar(name))
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} in ${join(stackDir, '.env')} is not a port number`)
  }
  return value
}

/**
 * API keys. The `sb_` keys are the default everywhere in the suite. The legacy
 * JWT keys are for the compatibility cases only.
 */
export const keys = {
  get publishable() {
    return requireStackVar('SUPABASE_PUBLISHABLE_KEY')
  },
  get secret() {
    return requireStackVar('SUPABASE_SECRET_KEY')
  },
  legacy: {
    get anon() {
      return requireStackVar('ANON_KEY')
    },
    get serviceRole() {
      return requireStackVar('SERVICE_ROLE_KEY')
    },
  },
}

export const dashboard = {
  get username() {
    return requireStackVar('DASHBOARD_USERNAME')
  },
  get password() {
    return requireStackVar('DASHBOARD_PASSWORD')
  },
}

/** What an S3 client needs to sign a request for Storage's S3 protocol endpoint. */
export const s3Protocol = {
  get accessKeyId() {
    return requireStackVar('S3_PROTOCOL_ACCESS_KEY_ID')
  },
  get secretAccessKey() {
    return requireStackVar('S3_PROTOCOL_ACCESS_KEY_SECRET')
  },
  get region() {
    return requireStackVar('REGION')
  },
}

/** Host ports the stack publishes, as written in its `.env`. */
export const ports = {
  get postgres() {
    return port('POSTGRES_PORT')
  },
  get poolerTransaction() {
    return port('POOLER_PROXY_PORT_TRANSACTION')
  },
}

/**
 * The compose files of the running config, in order, as listed in
 * `COMPOSE_FILE`. A value in the environment wins over the one in `.env`,
 * because that is what `docker compose` itself does.
 */
export function composeFiles(): string[] {
  const value = process.env.COMPOSE_FILE || stackVar('COMPOSE_FILE') || 'docker-compose.yml'
  return value.split(':').filter(Boolean)
}

/** The reverse proxy in front of the running config, or `null`. */
export function proxy(files: string[] = composeFiles()): Proxy | null {
  return proxyIn(files)
}

/** Switches of the suite itself. See the README for what each one enables. */
export const flags = {
  /** `'0'` turns the Docker tier off, `'1'` requires it, anything else detects it. */
  docker: process.env.SELF_HOSTED_DOCKER,
  disruptive: process.env.SELF_HOSTED_DISRUPTIVE === '1',
  slow: process.env.SELF_HOSTED_SLOW === '1',
  /** Length of the Realtime soak in minutes. `0` when the variable is not set: no soak. */
  realtimeSoakMinutes: soakMinutes(process.env.SELF_HOSTED_REALTIME_SOAK_MINUTES),
}

// A value that is not a time would turn the soak off without a word, so it
// stops the run.
function soakMinutes(value: string | undefined): number {
  if (value === undefined || value === '') return 0
  const minutes = Number(value)
  if (!Number.isFinite(minutes) || minutes < 0) {
    throw new Error('SELF_HOSTED_REALTIME_SOAK_MINUTES has to be a number of minutes, such as 15')
  }
  return minutes
}

// Shorter values are settings such as an expiry, and masking them would hide
// unrelated text.
const MIN_SECRET_LENGTH = 6
const SECRET_NAME = /KEY|SECRET|PASSWORD|PASS$|TOKEN|JWT|COOKIE/
const secrets = new Set<string>()
for (const [name, value] of Object.entries(vars)) {
  if (SECRET_NAME.test(name)) addSecret(value)
}

/** Registers a value created at run time (a token, a signed URL) to be masked by `redact`. */
export function addSecret(value: string): void {
  if (value.length >= MIN_SECRET_LENGTH) secrets.add(value)
}

/**
 * Masks every known secret in a string. Test output is public in CI, so any
 * text built from a response, a command line or an error goes through this
 * before it reaches an assertion message or the console.
 */
export function redact(text: string): string {
  let result = text
  // Longest first, so a secret that contains another one is masked whole.
  for (const secret of [...secrets].sort((a, b) => b.length - a.length)) {
    result = result.replaceAll(secret, '[redacted]')
  }
  return result
}

/**
 * Fails when the stack's `.env` lacks a credential the suite uses in every
 * run, or what an S3 client needs to sign a request. Called once, from the
 * global setup.
 */
export function assertCredentials(): void {
  const hints: Record<string, string> = {
    SUPABASE_PUBLISHABLE_KEY: 'run `sh utils/add-new-auth-keys.sh --update-env`',
    SUPABASE_SECRET_KEY: 'run `sh utils/add-new-auth-keys.sh --update-env`',
    ANON_KEY: 'run `sh utils/generate-keys.sh --update-env`',
    SERVICE_ROLE_KEY: 'run `sh utils/generate-keys.sh --update-env`',
    DASHBOARD_USERNAME: 'set it in .env',
    DASHBOARD_PASSWORD: 'set it in .env',
    S3_PROTOCOL_ACCESS_KEY_ID: 'set it in .env, as in .env.example',
    S3_PROTOCOL_ACCESS_KEY_SECRET: 'set it in .env, as in .env.example',
    REGION: 'set it in .env, as in .env.example',
  }
  const missing = Object.keys(hints).filter((name) => stackVar(name) === undefined)
  if (missing.length > 0) {
    const lines = missing.map((name) => `  ${name}: ${hints[name]}`)
    throw new Error(
      `${join(stackDir, '.env')} has no value for:\n${lines.join('\n')}\n` +
        `Recreate the stack after you change keys.`
    )
  }
}
