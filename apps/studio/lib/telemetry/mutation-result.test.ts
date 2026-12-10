import { describe, expect, it } from 'vitest'

import { getMutationErrorType } from './mutation-result'
import {
  ConnectionTimeoutError,
  MalformedResponseError,
  NetworkUnreachableError,
  PlatformError,
  RequestAbortedError,
  StudioSqlError,
  SupavisorSessionPoolError,
  UnclassifiedApiError,
  UnexpectedError,
  UserSqlError,
} from '@/lib/errors/studio-errors'

describe('getMutationErrorType', () => {
  it.each([
    ['unauthorized', new UnclassifiedApiError({ reason: 'unauthorized', code: 401 }), 'permission'],
    ['forbidden', new UnclassifiedApiError({ reason: 'forbidden', code: 403 }), 'permission'],
    ['client_error', new UnclassifiedApiError({ reason: 'client_error', code: 400 }), 'validation'],
    ['user_input', new StudioSqlError({ reason: 'user_input' }), 'validation'],
    ['user_sql', new UserSqlError(), 'validation'],
    ['not_found', new UnclassifiedApiError({ reason: 'not_found', code: 404 }), 'not_found'],
    [
      'rate_limited',
      new UnclassifiedApiError({ reason: 'rate_limited', code: 429 }),
      'rate_limited',
    ],
    ['connection_timeout', new ConnectionTimeoutError(), 'timeout'],
    ['network_unreachable', new NetworkUnreachableError(), 'network'],
    ['offline', new NetworkUnreachableError({ reason: 'offline' }), 'network'],
    ['request_aborted', new RequestAbortedError(), 'network'],
    ['server_error', new PlatformError({ code: 500 }), 'server'],
    ['empty_body', new MalformedResponseError(), 'server'],
    ['session_pool_limit', new SupavisorSessionPoolError(), 'server'],
    ['studio_sql', new StudioSqlError(), 'unknown'],
    ['unexpected', new UnexpectedError(), 'unknown'],
  ] as const)('maps the %s reason to %s', (_reason, error, expected) => {
    expect(getMutationErrorType(error)).toBe(expected)
  })

  it.each([
    ['a plain Error', new Error('relation "billing_internal" does not exist')],
    ['a string', 'boom'],
    ['undefined', undefined],
    ['an object with an unknown tag', { _tag: 'SomethingElse', reason: 'unauthorized' }],
  ])('maps %s to unknown', (_, error) => {
    expect(getMutationErrorType(error)).toBe('unknown')
  })
})
