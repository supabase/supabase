import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { scratchDir } from '../../helpers/static.ts'
import {
  scenarios,
  standardDeployment,
  standardUpstream,
  TARGET,
  treeState,
  type Upstream,
  USER_ENV,
} from '../../helpers/update-fixture.ts'

// Docker Compose reads more forms of an assignment in `.env` than the
// self-hosted scripts do: `KEY = value`, `KEY: value`, `export KEY=value`
// and a key after spaces. `update.sh` finds a key only as `KEY=` at the
// start of a line. For another form it would add the key a second time, and
// Compose uses the last one. So it stops before it does anything, also in a
// dry run, and names the line and the key.
//
// A value can be a secret, so it is never printed. Every value here that
// must not show up has `do-not-print` in it.

const dir = scratchDir()

interface Refused {
  name: string
  /** The `.env` of the deployment. */
  env: string
  args: string[]
  /** What the script names: the number of the line, and the key as it is written. */
  reported: string[]
}

// `USER_ENV` has four lines, so what a row adds starts at line 5.
const REFUSED: Refused[] = [
  ...[['--dry-run'], ['--yes']].map((args) => ({
    name: `KEY = value and KEY: value, with ${args[0]}`,
    env: USER_ENV.replace(
      /^POSTGRES_PASSWORD=.*$/m,
      'POSTGRES_PASSWORD = do-not-print-password'
    ).replace(/^JWT_SECRET=.*$/m, 'JWT_SECRET: do-not-print-secret'),
    args,
    reported: ['1:POSTGRES_PASSWORD =', '2:JWT_SECRET:'],
  })),
  {
    name: 'export KEY=value',
    env: `${USER_ENV}export EXPORTED=do-not-print-exported\n`,
    args: ['--yes'],
    reported: ['5:export EXPORTED='],
  },
  {
    name: 'a key after spaces',
    env: `${USER_ENV}  INDENTED=do-not-print-indented\n`,
    args: ['--yes'],
    reported: ['5:  INDENTED='],
  },
  {
    // A known limit of the check: it reads line by line and does not follow
    // a quoted value over several lines, so it takes the second line of this
    // value for an assignment. It stops for one line too many, never for one
    // too few.
    name: 'a line inside a quoted value over several lines that looks like KEY: value',
    env: `${USER_ENV}CUSTOM_TEXT='first\nOTHER: do-not-print-quoted\nlast'\n`,
    args: ['--yes'],
    reported: ['6:OTHER:'],
  },
  {
    name: 'KEY: value after quoted values on one line, which are not reported',
    env: `${USER_ENV}QUOTED_EQUALS="a=b"\nQUOTED_COLON='host: name'\nOTHER: do-not-print-top-level\n`,
    args: ['--yes'],
    reported: ['7:OTHER:'],
  },
]

// Lines that are not an assignment of the form the scripts miss: a key with
// a character that a variable name can't have, a value with `=` or `:` in
// it, and a comment.
const ACCEPTED = `${USER_ENV}CUSTOM.TEXT=dotted
CUSTOM-TEXT=hyphenated
QUOTED_EQUALS="a=b"
QUOTED_COLON='host: name'
#COMMENTED: value
# COMMENTED_TOO = value
`

// Built once, for both groups of scenarios.
let built: Promise<Upstream> | undefined
const upstream = () => (built ??= standardUpstream(join(dir(), 'upstream')))

async function updateWith(releases: Upstream, name: string, env: string, args: string[]) {
  const deployment = await standardDeployment(join(dir(), name), releases)
  deployment.write('.env', env)
  const before = treeState(deployment.dir)
  const run = await deployment.update(['--to', TARGET, ...args])
  return { run, before, after: treeState(deployment.dir), env: deployment.read('.env') }
}

const refused = scenarios(
  upstream,
  Object.fromEntries(
    REFUSED.map((row, index) => [
      row.name,
      (releases: Upstream) => updateWith(releases, `refused-${index}`, row.env, row.args),
    ])
  )
)
const accepted = scenarios(upstream, {
  update: (releases) => updateWith(releases, 'accepted', ACCEPTED, ['--yes']),
})

// The names are built here: a value that Vitest puts into a name for
// `describe.for` is cut short.
for (const row of REFUSED) {
  describe(`an update with ${row.name} in .env`, () => {
    let result: Awaited<ReturnType<typeof updateWith>>

    beforeAll(async () => {
      result = await refused[row.name]()
    })

    test('stops with status 1 and says which form it reads', () => {
      expect(result.run.code).toBe(1)
      expect(result.run.output).toContain('KEY=value')
    })

    test('names the line and the key', () => {
      const named = result.run.output
        .split('\n')
        .filter((line) => /^ {4}\d+:/.test(line))
        .map((line) => line.slice(4))
      expect(named).toEqual(row.reported)
    })

    test('prints no value', () => {
      expect(result.run.output.includes('do-not-print')).toBe(false)
    })

    // `.env` and `docker-compose.yml` byte for byte, the stamp, no backup.
    test('changes, adds and removes no file of the deployment', () => {
      expect(result.after).toEqual(result.before)
    })
  })
}

describe('an update with keys that have a dot or a hyphen, quoted values and comments in .env', () => {
  let result: Awaited<ReturnType<typeof updateWith>>

  beforeAll(async () => {
    result = await accepted.update()
  })

  test('runs to its end and reports no line', () => {
    expect(result.run.code).toBe(0)
    expect(result.run.output).not.toContain('Unsupported .env assignment')
  })

  test('leaves the lines of .env as they are and appends the new key', () => {
    expect(result.env.startsWith(ACCEPTED)).toBe(true)
    expect(result.env.trimEnd().split('\n').at(-1)).toBe('NEW_KEY=new-default')
  })
})
