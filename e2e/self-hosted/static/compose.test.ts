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
    files: ['docker-compose.rustfs.yml', 'tests/docker-compose.rustfs.test.yml'],
    why: 'the usage line of the test override',
  },
  {
    files: ['docker-compose.s3.yml', 'tests/docker-compose.s3.test.yml'],
    why: 'the usage line of the test override',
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
})
