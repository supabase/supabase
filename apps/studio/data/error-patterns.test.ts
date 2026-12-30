import { describe, expect, it } from 'vitest'

import { ERROR_PATTERNS } from './error-patterns'

// Representative sample messages for each error class.
// Keep this in sync when adding new patterns — the test will fail if you don't.
const PATTERN_SAMPLES: Record<string, { matches: string[]; nonMatches: string[] }> = {
  ConnectionTimeoutError: {
    matches: [
      'CONNECTION TERMINATED DUE TO CONNECTION TIMEOUT',
      'connection terminated due to connection timeout',
      'ERROR: FAILED TO RUN SQL QUERY: CONNECTION TERMINATED DUE TO CONNECTION TIMEOUT.',
      'Connection  Terminated  Due  To  Connection  Timeout', // extra whitespace
    ],
    nonMatches: [
      'connection timeout',
      'connection terminated',
      'query timed out',
      'idle connection timeout',
      '',
    ],
  },
  SupavisorSessionPoolError: {
    matches: [
      'MaxClientsInSessionMode: max clients reached - in Session mode max clients are limited to pool_size',
      'ERROR: MaxClientsInSessionMode: max clients reached - in Session mode max clients are limited to pool_size: 15',
    ],
    nonMatches: ['Max client connections reached', 'max clients reached in transaction mode', ''],
  },
  ProjectQuarantinedError: {
    matches: [
      'Project is quarantined',
      'Project is quarantined. Release the quarantine before running this operation.',
    ],
    nonMatches: ['ERROR: P0001: Project is quarantined', 'Project is paused', ''],
  },
}

describe('ERROR_PATTERNS registry', () => {
  it('has a PATTERN_SAMPLES entry for every registered pattern (keep samples in sync)', () => {
    for (const { ErrorClass } of ERROR_PATTERNS) {
      expect(
        PATTERN_SAMPLES,
        `Add a PATTERN_SAMPLES entry for '${ErrorClass.name}'`
      ).toHaveProperty(ErrorClass.name)
    }
  })

  describe('per-pattern match correctness', () => {
    for (const { ErrorClass, pattern } of ERROR_PATTERNS) {
      const samples = PATTERN_SAMPLES[ErrorClass.name]
      if (!samples) continue

      describe(ErrorClass.name, () => {
        it.each(samples.matches)('matches: %s', (msg) => {
          expect(pattern.test(msg)).toBe(true)
        })

        it.each(samples.nonMatches)('does not match: %s', (msg) => {
          expect(pattern.test(msg)).toBe(false)
        })
      })
    }
  })

  describe('no message matches more than one pattern', () => {
    const allSamples = Object.entries(PATTERN_SAMPLES).flatMap(([className, { matches }]) =>
      matches.map((msg) => ({ msg, sourceClass: className }))
    )

    it.each(allSamples)('$sourceClass sample "$msg" matches exactly one pattern', ({ msg }) => {
      const matched = ERROR_PATTERNS.filter(({ pattern }) => pattern.test(msg))
      expect(matched.length).toBe(1)
    })
  })
})
