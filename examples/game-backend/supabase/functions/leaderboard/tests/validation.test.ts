import { assertEquals } from 'jsr:@std/assert'
import { describe, it } from 'jsr:@std/testing/bdd'

import {
  validateGetLeaderboardRequest,
  validateSubmitScoreRequest,
} from '../../_shared/leaderboards/validation.ts'

describe('validateSubmitScoreRequest', () => {
  it('accepts a map of leaderboard key to score', () => {
    const body = { global: 120, 'season1-height': 3 }
    assertEquals(validateSubmitScoreRequest(body), { valid: true, value: body, props: {} })
  })

  it('reports every bad entry at once', () => {
    const result = validateSubmitScoreRequest({
      global: 120,
      '': 10,
      'global-sum': '10',
      'global-min': 1e14,
    })
    assertEquals(result.valid, false)
    assertEquals(result.props, {
      '': 'key must be 1 to 512 characters',
      'global-sum': 'score must be a number',
      'global-min':
        'score must be greater than -100,000,000,000,000 and less than 100,000,000,000,000',
    })
  })

  it('rejects a __proto__ key with a bad score and reports it', () => {
    const result = validateSubmitScoreRequest(JSON.parse('{ "__proto__": "10" }'))

    assertEquals(result.valid, false)
    assertEquals(Object.keys(result.props), ['__proto__'])
    assertEquals(JSON.stringify(result.props), '{"__proto__":"score must be a number"}')
  })
})

describe('validateSubmitScoreRequest key length', () => {
  const EMOJI = '\u{1F600}' // one code point, two UTF-16 code units

  it('accepts 512 ASCII characters and 512 emoji, as varchar(512) does', () => {
    for (const key of ['a'.repeat(512), EMOJI.repeat(512)]) {
      assertEquals(validateSubmitScoreRequest({ [key]: 1 }).valid, true)
    }
  })

  it('rejects 513 ASCII characters and 513 emoji', () => {
    for (const key of ['a'.repeat(513), EMOJI.repeat(513)]) {
      assertEquals(validateSubmitScoreRequest({ [key]: 1 }).props, {
        [key]: 'key must be 1 to 512 characters',
      })
    }
  })
})

describe('validateGetLeaderboardRequest', () => {
  it('accepts an empty body, zero and the largest SQL int', () => {
    for (const body of [{}, { limit: 0, offset: 0 }, { limit: 2147483647, offset: 2147483647 }]) {
      assertEquals(validateGetLeaderboardRequest(body).valid, true)
    }
  })

  it('rejects negative, fractional, out-of-range and non-number values', () => {
    for (const value of [-1, 2.5, 2147483648, '10', null]) {
      assertEquals(validateGetLeaderboardRequest({ limit: value, offset: value }).props, {
        limit: 'must be a whole number from 0 to 2147483647',
        offset: 'must be a whole number from 0 to 2147483647',
      })
    }
  })
})
