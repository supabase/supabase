import { describe, expect, it } from 'vitest'

import { buildTableApiAccessSql } from './table-api-access-mutation'
import {
  API_ACCESS_ROLES,
  API_PRIVILEGE_TYPES,
  type ApiPrivilegesByRole,
} from '@/lib/data-api-types'
import { formatSql } from '@/lib/formatSql'

const RELATION_ID = 16384

type Statement = { action: 'grant' | 'revoke'; privilege: string; role: string }

function parseStatements(sql: string): Statement[] {
  return [...sql.matchAll(/'(grant|revoke) (\w+) on table %I\.%I (?:to|from) "?(\w+)"?'/g)].map(
    ([, action, privilege, role]) => ({
      action: action as Statement['action'],
      privilege,
      role,
    })
  )
}

function build(privileges: ApiPrivilegesByRole) {
  const sql = buildTableApiAccessSql(RELATION_ID, privileges)
  if (sql === null) throw new Error('expected SQL')
  return { sql, statements: parseStatements(sql) }
}

const forRole = (statements: Statement[], role: string, action: Statement['action']) =>
  statements
    .filter((s) => s.role === role && s.action === action)
    .map((s) => s.privilege)
    .sort()

describe('buildTableApiAccessSql', () => {
  it('builds the full statement, resolving schema then table name from the relation id', () => {
    const sql = buildTableApiAccessSql(RELATION_ID, {
      anon: [],
      authenticated: ['SELECT'],
      service_role: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'],
    })
    if (sql === null) throw new Error('expected SQL')

    const relation =
      '(select n.nspname from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.oid = 16384), (select relname from pg_class where oid = 16384)'

    expect(formatSql(sql)).toBe(
      formatSql(`
do $$
begin
execute format('revoke SELECT on table %I.%I from anon', ${relation});
execute format('revoke INSERT on table %I.%I from anon', ${relation});
execute format('revoke UPDATE on table %I.%I from anon', ${relation});
execute format('revoke DELETE on table %I.%I from anon', ${relation});
end $$;

do $$
begin
execute format('revoke INSERT on table %I.%I from authenticated', ${relation});
execute format('revoke UPDATE on table %I.%I from authenticated', ${relation});
execute format('revoke DELETE on table %I.%I from authenticated', ${relation});
end $$;

do $$
begin
execute format('grant SELECT on table %I.%I to authenticated', ${relation});
end $$;

do $$
begin
execute format('grant SELECT on table %I.%I to service_role', ${relation});
execute format('grant INSERT on table %I.%I to service_role', ${relation});
execute format('grant UPDATE on table %I.%I to service_role', ${relation});
execute format('grant DELETE on table %I.%I to service_role', ${relation});
end $$;
`)
    )
  })

  it('revokes the complement of the selected privileges and grants the selection per role', () => {
    const { statements } = build({
      anon: [],
      authenticated: ['SELECT'],
      service_role: ['SELECT', 'INSERT', 'UPDATE', 'DELETE'],
    })

    expect(forRole(statements, 'anon', 'revoke')).toEqual(['DELETE', 'INSERT', 'SELECT', 'UPDATE'])
    expect(forRole(statements, 'anon', 'grant')).toEqual([])
    expect(forRole(statements, 'authenticated', 'revoke')).toEqual(['DELETE', 'INSERT', 'UPDATE'])
    expect(forRole(statements, 'authenticated', 'grant')).toEqual(['SELECT'])
    expect(forRole(statements, 'service_role', 'revoke')).toEqual([])
    expect(forRole(statements, 'service_role', 'grant')).toEqual([
      'DELETE',
      'INSERT',
      'SELECT',
      'UPDATE',
    ])
  })

  it.each<[string, ApiPrivilegesByRole]>([
    ['nothing is selected', { anon: [], authenticated: [], service_role: [] }],
    [
      'everything is selected',
      {
        anon: [...API_PRIVILEGE_TYPES],
        authenticated: [...API_PRIVILEGE_TYPES],
        service_role: [...API_PRIVILEGE_TYPES],
      },
    ],
    [
      'roles have mixed selections',
      { anon: ['SELECT'], authenticated: ['SELECT', 'UPDATE'], service_role: ['DELETE'] },
    ],
  ])(
    'splits every role into disjoint grant and revoke sets covering all types when %s',
    (_, privileges) => {
      const { statements } = build(privileges)

      for (const role of API_ACCESS_ROLES) {
        const granted = forRole(statements, role, 'grant')
        const revoked = forRole(statements, role, 'revoke')

        expect(granted.filter((p) => revoked.includes(p))).toEqual([])
        expect([...granted, ...revoked].sort()).toEqual([...API_PRIVILEGE_TYPES].sort())
      }
    }
  )

  it('revokes before granting for each role', () => {
    const { statements } = build({
      anon: ['SELECT'],
      authenticated: ['SELECT', 'INSERT'],
      service_role: ['DELETE'],
    })

    for (const role of API_ACCESS_ROLES) {
      const actions = statements.filter((s) => s.role === role).map((s) => s.action)
      expect(actions.lastIndexOf('revoke')).toBeLessThan(actions.indexOf('grant'))
    }
  })

  it('only targets the API roles and the given relation', () => {
    const { sql, statements } = build({
      anon: ['SELECT'],
      authenticated: [],
      service_role: [...API_PRIVILEGE_TYPES],
    })

    expect(new Set(statements.map((s) => s.role))).toEqual(new Set(API_ACCESS_ROLES))
    expect(statements).toHaveLength(API_ACCESS_ROLES.length * API_PRIVILEGE_TYPES.length)
    expect(sql.match(/execute format/g)).toHaveLength(statements.length)
    for (const line of sql.split('\n').filter((l) => l.includes('execute format'))) {
      const oids = [...line.matchAll(/oid = (\d+)/g)].map(([, oid]) => Number(oid))
      expect(oids.length).toBeGreaterThan(0)
      expect(oids.every((oid) => oid === RELATION_ID)).toBe(true)
    }
  })
})
