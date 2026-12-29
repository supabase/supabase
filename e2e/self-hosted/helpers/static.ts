import { randomBytes } from 'node:crypto'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll } from 'vitest'

import { type CommandResult, type ProcessOptions, runCommand } from './command.ts'
import { stackDir } from './dirs.ts'
import type { Unmet } from './when.ts'

// What the static tests share. They check the files of a `docker/` directory
// and need no stack: nothing here reads a `.env`, so no secret can reach a
// command line or a message.

/** The `docker/` directory whose files are checked, from `SELF_HOSTED_DIR`. */
export const dockerDir = stackDir

export const BASE_FILE = 'docker-compose.yml'
export const ENV_EXAMPLE = '.env.example'

if (!existsSync(join(dockerDir, BASE_FILE))) {
  throw new Error(
    `No ${BASE_FILE} in ${dockerDir}. Set SELF_HOSTED_DIR to a docker/ directory of the ` +
      `self-hosted setup, or leave it unset to check the one of this checkout.`
  )
}

/** The override files next to the base file, in the order of their names. */
export function overrideFiles(): string[] {
  return readdirSync(dockerDir)
    .filter((file) => /^docker-compose\..+\.ya?ml$/.test(file))
    .sort()
}

// A variable in the caller's shell would win over `.env.example` when Compose
// fills in a file, and COMPOSE_FILE would add files of its own. Commands get
// only what they need to find their tools and the Docker daemon.
const PASSED_ON = [
  'PATH',
  'HOME',
  'TMPDIR',
  'XDG_RUNTIME_DIR',
  'DOCKER_HOST',
  'DOCKER_CONFIG',
  'DOCKER_CONTEXT',
  'DOCKER_CERT_PATH',
  'DOCKER_TLS_VERIFY',
]

/**
 * The environment `command()` gives a command. A test that adds variables of
 * its own builds on it and passes the result as `env`.
 */
export function commandEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const name of PASSED_ON) {
    const value = process.env[name]
    if (value !== undefined) env[name] = value
  }
  return env
}

/** Runs a command with a small, fixed environment, in the `docker/` directory unless `cwd` says otherwise. */
export function command(
  name: string,
  args: string[],
  options: ProcessOptions = {}
): Promise<CommandResult> {
  return runCommand(name, args, { cwd: dockerDir, env: commandEnv(), ...options })
}

/** The last lines of what a command wrote, for a failure message. */
export function tail(result: CommandResult, lines = 20): string {
  const text = [result.stdout, result.stderr].join('\n').trim().split('\n')
  return text.slice(-lines).join('\n').slice(-4000)
}

/** How a command ended, in a few words. */
export function outcome(result: CommandResult): string {
  return result.problem ?? `exited with code ${result.code}`
}

/**
 * `docker compose` over a list of files, relative to the `docker/` directory.
 * Variables come from `.env.example`. The `.env` of the directory is never
 * read: on a server it holds the secrets of a real install.
 */
export function compose(files: string[], args: string[], options: ProcessOptions = {}) {
  const fileArgs = files.flatMap((file) => ['-f', file])
  return command('docker', ['compose', '--env-file', ENV_EXAMPLE, ...fileArgs, ...args], options)
}

/**
 * The variables that a compose file reads without a default and that
 * nothing sets. Compose warns about each and gives the container an empty
 * string. Without a terminal it writes the warning as a log line, with the
 * quotes around the name escaped.
 */
export function unsetVariables(result: CommandResult): string[] {
  const names = [...result.stderr.matchAll(/The \\?"([A-Za-z0-9_]+)\\?" variable is not set/g)]
  return [...new Set(names.map((match) => match[1]))]
}

interface DockerState {
  compose: Unmet
  daemon: Unmet
}

async function detectDocker(): Promise<DockerState> {
  const flag = process.env.SELF_HOSTED_DOCKER
  if (flag === '0') return { compose: 'SELF_HOSTED_DOCKER=0', daemon: 'SELF_HOSTED_DOCKER=0' }

  const plugin = await command('docker', ['compose', 'version', '--short'])
  const server = await command('docker', ['version', '--format', '{{.Server.Version}}'])
  const state: DockerState = {
    compose: plugin.code === 0 ? null : 'needs Docker Compose, and `docker compose version` failed',
    daemon: server.code === 0 ? null : 'needs a Docker daemon, and `docker version` reached none',
  }
  const missing = state.compose ?? state.daemon
  if (flag === '1' && missing !== null) {
    throw new Error(`SELF_HOSTED_DOCKER=1, but a static test ${missing}`)
  }
  return state
}

