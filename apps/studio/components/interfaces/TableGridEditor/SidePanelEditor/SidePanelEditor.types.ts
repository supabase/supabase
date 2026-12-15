import type { PGTableRelationship, SafeSqlFragment } from '@supabase/pg-meta'

import { CreateColumnBody } from '@/data/database-columns/database-column-create-mutation'
import { UpdateColumnBody } from '@/data/database-columns/database-column-update-mutation'

export interface CreateColumnPayload extends CreateColumnBody {}

export interface UpdateColumnPayload extends UpdateColumnBody {
  isPrimaryKey?: boolean
}

export interface ExtendedPostgresRelationship extends PGTableRelationship {
  deletion_action: string
  update_action: string
}

export interface ColumnField {
  id: string
  name: string
  table: string
  schema: string
  check: SafeSqlFragment | null
  comment?: string | null
  format: string
  formatSchema?: string
  defaultValue: string | null
  foreignKey?: ExtendedPostgresRelationship
  isNullable: boolean
  isUnique: boolean
  isArray: boolean
  isIdentity: boolean
  isPrimaryKey: boolean
  isNewColumn: boolean
  isEncrypted: boolean
  isSensitiveData?: boolean
}

export interface PostgresDataTypeOption {
  name: string
  description: string
  type: 'number' | 'text' | 'time' | 'json' | 'bool' | 'others'
}
