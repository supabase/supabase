import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, test } from 'vitest'

import { dockerDir } from '../helpers/static.ts'

// `update.sh` reads `upgrades.json` with jq and stops an update at a release
// that needs a manual step. It ignores a field it does not know, so a
// misspelled name, such as `breaking` with a letter missing, would take a
// release's stop away without an error. That is why an unknown field fails
// here.
//
// The CHANGELOG is not compared with the manifest: the manifest decides what
// `update.sh` does, and the CHANGELOG is only shown.

const MANIFEST = 'upgrades.json'
/** The top-level key that documents the fields, next to the releases. */
const SCHEMA_KEY = '_schema'
/** A release as the manifest names it: the `self-hosted/vX.Y.Z` tag without its prefix. */
const RELEASE = /^\d+\.\d+\.\d+$/

// A field may be left out or be null. `update.sh` reads both as "nothing to do".
const FIELDS: Record<string, { is: string; accepts: (value: unknown) => boolean }> = {
  breaking: { is: 'a boolean', accepts: (value) => typeof value === 'boolean' },
  gate: { is: 'a string', accepts: (value) => typeof value === 'string' },
  migration_guide_url: { is: 'a string', accepts: (value) => typeof value === 'string' },
  requires: {
    is: 'an array of strings',
    accepts: (value) => Array.isArray(value) && value.every((step) => typeof step === 'string'),
  },
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFile(path: string): boolean {
  return statSync(path, { throwIfNoEntry: false })?.isFile() ?? false
}

describe('upgrades.json', () => {
  let manifest: Record<string, unknown>
  const releases = () => Object.entries(manifest).filter(([key]) => key !== SCHEMA_KEY)

  beforeAll(() => {
    const text = readFileSync(join(dockerDir, MANIFEST), 'utf8')
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch (error) {
      throw new Error(`${MANIFEST} is not valid JSON: ${(error as Error).message}`)
    }
    if (!isObject(parsed)) {
      throw new Error(`${MANIFEST} is not a JSON object, and update.sh refuses to update with it`)
    }
    manifest = parsed
  })

  test('lists at least one release', () => {
    // Without one the cases below would pass with nothing to check.
    expect(releases().length).toBeGreaterThan(0)
  })

  test(`every top-level key is a release (X.Y.Z) or ${SCHEMA_KEY}`, () => {
    const unexpected = releases()
      .map(([key]) => key)
      .filter((key) => !RELEASE.test(key))
    expect(unexpected, 'keys that are not a release').toEqual([])
  })

  test('every release has only the fields that update.sh reads, with their types', () => {
    const problems: string[] = []
    for (const [release, entry] of releases()) {
      if (!isObject(entry)) {
        problems.push(`${release} is not an object`)
        continue
      }
      for (const [field, value] of Object.entries(entry)) {
        if (!Object.hasOwn(FIELDS, field)) {
          problems.push(`${release} has the unknown field ${field}`)
        } else if (value !== null && !FIELDS[field].accepts(value)) {
          problems.push(`${release}: ${field} is not ${FIELDS[field].is}`)
        }
      }
    }
    expect(problems).toEqual([])
  })

  test('every gate is a script in the docker/ directory', () => {
    const missing: string[] = []
    for (const [release, entry] of releases()) {
      const gate = isObject(entry) ? entry.gate : null
      if (typeof gate !== 'string' || gate === '') continue
      if (!isFile(join(dockerDir, gate))) missing.push(`${release}: ${gate}`)
    }
    expect(missing, 'gates without a file').toEqual([])
  })
})
