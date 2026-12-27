import pgMeta from '@supabase/pg-meta'
import { PGColumn } from '@supabase/pg-meta/src/pg-meta-columns'

import { CreateColumnBody } from './database-column-create-mutation'

export type UpdateColumnBody = Partial<
  Omit<CreateColumnBody, 'schema' | 'table' | 'isPrimaryKey'>
> & {
  dropDefault?: boolean
}

/** Statement for the enclosing Table Editor transaction. */
export function getUpdateColumnSql(
  originalColumn: Pick<
    PGColumn,
    | 'id'
    | 'name'
    | 'schema'
    | 'table'
    | 'table_id'
    | 'ordinal_position'
    | 'is_identity'
    | 'identity_generation'
    | 'is_unique'
  >,
  payload: UpdateColumnBody
) {
  return pgMeta.columns.update(originalColumn, {
    name: payload.name,
    type: payload.type,
    drop_default: payload.dropDefault,
    default_value: payload.defaultValue,
    default_value_format: payload.defaultValueFormat,
    is_identity: payload.isIdentity,
    identity_generation:
      payload.identityGeneration ??
      (originalColumn.identity_generation === 'ALWAYS' ? 'ALWAYS' : undefined),
    is_nullable: payload.isNullable,
    is_unique: payload.isUnique,
    comment: payload.comment,
    check: payload.check,
    no_transaction: true,
  }).sql
}
