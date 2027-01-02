import type { PGMaterializedView, PGTable, PGTableRelationship, PGView } from '@supabase/pg-meta'

import { WRAPPER_HANDLERS } from '@/components/interfaces/Integrations/Wrappers/Wrappers.constants'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import type { SafePostgresColumn } from '@/lib/postgres-types'

interface TableRelationship extends PGTableRelationship {
  deletion_action: 'a' | 'r' | 'c' | 'n' | 'd'
  update_action: 'a' | 'r' | 'c' | 'n' | 'd'
}

interface TableUniqueIndex {
  schema: string
  table_name: string
  table_id: number
  columns: string[]
}

export interface Table extends Omit<PGTable, 'columns'> {
  entity_type: ENTITY_TYPE.TABLE
  columns: SafePostgresColumn[]
  relationships: TableRelationship[]
  unique_indexes?: TableUniqueIndex[]
}

export interface PartitionedTable extends Omit<PGTable, 'columns'> {
  entity_type: ENTITY_TYPE.PARTITIONED_TABLE
  columns: SafePostgresColumn[]
  relationships: TableRelationship[]
  unique_indexes?: TableUniqueIndex[]
}

export interface View extends PGView {
  entity_type: ENTITY_TYPE.VIEW
  columns: SafePostgresColumn[]
}

export interface MaterializedView extends PGMaterializedView {
  entity_type: ENTITY_TYPE.MATERIALIZED_VIEW
  columns: SafePostgresColumn[]
}

export interface ForeignTable {
  entity_type: ENTITY_TYPE.FOREIGN_TABLE
  id: number
  schema: string
  name: string
  comment: string | null
  foreign_server_name: string
  foreign_data_wrapper_name: string
  foreign_data_wrapper_handler: string
  columns: SafePostgresColumn[]
}

export type Entity = Table | PartitionedTable | View | MaterializedView | ForeignTable

export type TableLike = Table | PartitionedTable

export function isTable(entity?: Entity): entity is Table {
  return entity?.entity_type === ENTITY_TYPE.TABLE
}

export function isPartitionedTable(entity?: Entity): entity is PartitionedTable {
  return entity?.entity_type === ENTITY_TYPE.PARTITIONED_TABLE
}

/**
 * Returns true if the entity is a Table or a PartitionedTable.
 * Foreign tables are not considered table-like.
 */
export function isTableLike(entity?: Entity): entity is TableLike {
  return isTable(entity) || isPartitionedTable(entity)
}

export function isForeignTable(entity?: Entity): entity is ForeignTable {
  return entity?.entity_type === ENTITY_TYPE.FOREIGN_TABLE
}

export function isMsSqlForeignTable(entity?: Entity): entity is ForeignTable {
  return isForeignTable(entity) && entity.foreign_data_wrapper_handler === WRAPPER_HANDLERS.MSSQL
}

export function isView(entity?: Entity): entity is View {
  return entity?.entity_type === ENTITY_TYPE.VIEW
}

export function isMaterializedView(entity?: Entity): entity is MaterializedView {
  return entity?.entity_type === ENTITY_TYPE.MATERIALIZED_VIEW
}

/**
 * Returns true if the entity is a View or a MaterializedView.
 */
export function isViewLike(entity?: Entity): entity is View | MaterializedView {
  return isView(entity) || isMaterializedView(entity)
}
