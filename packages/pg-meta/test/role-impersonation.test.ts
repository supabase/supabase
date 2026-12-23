import { describe, expect, test } from 'vitest'

import { safeSql } from '../src/pg-format'
import {
  getImpersonationSQL,
  getRoleImpersonationLineOffset,
} from '../src/sql/studio/role-impersonation'

/** The 1-based line of `-- user sql` in the wrapped SQL: where Postgres would report it. */
const lineOfUserSql = (wrapped: string) =>
  wrapped.split('\n').findIndex((line) => line.includes('-- user sql')) + 1

describe('getRoleImpersonationLineOffset', () => {
  const variants = [
    {
      name: 'postgrest role with claims',
      role: { type: 'postgrest' as const, role: 'authenticated' },
      unexpiredClaims: { sub: 'user-id' },
    },
    {
      name: 'postgrest role without claims',
      role: { type: 'postgrest' as const, role: 'anon' },
      unexpiredClaims: undefined,
    },
    {
      name: 'custom role',
      role: { type: 'custom' as const, role: 'my_role' },
      unexpiredClaims: undefined,
    },
  ]

  test.each(variants)('points at the user SQL for a $name', ({ role, unexpiredClaims }) => {
    const wrapped = getImpersonationSQL({ role, unexpiredClaims, sql: safeSql`-- user sql` })

    // A user error on their line 1 is reported by Postgres as the wrapped line of their SQL.
    expect(lineOfUserSql(wrapped) - getRoleImpersonationLineOffset(wrapped)).toBe(1)
  })

  test('differs between the wrapper variants', () => {
    const offsets = variants.map(({ role, unexpiredClaims }) =>
      getRoleImpersonationLineOffset(
        getImpersonationSQL({ role, unexpiredClaims, sql: safeSql`select 1;` })
      )
    )
    expect(new Set(offsets).size).toBe(3)
  })

  test('is 0 when the SQL is not wrapped', () => {
    expect(getRoleImpersonationLineOffset('select 1;')).toBe(0)
  })
})
