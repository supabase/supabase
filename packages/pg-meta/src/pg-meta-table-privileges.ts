import { z } from 'zod'

import { DEFAULT_SYSTEM_SCHEMAS } from './constants'
import { filterByList, getDoBlockDelimiter } from './helpers'
import {
  ident,
  joinSqlFragments,
  keyword,
  literal,
  safeSql,
  type SafeSqlFragment,
} from './pg-format'
import { getScopedTablePrivilegesSql } from './sql/table-privileges'

const pgTablePrivilegesZod = z.object({
  relation_id: z.number(),
  schema: z.string(),
  name: z.string(),
  kind: z.union([
    z.literal('table'),
    z.literal('view'),
    z.literal('materialized_view'),
    z.literal('foreign_table'),
    z.literal('partitioned_table'),
  ]),
  privileges: z.array(
    z.object({
      grantor: z.string(),
      grantee: z.string(),
      privilege_type: z.union([
        z.literal('SELECT'),
        z.literal('INSERT'),
        z.literal('UPDATE'),
        z.literal('DELETE'),
        z.literal('TRUNCATE'),
        z.literal('REFERENCES'),
        z.literal('TRIGGER'),
        z.literal('MAINTAIN'),
      ]),
      is_grantable: z.boolean(),
    })
  ),
})
const pgTablePrivilegesArrayZod = z.array(pgTablePrivilegesZod)
const pgTablePrivilegesOptionalZod = z.optional(pgTablePrivilegesZod)

function list({
  includeSystemSchemas = false,
  includedSchemas,
  excludedSchemas,
  limit,
  offset,
}: {
  includeSystemSchemas?: boolean
  includedSchemas?: string[]
  excludedSchemas?: string[]
  limit?: number
  offset?: number
} = {}): {
  sql: SafeSqlFragment
  zod: typeof pgTablePrivilegesArrayZod
} {
  const filter = filterByList(
    includedSchemas,
    excludedSchemas,
    !includeSystemSchemas ? DEFAULT_SYSTEM_SCHEMAS : undefined
  )
  // Push the schema filter into the base WHERE (before aclexplode / GROUP BY).
  const base = getScopedTablePrivilegesSql(filter ? safeSql`and nc.nspname ${filter}` : undefined)
  let sql = safeSql`
with table_privileges as (${base})
select *
from table_privileges
`
  if (limit) {
    sql = safeSql`${sql} limit ${literal(limit)}`
  }
  if (offset) {
    sql = safeSql`${sql} offset ${literal(offset)}`
  }
  return {
    sql,
    zod: pgTablePrivilegesArrayZod,
  }
}

function retrieve({ id }: { id: number }): {
  sql: SafeSqlFragment
  zod: typeof pgTablePrivilegesOptionalZod
}
function retrieve({ name, schema }: { name: string; schema?: string }): {
  sql: SafeSqlFragment
  zod: typeof pgTablePrivilegesOptionalZod
}
function retrieve({
  id,
  name,
  schema = 'public',
}: {
  id?: number
  name?: string
  schema?: string
}): {
  sql: SafeSqlFragment
  zod: typeof pgTablePrivilegesOptionalZod
} {
  const scopeFilter = id
    ? safeSql`and c.oid = ${literal(id)}`
    : safeSql`and nc.nspname = ${literal(schema)} and c.relname = ${literal(name)}`
  const sql = /* SQL */ safeSql`
with table_privileges as (${getScopedTablePrivilegesSql(scopeFilter)})
select *
from table_privileges
`
  return {
    sql,
    zod: pgTablePrivilegesOptionalZod,
  }
}

type TablePrivilegesGrant = {
  relationId: number
  grantee: string
  privilegeType:
    | 'ALL'
    | 'SELECT'
    | 'INSERT'
    | 'UPDATE'
    | 'DELETE'
    | 'TRUNCATE'
    | 'REFERENCES'
    | 'TRIGGER'
    | 'MAINTAIN'
  isGrantable?: boolean
}
/**
 * The `%I.%I` arguments of a `format()` call that name a relation: the schema
 * and name of the relation with the given oid.
 *
 * The statements below deliberately avoid `format('… %s …', <oid>::regclass)`:
 * `%s` substitutes raw text, so a PL/pgSQL body using it can't be proven to
 * build a fixed statement. Servers that statically check `DO` blocks (such as
 * Multigres) reject those. A format string made only of `%I`/`%L` conversions
 * can be checked, and builds the same statement.
 */
function relationIdentArgs(relationId: number): SafeSqlFragment {
  const id = literal(relationId)
  return safeSql`(select n.nspname from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.oid = ${id}), (select relname from pg_class where oid = ${id})`
}

function granteeSql(grantee: string): SafeSqlFragment {
  return grantee.toLowerCase() === 'public' ? safeSql`public` : ident(grantee)
}

function grant(grants: TablePrivilegesGrant[]): { sql: SafeSqlFragment } {
  // The grantees flow into the DO block body, so the delimiter must not
  // appear in any of them (e.g. a role named `weird$$role` would otherwise
  // terminate a `$$`-quoted block early).
  const doBlockDelimiter = getDoBlockDelimiter(grants.map((g) => g.grantee))
  const sql = safeSql`
do ${doBlockDelimiter}
begin
${joinSqlFragments(
  grants.map(
    ({ privilegeType, relationId, grantee, isGrantable }) =>
      safeSql`execute format(${literal(
        `grant ${keyword(privilegeType)} on table %I.%I to ${granteeSql(grantee)}${
          isGrantable ? ' with grant option' : ''
        }`
      )}, ${relationIdentArgs(relationId)});`
  ),
  '\n'
)}
end ${doBlockDelimiter};
`
  return { sql }
}

type TablePrivilegesRevoke = {
  relationId: number
  grantee: string
  privilegeType:
    | 'ALL'
    | 'SELECT'
    | 'INSERT'
    | 'UPDATE'
    | 'DELETE'
    | 'TRUNCATE'
    | 'REFERENCES'
    | 'TRIGGER'
    | 'MAINTAIN'
}
function revoke(revokes: TablePrivilegesRevoke[]): { sql: SafeSqlFragment } {
  // The grantees flow into the DO block body, so the delimiter must not
  // appear in any of them (e.g. a role named `weird$$role` would otherwise
  // terminate a `$$`-quoted block early).
  const doBlockDelimiter = getDoBlockDelimiter(revokes.map((r) => r.grantee))
  const sql = safeSql`
do ${doBlockDelimiter}
begin
${joinSqlFragments(
  revokes.map(
    ({ privilegeType, relationId, grantee }) =>
      safeSql`execute format(${literal(
        `revoke ${keyword(privilegeType)} on table %I.%I from ${granteeSql(grantee)}`
      )}, ${relationIdentArgs(relationId)});`
  ),
  '\n'
)}
end ${doBlockDelimiter};
`
  return { sql }
}

export default {
  list,
  retrieve,
  grant,
  revoke,
  zod: pgTablePrivilegesZod,
}
