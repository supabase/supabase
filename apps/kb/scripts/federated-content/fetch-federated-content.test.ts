import { describe, expect, it } from 'vitest'

import { errorLine } from './fetch-federated-content.ts'

describe('errorLine', () => {
  it.each([
    [{ code: 'PGRST303', message: 'JWT issued at future' }, 'PGRST303: JWT issued at future'],
    [
      {
        http_status_code: 500,
        code: 'unexpected_failure',
        message: 'Database error saving new user',
      },
      '500 unexpected_failure: Database error saving new user',
    ],
    [
      { http_status_code: 401, message: 'invalid claim: missing sub' },
      '401: invalid claim: missing sub',
    ],
    [{ http_status_code: 401, code: '42501' }, '401 42501'],
    [{ message: 'Connections refused' }, 'Connections refused'],
    [{ code: 42501 }, '42501'],
    [{ message: 404 }, ''],
    ['not an object', ''],
  ])('turns %j into %j', (entry, expected) => {
    expect(errorLine(entry)).toBe(expected)
  })
})
