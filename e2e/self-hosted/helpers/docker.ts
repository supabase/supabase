import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { config } from './config.ts'
import { composeFiles, flags, redact, stackDir, stackVar } from './env.ts'

export interface CommandResult {
  /** Exit code. `null` when the command did not run to its end, see `problem`. */
  code: number | null
  /** Why the command has no exit code: it timed out or could not be started. */
  problem: string | null
  stdout: string
  stderr: string
}

export interface CommandOptions {
  /** Text to write to the command's standard input. */
  input?: string
  /**
   * The command is stopped after this time. The default is below the default
   * test timeout, so a command cannot outlive its test and overlap with the
   * next one. A test that needs longer raises both.
   */
  timeoutMs?: number
}

const DEFAULT_TIMEOUT_MS = 25_000

function run(args: string[], options: CommandOptions = {}): Promise<CommandResult> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  return new Promise((done) => {
    const child = execFile(
      'docker',
      args,
      { cwd: stackDir, timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        // error.message holds the whole command line, which can carry
        // credentials, so it is never passed on.
        let problem: string | null = null
        if (error !== null && typeof error.code !== 'number') {
          if (error.code === 'ENOENT') problem = 'the docker command is not available'
          else if (error.killed) problem = `timed out after ${timeoutMs / 1000} s`
          else problem = `could not run (${String(error.code ?? error.signal)})`
        }
        const code = error === null ? 0 : typeof error.code === 'number' ? error.code : null
        done({ code, problem, stdout, stderr })
      }
    )
    // A command that exits before it has read all input closes the pipe.
    child.stdin?.on('error', () => {})
    child.stdin?.end(options.input ?? '')
  })
}

/**
 * Runs `docker compose` with the stack directory as the project directory, so
 * the command follows the stack's `COMPOSE_FILE` and project name. It resolves
 * for every outcome. Use `composeOrThrow` when a failure should end the test.
 */
export function compose(args: string[], options: CommandOptions = {}): Promise<CommandResult> {
  return run(['compose', ...args], options)
}

function lastLines(text: string, count: number): string {
  return text.trim().split('\n').slice(-count).join('\n')
}

// Only the first words of the command are named: later arguments can carry
// credentials.
function failure(command: string, result: CommandResult): Error {
  const outcome = result.problem ?? `exited with code ${result.code}`
  return new Error(`${command} ${outcome}:\n${redact(lastLines(result.stderr, 20))}`)
}

/** Like `compose`, but throws unless the command exits with 0. Returns its standard output. */
export async function composeOrThrow(
  args: string[],
  options: CommandOptions = {}
): Promise<string> {
  const result = await compose(args, options)
  if (result.code !== 0) throw failure(`docker compose ${args[0]}`, result)
  return result.stdout
}

interface ComposeModel {
  name: string
  services: Record<string, { restart?: string }>
}

async function composeModel(): Promise<ComposeModel> {
  const model = JSON.parse(await composeOrThrow(['config', '--format', 'json']))
  return { name: String(model.name), services: model.services ?? {} }
}

export interface DeclaredService {
  name: string
  /** `false` for a one-shot service that is expected to exit, such as a bucket setup job. */
  staysUp: boolean
}

/** The services the stack's compose files declare, after all overrides are applied. */
export async function declaredServices(): Promise<DeclaredService[]> {
  const { services } = await composeModel()
  return Object.entries(services).map(([name, service]) => ({
    name,
    staysUp: service.restart !== undefined && service.restart !== 'no',
  }))
}

// The fields of `docker inspect` output that are read here.
interface InspectedContainer {
  Config: { Image: string; Labels: Record<string, string> }
  State: { Status: string; ExitCode: number; Health?: { Status: string } }
  HostConfig: { RestartPolicy?: { Name?: string } }
}

export interface StackContainer {
  service: string
  image: string
  /** Container state, for example `running` or `exited`. */
  state: string
  /** Health status, or an empty string when the service has no health check. */
  health: string
  exitCode: number
  /** `false` for the container of a one-shot service. */
  staysUp: boolean
}

/**
 * The containers of the stack's compose project, stopped ones included. They
 * are found by the project label, so the result does not depend on which
 * compose files are loaded: it is what actually exists.
 */
