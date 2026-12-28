import { createHmac, createPublicKey, verify } from 'node:crypto'
import { copyFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import type { CommandResult } from '../helpers/command.ts'
import { parseDotenv } from '../helpers/dotenv.ts'
import {
  BASE_FILE,
  command,
  dockerDir,
  ENV_EXAMPLE,
  outcome,
  scratchDir,
  staticNeed,
  tail,
  unsetVariables,
} from '../helpers/static.ts'
import { testWhen } from '../helpers/when.ts'

// The shell scripts of docker/ that have tests of their own, and the two key
// generators. Nothing here needs a stack. The generators run in a scratch
// directory, on a copy of `.env.example`.

// Both scripts print one line per check and end with a count.
const RESULT = /Result: [1-9]\d* passed, 0 failed/

describe('the shell tests of the scripts', () => {
  for (const script of ['tests/test-update.sh', 'tests/test-upgrades-manifest.sh']) {
    test(`sh ${script} passes`, { timeout: 180_000 }, async () => {
      const result = await command('sh', [script], { timeoutMs: 170_000 })
      if (result.code !== 0) {
        const failed = result.stdout.split('\n').filter((line) => /FAIL|ERROR/.test(line))
        throw new Error(
          `sh ${script} ${outcome(result)}\n${failed.slice(0, 30).join('\n')}\n\n` +
            `Its last lines:\n${tail(result, 15)}`
        )
      }
      // A script that exits with 0 before its first check has tested nothing.
      expect(RESULT.test(result.stdout), 'the script reports checks, all passed').toBe(true)
    })
  }
})

// A generator prints the values it made as NAME=value lines.
function printed(output: string): Record<string, string> {
  const values: Record<string, string> = {}
  for (const line of output.split('\n')) {
    const match = /^([A-Z][A-Z0-9_]*)=(.+)$/.exec(line)
    if (match !== null) values[match[1]] = match[2]
  }
  return values
}

// The fields of a JSON Web Key that the cases below look at.
interface JsonWebKey {
  kty?: string
  alg?: string
  crv?: string
  kid?: string
  x?: string
  y?: string
  d?: string
  k?: string
}

interface Token {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  signed: Buffer
  signature: Buffer
}

// The message of JSON.parse quotes the text around the place it stopped at,
// which here would be a piece of a key.
function parseJson(text: string, what: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    throw new Error(`${what} is not valid JSON`)
  }
}

function decode(token: string, name: string): Token {
  const [header = '', payload = '', signature = ''] = token.split('.')
  const json = (part: string, what: string) =>
    parseJson(Buffer.from(part, 'base64url').toString(), `The ${what} of ${name}`) as Record<
      string,
      unknown
    >
  return {
    header: json(header, 'header'),
    payload: json(payload, 'payload'),
    signed: Buffer.from(`${header}.${payload}`),
    signature: Buffer.from(signature, 'base64url'),
  }
}

const FOUR_YEARS = 4 * 365 * 24 * 3600

