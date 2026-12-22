import type { CustomOAuthProvider } from '@supabase/auth-js'
import { describe, expect, test } from 'vitest'

import {
  filterCustomProviders,
  formatClaimList,
  getClaimListChange,
  getClaimListError,
  parseClaimList,
  parseCommaList,
} from './customProviders.utils'

describe('parseCommaList', () => {
  test.each([
    { value: '', expected: [] },
    { value: ' , ,', expected: [] },
    { value: 'a, b,c', expected: ['a', 'b', 'c'] },
    { value: '\ta ,  b\t', expected: ['a', 'b'] },
    { value: 'b, a, b', expected: ['b', 'a'] },
  ])('parses "$value"', ({ value, expected }) => {
    expect(parseCommaList(value)).toEqual(expected)
  })
})

describe('formatClaimList', () => {
  test.each([
    { claims: [], expected: '' },
    {
      claims: ['groups', 'https://example.com/roles'],
      expected: 'groups, https://example.com/roles',
    },
    { claims: [' my claim ', 'a,b'], expected: '" my claim ", "a,b"' },
    { claims: ['say "hi"', '"', '",'], expected: '"say ""hi""", """", ""","' },
  ])('formats $claims so that it parses to the same list', ({ claims, expected }) => {
    expect(formatClaimList(claims)).toBe(expected)
    expect(parseClaimList(expected)).toEqual(claims)
    expect(getClaimListError(expected)).toBeUndefined()
  })
})

describe('parseClaimList', () => {
  test.each([
    { value: ' , ,', expected: [] },
    { value: ' groups,,org_id , groups', expected: ['groups', 'org_id'] },
    { value: 'Groups, groups', expected: ['Groups', 'groups'] },
    { value: '"groups", groups', expected: ['groups'] },
    // Auth rejects blank names
    { value: '"", " ", groups', expected: ['groups'] },
  ])('parses "$value"', ({ value, expected }) => {
    expect(parseClaimList(value)).toEqual(expected)
  })
})

describe('getClaimListChange', () => {
  test.each([
    { before: 'a, b', after: 'b, c', expected: { added: ['c'], removed: ['a'] } },
    { before: 'a, b', after: ' b,a, ', expected: { added: [], removed: [] } },
    { before: '', after: '"a,b"', expected: { added: ['a,b'], removed: [] } },
    // text inputs drop line breaks
    { before: '"a\nb", c', after: '"ab", c, d', expected: { added: ['d'], removed: [] } },
    { before: '"a\nb", c', after: 'c', expected: { added: [], removed: ['a\nb'] } },
  ])('compares $before with $after', ({ before, after, expected }) => {
    expect(getClaimListChange(before, after)).toEqual(expected)
  })
})

describe('getClaimListError', () => {
  test.each([
    { value: 'groups, my claim', error: '"my claim" contains a space' },
    { value: 'groups org_id', error: '"groups org_id" contains a space' },
    { value: '"a,b', error: 'Check the double quotes in "a' },
    { value: 'a"b', error: 'Check the double quotes in a"b' },
    { value: '"a" "b"', error: 'Check the double quotes in "a" "b"' },
  ])('rejects "$value"', ({ value, error }) => {
    expect(getClaimListError(value)).toContain(error)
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
