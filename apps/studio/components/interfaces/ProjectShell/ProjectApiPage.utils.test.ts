import { describe, expect, it } from 'vitest'

import { formatTableGrant, parseExposedSchemas } from './ProjectApiPage.utils'

describe('parseExposedSchemas', () => {
  it('reads the schemas PostgREST serves, ignoring spacing', () => {
    expect(parseExposedSchemas('public, graphql_public')).toEqual(['public', 'graphql_public'])
  })

  it('treats an empty setting as the Data API being off', () => {
    expect(parseExposedSchemas('')).toEqual([])
    expect(parseExposedSchemas(null)).toEqual([])
  })
})

describe('formatTableGrant', () => {
  const grant = (grantee: string, privilege_type: string) => ({ grantee, privilege_type })

  it('says All when a role can read and write, the common case for a new table', () => {
    const privileges = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'].map((type) =>
      grant('anon', type)
    )
    expect(formatTableGrant(privileges, 'anon')).toBe('All')
  })

  it("lists a role's operations in request order when only some are granted", () => {
    const privileges = [grant('authenticated', 'UPDATE'), grant('authenticated', 'SELECT')]
    expect(formatTableGrant(privileges, 'authenticated')).toBe('Select, Update')
  })

  it("doesn't credit one role with another's grants", () => {
    expect(formatTableGrant([grant('service_role', 'SELECT')], 'anon')).toBe('None')
  })
})