// The generated keys never reach a message: an assertion compares names,
// claims or a boolean, and the output of a generator is not shown.
describe('the key generators', () => {
  const dir = scratchDir()
  const readEnv = () => parseDotenv(readFileSync(join(dir(), '.env'), 'utf8'))
  const signingKeys = () => parseJson(env.JWT_KEYS, 'JWT_KEYS') as JsonWebKey[]
  const keySet = () => parseJson(env.JWT_JWKS, 'JWT_JWKS') as { keys: JsonWebKey[] }

  let example: Record<string, string>
  let afterLegacy: Record<string, string>
  let env: Record<string, string>
  let legacyOutput: Record<string, string>
  let newOutput: Record<string, string>

  async function generate(script: string): Promise<CommandResult> {
    const result = await command('sh', [join(dockerDir, 'utils', script), '--update-env'], {
      cwd: dir(),
      timeoutMs: 110_000,
    })
    if (result.code !== 0) {
      // The output holds the keys, and an error of a tool can quote one. The
      // generators' own messages are fixed text and start with these words.
      const said = `${result.stdout}\n${result.stderr}`
        .split('\n')
        .filter((line) => /^(Error|Warning):/.test(line))
      throw new Error(`sh utils/${script} --update-env ${outcome(result)}\n${said.join('\n')}`)
    }
    return result
  }

  beforeAll(async () => {
    copyFileSync(join(dockerDir, ENV_EXAMPLE), join(dir(), '.env'))
    copyFileSync(join(dockerDir, BASE_FILE), join(dir(), BASE_FILE))
    example = readEnv()

    legacyOutput = printed((await generate('generate-keys.sh')).stdout)
    afterLegacy = readEnv()
    newOutput = printed((await generate('add-new-auth-keys.sh')).stdout)
    env = readEnv()
  }, 240_000)

  test('generate-keys.sh writes every value it prints into .env', () => {
    const names = Object.keys(legacyOutput)
    expect(names).toEqual(expect.arrayContaining(['JWT_SECRET', 'ANON_KEY', 'SERVICE_ROLE_KEY']))
    // A name that is printed and missing from .env.example is never written.
    const notWritten = names.filter((name) => afterLegacy[name] !== legacyOutput[name])
    expect(notWritten, 'printed, but not the value in .env').toEqual([])
    const unchanged = names.filter((name) => afterLegacy[name] === example[name])
    expect(unchanged, 'still the value of .env.example').toEqual([])
  })

  test.for([
    ['ANON_KEY', 'anon'],
    ['SERVICE_ROLE_KEY', 'service_role'],
  ])('%s is an HS256 token for the role %s, signed with JWT_SECRET', ([name, role]) => {
    const token = decode(env[name], name)
    expect(token.header).toEqual({ alg: 'HS256', typ: 'JWT' })
    expect(token.payload).toMatchObject({ role, iss: 'supabase' })
    expect(Number(token.payload.exp)).toBeGreaterThan(Date.now() / 1000 + FOUR_YEARS)
    const expected = createHmac('sha256', env.JWT_SECRET).update(token.signed).digest()
    expect(expected.equals(token.signature), 'the signature fits JWT_SECRET').toBe(true)
  })

  test('add-new-auth-keys.sh writes every value it prints, and both internal keys', () => {
    const names = Object.keys(newOutput)
    expect(names).toEqual(
      expect.arrayContaining([
        'SUPABASE_PUBLISHABLE_KEY',
        'SUPABASE_SECRET_KEY',
        'JWT_KEYS',
        'JWT_JWKS',
      ])
    )
    const notWritten = names.filter((name) => env[name] !== newOutput[name])
    expect(notWritten, 'printed, but not the value in .env').toEqual([])
    const empty = ['ANON_KEY_ASYMMETRIC', 'SERVICE_ROLE_KEY_ASYMMETRIC'].filter(
      (name) => !env[name]
    )
    expect(empty, 'not set in .env').toEqual([])
  })

  test('add-new-auth-keys.sh leaves the legacy keys as they were', () => {
    const changed = Object.keys(legacyOutput).filter((name) => env[name] !== afterLegacy[name])
    expect(changed).toEqual([])
  })

  test.for([
    ['SUPABASE_PUBLISHABLE_KEY', 'sb_publishable_'],
    ['SUPABASE_SECRET_KEY', 'sb_secret_'],
  ])('%s starts with %s', ([name, prefix]) => {
    // The prefix, 22 random characters, and a checksum of 8.
    const shape = new RegExp(`^${prefix}[A-Za-z0-9_-]{22}_[A-Za-z0-9_-]{8}$`)
    expect(shape.test(env[name]), 'the key has its prefix and length').toBe(true)
  })

  test('JWT_KEYS is a JSON array with the signing key and the legacy secret', () => {
    const keys = signingKeys()
    expect(Array.isArray(keys), 'an array, the form Auth reads').toBe(true)
    const described = keys.map((key) => ({
      kty: key.kty,
      alg: key.alg,
      crv: key.crv,
      private: typeof key.d === 'string',
    }))
    expect(described).toEqual([
      { kty: 'EC', alg: 'ES256', crv: 'P-256', private: true },
      { kty: 'oct', alg: 'HS256', crv: undefined, private: false },
    ])
    const secret = Buffer.from(String(keys[1].k), 'base64url').toString()
    expect(secret === env.JWT_SECRET, 'the symmetric key is JWT_SECRET').toBe(true)
  })

  test('JWT_JWKS is a key set with the public half of the signing key', () => {
    const { keys } = keySet()
    const signing = signingKeys()[0]
    expect(keys.map((key) => key.kty)).toEqual(['EC', 'oct'])
    expect('d' in keys[0], 'the key set has the private key').toBe(false)
    expect(keys[0].kid === signing.kid && keys[0].x === signing.x && keys[0].y === signing.y).toBe(
      true
    )
  })

  test.for([
    ['ANON_KEY_ASYMMETRIC', 'anon'],
    ['SERVICE_ROLE_KEY_ASYMMETRIC', 'service_role'],
  ])('%s is an ES256 token for the role %s that verifies against JWT_JWKS', ([name, role]) => {
    const { keys } = keySet()
    const token = decode(env[name], name)
    expect(token.header).toMatchObject({ alg: 'ES256', typ: 'JWT' })
    expect(token.header.kid === keys[0].kid, 'the token names the key of the key set').toBe(true)
    expect(token.payload).toMatchObject({ role, iss: 'supabase' })
    expect(Number(token.payload.exp)).toBeGreaterThan(Date.now() / 1000 + FOUR_YEARS)
    const key = createPublicKey({ key: keys[0], format: 'jwk' })
    const valid = verify(
      'sha256',
      token.signed,
      { key, dsaEncoding: 'ieee-p1363' },
      token.signature
    )
    expect(valid, 'the signature fits the public key').toBe(true)
  })

  test('add-new-auth-keys.sh turns on the lines of docker-compose.yml that read the new keys', () => {
    const text = readFileSync(join(dir(), BASE_FILE), 'utf8')
    const off = ['GOTRUE_JWT_KEYS', 'API_JWT_JWKS', 'JWT_JWKS', 'SUPABASE_JWKS'].filter(
      (name) => !new RegExp(`^ +${name}: `, 'm').test(text)
    )
    expect(off, 'without an active line').toEqual([])
  })

  testWhen(staticNeed.compose())(
    'Docker Compose accepts the edited docker-compose.yml and gives Auth the signing keys unchanged',
    async () => {
      const result = await command(
        'docker',
        ['compose', '--env-file', '.env', '-f', BASE_FILE, 'config', '--format', 'json'],
        { cwd: dir() }
      )
      // The output and the messages of Compose can quote a value of .env.
      expect(outcome(result), 'docker compose config').toBe('exited with code 0')
      expect(unsetVariables(result), 'variables that the generated .env does not set').toEqual([])

      const model = parseJson(result.stdout, 'The output of docker compose config') as {
        services: Record<string, { environment?: Record<string, string> }>
      }
      const passedOn = model.services.auth?.environment?.GOTRUE_JWT_KEYS
      expect(passedOn === env.JWT_KEYS, 'GOTRUE_JWT_KEYS is the value of JWT_KEYS').toBe(true)
    }
  )
})