const docker = await detectDocker()

/**
 * Requirements of the static tests, for `testWhen` and `describeWhen`. As in
 * the smoke tests, `SELF_HOSTED_DOCKER=0` turns them off and `1` makes a
 * missing Docker fail the run.
 */
export const staticNeed = {
  /** The `docker compose` command. It reads files, so no daemon is needed. */
  compose(): Unmet {
    return docker.compose
  },
  /** A Docker daemon, to run a container of an image. */
  docker(): Unmet {
    return docker.daemon
  },
}

/**
 * A directory for the files of a group of tests, outside the checkout. Call
 * this where the group is defined and the result inside a test or a hook:
 * the directory is made on first use, so a group whose tests are all skipped
 * makes none, and it is removed when the group ends.
 */
export function scratchDir(): () => string {
  let dir: string | undefined
  afterAll(() => {
    if (dir !== undefined) rmSync(dir, { recursive: true, force: true })
  })
  return () => (dir ??= mkdtempSync(join(tmpdir(), 'sh-static-')))
}

/**
 * Writes a shell script that stands in for a command. A test puts the
 * directory first in the PATH of the script it runs, so the script under
 * test calls the stand-in, which can record the call or fail on purpose.
 */
export function standIn(dir: string, name: string, script: string): void {
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, name), script)
  chmodSync(join(dir, name), 0o755)
}

/** Where the fixed environment finds a command, for a stand-in that passes a call on. */
export async function commandPath(name: string): Promise<string> {
  const found = await command('sh', ['-c', 'command -v "$1"', 'sh', name])
  if (found.code !== 0) throw new Error(`The ${name} command is not available`)
  return found.stdout.trim()
}

export interface Mount {
  /** Absolute path on this host. */
  source: string
  /** Path in the container. */
  target: string
}

export interface Container {
  image: string
  env: Record<string, string>
  /** Always mounted read-only. */
  mounts: Mount[]
  /** Names that resolve to this container itself, for a config that names other services. */
  hosts?: string[]
  /** Replaces the entrypoint of the image. */
  entrypoint?: string
  args: string[]
}

/**
 * Makes sure the image is on this host. A pull is a step of its own, so a
 * tag that does not exist fails with what the registry said, and a slow
 * download is not counted as time of the container. An image that is here
 * already is not pulled again, unless `refresh` asks for the registry's
 * current one.
 */
export async function pullImage(image: string, refresh = false): Promise<void> {
  if (!refresh) {
    const present = await command('docker', ['image', 'inspect', '--format', '{{.Id}}', image])
    if (present.code === 0) return
  }
  const pull = await command('docker', ['pull', '--quiet', image], { timeoutMs: 240_000 })
  if (pull.code !== 0) {
    throw new Error(`Could not pull ${image}: docker pull ${outcome(pull)}\n${tail(pull, 5)}`)
  }
}

/**
 * Runs a container to its end, without a network, and removes it. A
 * container that is still running when the time is up is removed, which
 * ends the command: a signal to `docker run` would only be passed on to the
 * container's first process, which is free to ignore it.
 */
export async function runContainer(spec: Container, timeoutMs = 45_000): Promise<CommandResult> {
  const name = `sh-static-${randomBytes(4).toString('hex')}`
  const args = ['run', '--rm', '--name', name, '--network', 'none']
  for (const [key, value] of Object.entries(spec.env)) args.push('--env', `${key}=${value}`)
  for (const mount of spec.mounts) args.push('--volume', `${mount.source}:${mount.target}:ro`)
  for (const host of spec.hosts ?? []) args.push('--add-host', `${host}:127.0.0.1`)
  if (spec.entrypoint !== undefined) args.push('--entrypoint', spec.entrypoint)

  let removed = false
  const timer = setTimeout(() => {
    removed = true
    void command('docker', ['rm', '--force', '--volumes', name])
  }, timeoutMs)
  const result = await command('docker', [...args, spec.image, ...spec.args], {
    timeoutMs: timeoutMs + 20_000,
  })
  clearTimeout(timer)
  if (!removed) return result
  const problem = `was still running after ${timeoutMs / 1000} s and was removed`
  return { ...result, code: null, problem }
}