export async function stackContainers(): Promise<StackContainer[]> {
  const { name } = await composeModel()
  const list = await run(['ps', '--all', '--quiet', '--filter', `label=com.docker.compose.project=${name}`])
  if (list.code !== 0) throw failure('docker ps', list)
  const ids = list.stdout.split('\n').filter(Boolean)
  if (ids.length === 0) return []

  const inspect = await run(['inspect', ...ids])
  if (inspect.code !== 0) throw failure('docker inspect', inspect)
  return (JSON.parse(inspect.stdout) as InspectedContainer[]).map((container) => ({
    service: String(container.Config.Labels['com.docker.compose.service']),
    image: String(container.Config.Image),
    state: String(container.State.Status),
    health: String(container.State.Health?.Status ?? ''),
    exitCode: Number(container.State.ExitCode),
    staysUp: !['', 'no'].includes(container.HostConfig.RestartPolicy?.Name ?? ''),
  }))
}

/**
 * How often Docker has restarted the container of a service since it was
 * created. Docker counts a restart when the process in the container ended by
 * itself and the restart policy started it again, not a `docker compose restart`.
 */
export async function containerRestarts(service: string): Promise<number> {
  const id = (await composeOrThrow(['ps', '--all', '--quiet', service])).trim()
  if (id === '' || id.includes('\n')) {
    throw new Error(`Expected one container for the service ${service}`)
  }
  const inspect = await run(['inspect', '--format', '{{.RestartCount}}', id])
  if (inspect.code !== 0) throw failure('docker inspect', inspect)
  const count = inspect.stdout.trim()
  if (!/^\d+$/.test(count)) throw new Error(`docker inspect gave no restart count for ${service}`)
  return Number(count)
}

export interface PsqlOptions {
  /** Database role. Defaults to `postgres`. */
  user?: string
  database?: string
  timeoutMs?: number
}

/**
 * Runs SQL with `psql` inside the database container and returns its output:
 * one row per line, columns separated by `|`, no headers. Stops at the first
 * error and throws.
 */
export async function psql(sql: string, options: PsqlOptions = {}): Promise<string> {
  const user = options.user ?? 'postgres'
  const database = options.database ?? stackVar('POSTGRES_DB') ?? 'postgres'
  const args = ['exec', '-T', 'db', 'psql', '-U', user, '-d', database]
  const output = await composeOrThrow([...args, '-X', '-q', '-A', '-t', '-v', 'ON_ERROR_STOP=1'], {
    input: sql,
    timeoutMs: options.timeoutMs,
  })
  return output.trim()
}

/** What the global setup found out about Docker on this host. */
export interface DockerTier {
  available: boolean
  /** Why the Docker tier is off, in a few fixed words. `null` when it is available. */
  reason: string | null
}

/**
 * Finds out whether the Docker tier can run: Docker works on this host, and
 * the stack's files and containers are here. Called once, from the global setup.
 */
export async function detectDockerTier(): Promise<DockerTier> {
  const off = (reason: string): DockerTier => ({ available: false, reason })
  if (flags.docker === '0') return off('SELF_HOSTED_DOCKER=0')

  if (composeFiles().some((file) => !existsSync(resolve(stackDir, file)))) {
    return off("the stack's compose files are not on this host")
  }
  const result = await compose(['ps', '--all', '--quiet'], { timeoutMs: 60_000 })
  if (result.problem !== null) return off(`docker compose ps ${result.problem}`)
  if (result.code !== 0) return off('docker compose ps failed')
  if (result.stdout.trim() === '') return off("the stack's containers are not on this host")
  return { available: true, reason: null }
}

/**
 * Compares the stack's containers with the config derived from `COMPOSE_FILE`.
 * Returns one line per difference. Skips and gateway-specific expectations
 * rely on that config, so the global setup refuses to run on a difference.
 */
export async function configDifferences(): Promise<string[]> {
  const containers = (await stackContainers()).filter((container) => container.staysUp)
  const actual = new Set(containers.map((container) => container.service))
  const expected = new Set<string>(config.services)

  const differences: string[] = []
  const missing = [...expected].filter((service) => !actual.has(service))
  if (missing.length > 0) {
    differences.push(`part of COMPOSE_FILE, but there is no container: ${missing.join(', ')}`)
  }
  // An override the suite does not know may add services of its own.
  if (config.unknownOverrides.length === 0) {
    const extra = [...actual].filter((service) => !expected.has(service))
    if (extra.length > 0) {
      differences.push(`there is a container, but it is not part of COMPOSE_FILE: ${extra.join(', ')}`)
    }
  }
  const gatewayImage = containers.find((container) => container.service === 'api-gw')?.image
  if (gatewayImage !== undefined) {
    const gateway = /kong/i.test(gatewayImage) ? 'kong' : 'envoy'
    if (gateway !== config.gateway) {
      differences.push(`the gateway container runs ${gateway}, COMPOSE_FILE means ${config.gateway}`)
    }
  }
  return differences
}
