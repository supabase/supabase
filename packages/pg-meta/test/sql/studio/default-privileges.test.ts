import { afterAll, expect, test } from 'vitest'

import { buildDefaultPrivilegesSql } from '../../../src/sql/studio/database/privileges'
import { cleanupRoot, createTestDatabase, ensureApiRoles } from '../../db/utils'

afterAll(async () => {
  await cleanupRoot()
})

type TestDb = Awaited<ReturnType<typeof createTestDatabase>>

const withTestDatabase = (
  name: string,
  fn: (db: TestDb) => Promise<void>,
  runner: typeof test | typeof test.fails = test
) =>
  runner(name, async () => {
    const db = await createTestDatabase()

    try {
      await ensureApiRoles(db.executeQuery)
      await fn(db)
    } finally {
      await db.cleanup()
    }
  })

const API_ROLES = ['anon', 'authenticated', 'service_role'] as const

async function createObjects(db: TestDb, schema: string, suffix: string) {
  await db.executeQuery(`
    create table ${schema}.t_${suffix} (id int);
    create function ${schema}.f_${suffix}() returns int language sql as 'select 1';
    create sequence ${schema}.s_${suffix};
  `)
}

async function apiAccess(db: TestDb, schema: string, suffix: string) {
  const [row] = await db.executeQuery<
    { table: string[]; function: string[]; sequence: string[]; public_execute: boolean }[]
  >(`
    select
      array(
        select r.role from unnest(array['${API_ROLES.join("','")}']) as r(role)
        where has_table_privilege(r.role, '${schema}.t_${suffix}', 'SELECT')
          and has_table_privilege(r.role, '${schema}.t_${suffix}', 'INSERT')
          and has_table_privilege(r.role, '${schema}.t_${suffix}', 'UPDATE')
          and has_table_privilege(r.role, '${schema}.t_${suffix}', 'DELETE')
        order by 1
      ) as table,
      array(
        select r.role from unnest(array['${API_ROLES.join("','")}']) as r(role)
        where has_function_privilege(r.role, '${schema}.f_${suffix}()', 'EXECUTE')
        order by 1
      ) as function,
      array(
        select r.role from unnest(array['${API_ROLES.join("','")}']) as r(role)
        where has_sequence_privilege(r.role, '${schema}.s_${suffix}', 'USAGE')
          and has_sequence_privilege(r.role, '${schema}.s_${suffix}', 'SELECT')
        order by 1
      ) as sequence,
      exists (
        select 1
        from pg_proc p
        cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) as acl
        where p.oid = '${schema}.f_${suffix}()'::regprocedure
          and acl.grantee = 0
          and acl.privilege_type = 'EXECUTE'
      ) as public_execute
  `)
  return row
}

// A comma-separated privilege list makes has_*_privilege true when the role holds any one of them,
// so this catches partial leftovers that the all-privileges check in apiAccess would miss.
const ANY_PRIVILEGE_CHECKS = {
  table: (name: string) =>
    `has_table_privilege(r.role, '${name}', 'SELECT, INSERT, UPDATE, DELETE')`,
  sequence: (name: string) => `has_sequence_privilege(r.role, '${name}', 'USAGE, SELECT, UPDATE')`,
}

async function anyApiPrivilege(
  db: TestDb,
  kind: keyof typeof ANY_PRIVILEGE_CHECKS,
  qualifiedName: string
) {
  const [{ has }] = await db.executeQuery<{ has: boolean }[]>(`
    select bool_or(${ANY_PRIVILEGE_CHECKS[kind](qualifiedName)}) as has
    from unnest(array['${API_ROLES.join("','")}']) as r(role)
  `)
  return has
}

const ALL_ROLES = [...API_ROLES].sort()

withTestDatabase(
  'grant gives every API role full access to objects postgres creates in public afterwards',
  async (db) => {
    await db.executeQuery(buildDefaultPrivilegesSql('grant'))
    await createObjects(db, 'public', 'new')

    expect(await apiAccess(db, 'public', 'new')).toEqual({
      table: ALL_ROLES,
      function: ALL_ROLES,
      sequence: ALL_ROLES,
      public_execute: true,
    })
  }
)

withTestDatabase(
  'revoke leaves objects postgres creates in public afterwards closed to API roles',
  async (db) => {
    await db.executeQuery(buildDefaultPrivilegesSql('grant'))
    await db.executeQuery(buildDefaultPrivilegesSql('revoke'))
    await createObjects(db, 'public', 'new')

    expect(await anyApiPrivilege(db, 'table', 'public.t_new')).toBe(false)
    expect(await anyApiPrivilege(db, 'sequence', 'public.s_new')).toBe(false)
  }
)

// Known defect, kept as an expected failure: the PUBLIC revoke is scoped to schema public, and a
// per-schema default can't remove Postgres's global PUBLIC EXECUTE default, so new functions stay
// executable by every role. Switch this back to a plain test once the builder is fixed.
withTestDatabase(
  'revoke leaves functions postgres creates in public afterwards closed to API roles and PUBLIC',
  async (db) => {
    await db.executeQuery(buildDefaultPrivilegesSql('grant'))
    await db.executeQuery(buildDefaultPrivilegesSql('revoke'))
    await createObjects(db, 'public', 'new')

    const access = await apiAccess(db, 'public', 'new')
    expect(access.function).toEqual([])
    expect(access.public_execute).toBe(false)
  },
  test.fails
)

withTestDatabase('revoke does not change privileges on existing objects', async (db) => {
  await db.executeQuery(buildDefaultPrivilegesSql('grant'))
  await createObjects(db, 'public', 'old')

  await db.executeQuery(buildDefaultPrivilegesSql('revoke'))

  expect(await apiAccess(db, 'public', 'old')).toEqual({
    table: ALL_ROLES,
    function: ALL_ROLES,
    sequence: ALL_ROLES,
    public_execute: true,
  })
})

withTestDatabase('running grant twice succeeds and has the same effect', async (db) => {
  await db.executeQuery(buildDefaultPrivilegesSql('grant'))
  await db.executeQuery(buildDefaultPrivilegesSql('grant'))
  await createObjects(db, 'public', 'new')

  expect((await apiAccess(db, 'public', 'new')).table).toEqual(ALL_ROLES)
})

withTestDatabase('neither action affects objects created in other schemas', async (db) => {
  await db.executeQuery('create schema other;')

  await db.executeQuery(buildDefaultPrivilegesSql('grant'))
  await db.executeQuery('create table other.t_granted (id int);')
  await db.executeQuery(buildDefaultPrivilegesSql('revoke'))
  await db.executeQuery('create table other.t_revoked (id int);')

  expect(await anyApiPrivilege(db, 'table', 'other.t_granted')).toBe(false)
  expect(await anyApiPrivilege(db, 'table', 'other.t_revoked')).toBe(false)
})
