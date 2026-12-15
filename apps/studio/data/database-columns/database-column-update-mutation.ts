import pgMeta from '@supabase/pg-meta'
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
}

export async function updateDatabaseColumn({
  projectRef,
  connectionString,
  originalColumn,
  payload,
}: DatabaseColumnUpdateVariables) {
  const { sql } = pgMeta.columns.update(originalColumn, {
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
  })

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
