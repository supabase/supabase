import { describe, expect, test } from 'vitest'

import {
  BASE_FILE,
  compose,
  outcome,
  overrideFiles,
  staticNeed,
  tail,
  unsetVariables,
} from '../helpers/static.ts'
import { describeWhen } from '../helpers/when.ts'

// Docker Compose has to accept the base file with every override file, and
// with the combinations that are in use, when the variables come from
// `.env.example` alone. A fresh install starts from exactly that.

interface Combination {
  /** Files after the base file, relative to the `docker/` directory. */
  files: string[]
  /** Where the combination comes from, for a combination of more than one override. */
  why?: string
}

// Every override file in the directory gets a row by itself, so a new file
// is covered without a change here.
const SINGLE: Combination[] = overrideFiles().map((file) => ({ files: [file] }))

const COMBINED: Combination[] = [
  {
    files: ['docker-compose.kong.yml', 'docker-compose.rustfs.yml'],
    why: 'a config of the smoke workflow',
  },
  {
    files: ['docker-compose.kong.yml', 'docker-compose.caddy.yml'],
    why: 'the Caddy override is written for either gateway',
  },
  {
    files: ['docker-compose.kong.yml', 'docker-compose.nginx.yml'],
    why: 'the nginx override is written for either gateway',
  },
  {
    files: ['docker-compose.nginx.yml', 'tests/docker-compose.nginx.test.yml'],
    why: 'the usage line of the test override',
  },
  { files: ['dev/docker-compose.dev.yml'], why: 'the dev mode named in the base file' },
]

const label = (combination: Combination) =>
  combination.files.length === 0
    ? 'the base file alone'
    : `with ${combination.files.join(' and ')}` +
      (combination.why === undefined ? '' : ` (${combination.why})`)

const ROWS = [{ files: [] }, ...SINGLE, ...COMBINED].map((combination) => ({
  name: label(combination),
  files: [BASE_FILE, ...combination.files],
}))

const GATEWAY = 'api-gw'
const KONG = 'docker-compose.kong.yml'

/** The host ports that each service of a config publishes. Services without one are left out. */
async function hostPorts(overrides: string[]): Promise<Record<string, string[]>> {
  const result = await compose([BASE_FILE, ...overrides], ['config', '--format', 'json'])
  if (result.code !== 0) {
    throw new Error(`docker compose config ${outcome(result)}:\n${tail(result, 10)}`)
  }
  const { services } = JSON.parse(result.stdout) as {
    services: Record<string, { ports?: { published?: string | number }[] }>
  }
  const published: Record<string, string[]> = {}
  for (const [name, service] of Object.entries(services)) {
    const ports = (service.ports ?? []).map((port) => String(port.published))
    if (ports.length > 0) published[name] = ports
  }
  return published
}

describeWhen(staticNeed.compose())('docker compose config', () => {
  test('the directory has override files', () => {
    // Without them the rows below would cover the base file alone.
    expect(SINGLE.length).toBeGreaterThan(0)
  })

  describe('accepts the files and finds every variable in .env.example', () => {
    // Registered in a loop: a name that `test.for` builds from a row is cut short.
    for (const { name, files } of ROWS) {
      test(name, async () => {
        const result = await compose(files, ['config', '--quiet'])
        if (result.code !== 0) {
          throw new Error(`docker compose config ${outcome(result)}:\n${tail(result, 10)}`)
        }
        expect(unsetVariables(result), 'variables that .env.example does not set').toEqual([])
      })
    }
  })

  // Caddy and nginx take ports 80 and 443 and reach the gateway inside the
  // network of the stack. If the gateway kept its port on the host, the API
  // and Studio would also answer there, without TLS, next to the proxy, and
  // every test that goes through the proxy would still pass.
  describe('a reverse proxy is the only way in from the host', () => {
    test('without a proxy, the gateway has a port on the host', async () => {
      // Shows that the cases below look in the right place.
      expect((await hostPorts([]))[GATEWAY]?.length).toBeGreaterThan(0)
    })

    for (const proxy of ['caddy', 'nginx']) {
      for (const before of [[], [KONG]]) {
        const files = [...before, `docker-compose.${proxy}.yml`]
        test(`with ${files.join(' and ')}, the gateway has none and ${proxy} has 80 and 443`, async () => {
          const ports = await hostPorts(files)
          expect(ports[GATEWAY]).toBeUndefined()
          expect(ports[proxy]).toEqual(expect.arrayContaining(['80', '443']))
        })
      }
    }
  })
})
