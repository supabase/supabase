import { afterAll, expect, test } from 'vitest'

import {
  buildFunctionPrivilegesSql,
  buildTablePrivilegesSql,
} from '../../../src/sql/studio/database/privileges'
import { cleanupRoot, createTestDatabase, ensureApiRoles } from '../../db/utils'

afterAll(async () => {
  await cleanupRoot()
})

type TestDb = Awaited<ReturnType<typeof createTestDatabase>>

const withTestDatabase = (name: string, fn: (db: TestDb) => Promise<void>) =>
  test(name, async () => {
    const db = await createTestDatabase()

    try {
      await ensureApiRoles(db.executeQuery)
      await fn(db)
    } finally {
      await db.cleanup()
    }
  })

const API_ROLES = ['anon', 'authenticated', 'service_role'] as const
const TABLE_PRIVILEGES = ['SELECT', 'INSERT', 'UPDATE', 'DELETE'] as const

async function relationOid(db: TestDb, qualifiedName: string): Promise<number> {
  const [{ oid }] = await db.executeQuery<{ oid: number }[]>(
    `select '${qualifiedName}'::regclass::oid::int as oid`
  )
  return oid
}

async function tablePrivileges(db: TestDb, qualifiedName: string) {
  const rows = await db.executeQuery<{ role: string; privilege: string; has: boolean }[]>(`
    select r.role, p.privilege, has_table_privilege(r.role, '${qualifiedName}', p.privilege) as has
    from unnest(array['${API_ROLES.join("','")}']) as r(role)
    cross join unnest(array['${TABLE_PRIVILEGES.join("','")}']) as p(privilege)
  `)
  return Object.fromEntries(
    API_ROLES.map((role) => [
      role,
      rows
        .filter((row) => row.role === role && row.has)
        .map((row) => row.privilege)
        .sort(),
    ])
  )
}

async function canExecute(db: TestDb, signature: string) {
  const rows = await db.executeQuery<{ role: string; has: boolean }[]>(`
    select r.role, has_function_privilege(r.role, '${signature}', 'EXECUTE') as has
    from unnest(array['${API_ROLES.join("','")}']) as r(role)
  `)
  return Object.fromEntries(rows.map((row) => [row.role, row.has]))
}

const ALL_TABLE_PRIVILEGES = [...TABLE_PRIVILEGES].sort()
const fullTableAccess = Object.fromEntries(API_ROLES.map((role) => [role, ALL_TABLE_PRIVILEGES]))
const noTableAccess = Object.fromEntries(API_ROLES.map((role) => [role, []]))
const canExecuteAll = Object.fromEntries(API_ROLES.map((role) => [role, true]))
const canExecuteNone = Object.fromEntries(API_ROLES.map((role) => [role, false]))

withTestDatabase('grants CRUD on only the targeted table to every API role', async (db) => {
  await db.executeQuery('create table public.a (id int); create table public.b (id int);')

  expect(await tablePrivileges(db, 'public.a')).toEqual(noTableAccess)

  await db.executeQuery(buildTablePrivilegesSql([await relationOid(db, 'public.a')], 'grant'))

  expect(await tablePrivileges(db, 'public.a')).toEqual(fullTableAccess)
  expect(await tablePrivileges(db, 'public.b')).toEqual(noTableAccess)
})

withTestDatabase(
  'revokes every privilege on the targeted table from every API role, service_role included',
  async (db) => {
    await db.executeQuery('create table public.a (id int); create table public.b (id int);')
    const oids = [await relationOid(db, 'public.a'), await relationOid(db, 'public.b')]
    await db.executeQuery(buildTablePrivilegesSql(oids, 'grant'))

    await db.executeQuery(buildTablePrivilegesSql([oids[0]], 'revoke'))

    expect(await tablePrivileges(db, 'public.a')).toEqual(noTableAccess)
    expect(await tablePrivileges(db, 'public.b')).toEqual(fullTableAccess)
  }
)

withTestDatabase('quotes schema and table names that need quoting', async (db) => {
  await db.executeQuery('create schema "My Schema"; create table "My Schema"."My Table" (id int);')
  const name = '"My Schema"."My Table"'
  const oid = await relationOid(db, name)

  await db.executeQuery(buildTablePrivilegesSql([oid], 'grant'))
  expect(await tablePrivileges(db, name)).toEqual(fullTableAccess)

  await db.executeQuery(buildTablePrivilegesSql([oid], 'revoke'))
  expect(await tablePrivileges(db, name)).toEqual(noTableAccess)
})

withTestDatabase('does nothing for an empty or unknown table list', async (db) => {
  await db.executeQuery('create table public.a (id int);')

  expect(buildTablePrivilegesSql([], 'grant')).toBe('')
  await db.executeQuery(buildTablePrivilegesSql([2147483000], 'grant'))

  expect(await tablePrivileges(db, 'public.a')).toEqual(noTableAccess)
})

withTestDatabase(
  'grants and revokes EXECUTE on every overload of the targeted function only',
  async (db) => {
    await db.executeQuery(`
      create function public.f(x int) returns int language sql as 'select x';
      create function public.f(x text) returns text language sql as 'select x';
      create function public.g() returns int language sql as 'select 1';
      revoke execute on all functions in schema public from public;
    `)

    await db.executeQuery(buildFunctionPrivilegesSql(['public.f'], 'grant'))

    expect(await canExecute(db, 'public.f(int)')).toEqual(canExecuteAll)
    expect(await canExecute(db, 'public.f(text)')).toEqual(canExecuteAll)
    expect(await canExecute(db, 'public.g()')).toEqual(canExecuteNone)

    await db.executeQuery(buildFunctionPrivilegesSql(['public.f'], 'revoke'))

    expect(await canExecute(db, 'public.f(int)')).toEqual(canExecuteNone)
    expect(await canExecute(db, 'public.f(text)')).toEqual(canExecuteNone)
  }
)

withTestDatabase(
  'revoking a function leaves the PUBLIC EXECUTE grant in place, so API roles can still execute it',
  async (db) => {
    await db.executeQuery(`create function public.f() returns int language sql as 'select 1';`)

    await db.executeQuery(buildFunctionPrivilegesSql(['public.f'], 'revoke'))

    // Pins current behavior, not intent: the exposure status query ignores PUBLIC, so Studio
    // reports this function as revoked while anon can still call it. Whether revoking should
    // also remove the PUBLIC grant is not settled yet.
    expect(await canExecute(db, 'public.f()')).toEqual(canExecuteAll)
  }
)

withTestDatabase('does nothing for a function name without a schema', async (db) => {
  await db.executeQuery(`
    create function public.f() returns int language sql as 'select 1';
    revoke execute on all functions in schema public from public;
  `)

  expect(buildFunctionPrivilegesSql([], 'grant')).toBe('')
  await db.executeQuery(buildFunctionPrivilegesSql(['f'], 'grant'))

  expect(await canExecute(db, 'public.f()')).toEqual(canExecuteNone)
})
