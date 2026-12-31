import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { isScalar, parseDocument, visit } from 'yaml'

import { parseDotenv } from '../helpers/dotenv.ts'
import { BASE_FILE, dockerDir, ENV_EXAMPLE, overrideFiles } from '../helpers/static.ts'

// `.env.example` and the compose files have to agree in both directions: a
// variable that a compose file needs is in the example, and the example has
// no variable that nothing reads. This file reads the files and needs no Docker.

interface Reference {
  name: string
  /** `${NAME}`, `$NAME` and `${NAME:?...}`: Compose has no value to fall back on. */
  required: boolean
}

// The end of a `${...}` that starts at `open`. Compose counts every brace,
// so a default can hold braces of its own: `${NAME:-{"keys":[]}}`.
function closingBrace(text: string, open: number): number {
  let depth = 0
  for (let index = open; index < text.length; index += 1) {
    if (text[index] === '{') depth += 1
    if (text[index] === '}') {
      depth -= 1
      if (depth === 0) return index
    }
  }
  return -1
}

/** The variables a piece of compose text reads, in the forms Compose substitutes. */
function references(text: string): Reference[] {
  const found: Reference[] = []
  for (let index = text.indexOf('$'); index !== -1; index = text.indexOf('$', index)) {
    const rest = text.slice(index + 1)
    if (rest.startsWith('$')) {
      // `$$` is a literal dollar sign for the container.
      index += 2
      continue
    }
    const bare = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest)
    if (bare !== null) {
      found.push({ name: bare[0], required: true })
      index += 1 + bare[0].length
      continue
    }
    const end = rest.startsWith('{') ? closingBrace(text, index + 1) : -1
    const braced = /^\{([A-Za-z_][A-Za-z0-9_]*)(:?[-?+])?/.exec(rest)
    if (end === -1 || braced === null) {
      index += 1
      continue
    }
    const operator = braced[2]?.at(-1)
    found.push({ name: braced[1], required: operator === undefined || operator === '?' })
    // A default or a replacement is text that Compose substitutes too: the
    // default of one variable can read another, `${A:-${B}}`. The message
    // after a `?` is not.
    if (operator === '-' || operator === '+') {
      found.push(...references(text.slice(index + 1 + braced[0].length, end)))
    }
    index = end + 1
  }
  return found
}

// Compose substitutes variables in the values of the parsed file. So a
// comment is not read, whether it is a line that is commented out or the end
// of a line, and a line of a multi-line command is, also one that starts
// with `#`. Some commented-out lines wait to be turned on, see NOT_READ.
function values(file: string): string[] {
  const document = parseDocument(readFileSync(join(dockerDir, file), 'utf8'))
  if (document.errors.length > 0) {
    throw new Error(`${file} is not valid YAML: ${document.errors[0].message}`)
  }
  const found: string[] = []
  visit(document, {
    Scalar(key, node) {
      if (key !== 'key' && isScalar(node) && typeof node.value === 'string') found.push(node.value)
    },
  })
  return found
}

const composeFiles = [BASE_FILE, ...overrideFiles()]
const readBy = new Map<string, { required: boolean; files: Set<string> }>()
for (const file of composeFiles) {
  for (const { name, required } of values(file).flatMap(references)) {
    const entry = readBy.get(name) ?? { required: false, files: new Set<string>() }
    entry.required ||= required
    entry.files.add(file)
    readBy.set(name, entry)
  }
}

const exampleVars = parseDotenv(readFileSync(join(dockerDir, ENV_EXAMPLE), 'utf8'))
const example = Object.keys(exampleVars)

// Variables of `.env.example` that no active line of a compose file reads,
// each with what reads it instead.
const NOT_READ: Record<string, string> = {
  COMPOSE_FILE: 'Docker Compose reads it itself: it lists the compose files',
  JWT_KEYS: 'read by a line of docker-compose.yml that utils/add-new-auth-keys.sh turns on',
  GOOGLE_PROJECT_ID:
    'read by a line of docker-compose.logs.yml that is commented out until the BigQuery backend is used',
  GOOGLE_PROJECT_NUMBER:
    'read by a line of docker-compose.logs.yml that is commented out until the BigQuery backend is used',
}

describe('.env.example and the compose files', () => {
  test('the parser finds the variables of the compose files', () => {
    // A parser that finds nothing would pass the first test below.
    expect(readBy.size).toBeGreaterThan(20)
    expect(references('${A:-${B}} $C $$D ${E:?no ${G}} ${F-{"x":[]}}')).toEqual([
      { name: 'A', required: false },
      { name: 'B', required: true },
      { name: 'C', required: true },
      { name: 'E', required: true },
      { name: 'F', required: false },
    ])
  })

  // The variable in the default of another one, `${A:-${B}}`, counts as
  // read without a default, although Compose only reads it when A is not
  // set: an install whose `.env` lacks A gets B.
  test('every variable that a compose file reads without a default is in .env.example', () => {
    const missing = [...readBy]
      .filter(([name, entry]) => entry.required && !example.includes(name))
      .map(([name, entry]) => `${name} (${[...entry.files].join(', ')})`)
    expect(missing, 'read without a default, and not in .env.example').toEqual([])
  })

  test('every variable in .env.example is read by a compose file', () => {
    const unread = example.filter((name) => !readBy.has(name) && !Object.hasOwn(NOT_READ, name))
    expect(
      unread,
      'in .env.example, but no compose file reads it. Remove it, or add it to NOT_READ with what reads it'
    ).toEqual([])
  })

  test('the list of exceptions has no entry that is no longer one', () => {
    const stale = Object.keys(NOT_READ).filter(
      (name) => readBy.has(name) || !example.includes(name)
    )
    expect(stale, 'in NOT_READ, but read by a compose file or gone from .env.example').toEqual([])
  })
})

// A new install starts with these values. Each of them, when on, lets someone
// sign up without showing that the address or the number is theirs, or
// without giving one. That is for the owner of the stack to turn on. The smoke
// tests check that Auth follows the settings, not what the example sets.
describe('sign-up defaults of .env.example', () => {
  test.each([
    'ENABLE_PHONE_SIGNUP',
    'ENABLE_PHONE_AUTOCONFIRM',
    'ENABLE_EMAIL_AUTOCONFIRM',
    'ENABLE_ANONYMOUS_USERS',
  ])('%s is false', (name) => {
    expect(exampleVars[name]).toBe('false')
  })
})
