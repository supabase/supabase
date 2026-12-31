import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { command, commandEnv, dockerDir, scratchDir, standIn } from '../helpers/static.ts'

// `reset.sh` removes the containers and the data of a stack. `docker compose
// down -v` removes only the volumes that the compose files it loads declare,
// and files given with `-f` replace the list in `COMPOSE_FILE`. So with a
// `.env`, the script lets Compose read `COMPOSE_FILE` from it: the volumes of
// the override files that are in use go too. The fixed list of files is for
// a `.env` that Compose can't load, and for a directory without one.
//
// No Docker here: a stand-in for `docker` writes down how it was called.

const dir = scratchDir()

const STAND_IN = `#!/bin/sh
echo "COMPOSE_FILE=\${COMPOSE_FILE:-} $*" >> "$DOCKER_CALLS"
if [ -n "\${DOCKER_FAILS:-}" ] && [ "$*" = "compose down -v --remove-orphans" ]; then
    exit 1
fi
`

// How the stand-in writes a call down. `reset.sh` must not set COMPOSE_FILE
// itself: it would hide the one in `.env`.
const CONFIGURED = 'COMPOSE_FILE= compose down -v --remove-orphans'
const FIXED_LIST =
  'COMPOSE_FILE= compose -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans'
const FIXED_LIST_WITH_EXAMPLE =
  'COMPOSE_FILE= compose --env-file .env.example -f docker-compose.yml -f ./dev/docker-compose.dev.yml down -v --remove-orphans'

interface Options {
  /** The deployment has a `.env` that lists an override file. */
  env: boolean
  /** The first `down`, the one without `-f`, fails. */
  configuredFails?: boolean
}

async function reset(name: string, options: Options) {
  const deployment = join(dir(), name)
  const stubs = join(dir(), `${name}-stand-ins`)
  const calls = join(dir(), `${name}-calls`)
  mkdirSync(join(deployment, 'dev'), { recursive: true })
  copyFileSync(join(dockerDir, 'reset.sh'), join(deployment, 'reset.sh'))
  for (const file of ['docker-compose.yml', 'dev/docker-compose.dev.yml', '.env.example']) {
    writeFileSync(join(deployment, file), '')
  }
  if (options.env) {
    const list = 'COMPOSE_FILE=docker-compose.yml:docker-compose.rustfs.yml\n'
    writeFileSync(join(deployment, '.env'), list)
  }
  standIn(stubs, 'docker', STAND_IN)

  // The fixed environment has no COMPOSE_FILE, whatever the caller's shell has.
  const base = commandEnv()
  const env: Record<string, string> = {
    ...base,
    PATH: `${stubs}:${base.PATH}`,
    DOCKER_CALLS: calls,
  }
  if (options.configuredFails) env.DOCKER_FAILS = '1'
  const result = await command('sh', ['./reset.sh', '-y'], { cwd: deployment, env })
  return {
    code: result.code,
    output: `${result.stdout}\n${result.stderr}`,
    calls: existsSync(calls) ? readFileSync(calls, 'utf8').trimEnd().split('\n') : [],
  }
}

describe('reset.sh -y', () => {
  let configured: Awaited<ReturnType<typeof reset>>
  let unloadable: Awaited<ReturnType<typeof reset>>
  let withoutEnv: Awaited<ReturnType<typeof reset>>

  beforeAll(async () => {
    ;[configured, unloadable, withoutEnv] = await Promise.all([
      reset('configured', { env: true }),
      reset('unloadable', { env: true, configuredFails: true }),
      reset('without-env', { env: false }),
    ])
  })

  describe('with a .env that lists an override file', () => {
    test('takes the stack down once, and lets Compose read the files from .env', () => {
      expect(configured.code).toBe(0)
      expect(configured.calls).toEqual([CONFIGURED])
    })
  })

  describe('when Compose cannot load the files of .env', () => {
    test('warns, and takes down the fixed list of files', () => {
      expect(unloadable.output).toContain('could not load the compose files configured in .env')
      expect(unloadable.calls).toEqual([CONFIGURED, FIXED_LIST])
    })

    test('goes on to its end', () => {
      expect(unloadable.code).toBe(0)
      expect(unloadable.output).toMatch(/^Cleanup complete/m)
    })
  })

  describe('without a .env', () => {
    test('takes down the fixed list of files with .env.example, and nothing else', () => {
      expect(withoutEnv.code).toBe(0)
      expect(withoutEnv.calls).toEqual([FIXED_LIST_WITH_EXAMPLE])
    })
  })
})
