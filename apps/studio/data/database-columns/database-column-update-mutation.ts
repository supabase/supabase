import pgMeta, { getAddPrimaryKeySQL, getDropConstraintSQL } from '@supabase/pg-meta'
import { safeSql } from '@supabase/pg-meta/src/pg-format'
import { PGColumn } from '@supabase/pg-meta/src/pg-meta-columns'

import { CreateColumnBody } from './database-column-create-mutation'
import { unguarded } from '@/data/fetchers'
import { executeSql } from '@/data/sql/execute-sql-mutation'

export type UpdateColumnBody = Partial<
  Omit<CreateColumnBody, 'schema' | 'table' | 'isPrimaryKey'>
> & {
  dropDefault?: boolean
}

export type DatabaseColumnUpdateVariables = {
  projectRef: string
  connectionString?: string | null
  originalColumn: Pick<
    PGColumn,
    | 'id'
    | 'name'
    | 'schema'
    | 'table'
    | 'table_id'
    | 'ordinal_position'
    | 'is_identity'
    | 'is_unique'
  >
  payload: UpdateColumnBody
  primaryKeyChange?: { constraintName?: string; columns: string[] }
}

export async function updateDatabaseColumn({
  projectRef,
  connectionString,
  originalColumn,
  payload,
  primaryKeyChange,
}: DatabaseColumnUpdateVariables) {
  const { sql: columnSql } = pgMeta.columns.update(originalColumn, {
    name: payload.name,
    type: payload.type,
    drop_default: payload.dropDefault,
    default_value: payload.defaultValue,
    default_value_format: payload.defaultValueFormat,
    is_identity: payload.isIdentity,
    identity_generation: payload.identityGeneration,
    is_nullable: payload.isNullable,
    is_unique: payload.isUnique,
    comment: payload.comment,
    check: payload.check,
    no_transaction: primaryKeyChange !== undefined,
  })

  let sql = columnSql
  if (primaryKeyChange) {
    const { schema, table } = originalColumn
    const { constraintName, columns } = primaryKeyChange
    // Drop before changing nullability and add after any rename.
    const dropSql =
      constraintName !== undefined
        ? safeSql`${getDropConstraintSQL({ schema, table, name: constraintName })};`
        : safeSql``
    const addSql =
      columns.length > 0 ? safeSql`${getAddPrimaryKeySQL({ schema, table, columns })};` : safeSql``
    sql = safeSql`BEGIN; ${dropSql} ${columnSql} ${addSql} COMMIT;`
  }

  const { result } = await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'column-update',
    sql,
    queryKey: ['column', 'update', originalColumn.id],
    grant: unguarded.migrating,
  })

  return result
}
