import pgMeta, { type SafeSqlFragment } from '@supabase/pg-meta'
import type { ColumnTypeRef } from '@supabase/pg-meta/src/pg-meta-columns'

export type CreateColumnBody = {
  schema: string
  table: string
  name: string
  type: ColumnTypeRef
  check?: SafeSqlFragment
  comment?: string
  defaultValue?: any
  defaultValueFormat?: 'expression' | 'literal'
  identityGeneration?: 'BY DEFAULT' | 'ALWAYS'
  isIdentity?: boolean
  isNullable?: boolean
  isPrimaryKey?: boolean
  isUnique?: boolean
}

/** Statement for the enclosing Table Editor transaction. */
export function getCreateColumnSql(payload: CreateColumnBody) {
  return pgMeta.columns.create({
    schema: payload.schema,
    table: payload.table,
    name: payload.name,
    type: payload.type,
    default_value: payload.defaultValue,
    default_value_format: payload.defaultValueFormat,
    is_identity: payload.isIdentity,
    identity_generation: payload.identityGeneration,
    is_nullable: payload.isNullable,
    is_primary_key: payload.isPrimaryKey,
    is_unique: payload.isUnique,
    comment: payload.comment,
    check: payload.check,
    no_transaction: true,
  }).sql
}
