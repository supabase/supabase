import type { CustomOAuthProvider } from '@supabase/auth-js'
import { describe, expect, test } from 'vitest'

import { filterCustomProviders, parseCommaList } from './customProviders.utils'

describe('parseCommaList', () => {
  test.each([
    { value: '', expected: [] },
    { value: ' , ,', expected: [] },
    { value: 'a, b,c', expected: ['a', 'b', 'c'] },
    { value: '\ta ,  b\t', expected: ['a', 'b'] },
    { value: 'b, a, b', expected: ['b', 'a'] },
    // claim names are case-sensitive and can be URLs
    { value: 'Groups, groups', expected: ['Groups', 'groups'] },
    { value: 'https://example.com/roles', expected: ['https://example.com/roles'] },
  ])('parses "$value"', ({ value, expected }) => {
    expect(parseCommaList(value)).toEqual(expected)
  })
})

describe('filterCustomProviders', () => {
  const createProvider = (overrides: Partial<CustomOAuthProvider>): CustomOAuthProvider => ({
    id: 'provider-id',
    provider_type: 'oidc',
    identifier: 'custom:bank',
    name: 'Bank',
    client_id: 'client-id',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  })

  test('returns the providers that match the search and every filter', () => {
    const match = createProvider({ id: 'match', enabled: true })
    const providers = [
      match,
      createProvider({ id: 'disabled', enabled: false }),
      createProvider({ id: 'other-type', enabled: true, provider_type: 'oauth2' }),
      createProvider({ id: 'other-name', enabled: true, name: 'Shop', identifier: 'custom:shop' }),
    ]

    expect(
      filterCustomProviders({
        providers,
        searchString: 'BANK',
        providerTypes: ['oidc'],
        enabledStatuses: ['true'],
      })
    ).toEqual([match])
  })
})
