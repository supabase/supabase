import * as Sentry from '@sentry/react'
import type { PGTablePrimaryKey } from '@supabase/pg-meta'
import pgMeta, {
  getAddForeignKeySQL,
  getAddPrimaryKeySQL,
  getDropConstraintSQL,
  getDuplicateIdentitySequenceSQL,
  getDuplicateRowsSQL,
  getDuplicateTableSQL,
  getEnableRLSSQL,
  getRemoveForeignKeySQL,
  getUpdateIdentitySequenceSQL,
  type ForeignKey,
} from '@supabase/pg-meta'
import { joinSqlFragments, safeSql, type SafeSqlFragment } from '@supabase/pg-meta/src/pg-format'
import { Query } from '@supabase/pg-meta/src/query'
import { chunk, isEmpty } from 'lodash'
import Papa from 'papaparse'
import { toast } from 'sonner'

import {
  generateCreateColumnPayload,
  generateUpdateColumnPayload,
} from './ColumnEditor/ColumnEditor.utils'
import type { ColumnField, CreateColumnPayload, UpdateColumnPayload } from './SidePanelEditor.types'
import { checkIfRelationChanged } from './TableEditor/ForeignKeysManagement/ForeignKeysManagement.utils'
import type { ImportContent } from './TableEditor/TableEditor.types'
import type { SupaRow } from '@/components/grid/types'
import { SparkBar } from '@/components/ui/SparkBar'
import { getCreateColumnSql } from '@/data/database-columns/database-column-create-mutation'
import { getUpdateColumnSql } from '@/data/database-columns/database-column-update-mutation'
import type { Constraint } from '@/data/database/constraints-query'
import { ForeignKeyConstraint } from '@/data/database/foreign-key-constraints-query'
import { unguarded } from '@/data/fetchers'
import { prefetchEditorTablePage } from '@/data/prefetchers/project.$ref.editor.$id'
import { getQueryClient } from '@/data/query-client'
import { executeSql } from '@/data/sql/execute-sql-mutation'
import { prefetchTableEditor } from '@/data/table-editor/table-editor-query'
import { executeWithRetry } from '@/data/table-rows/table-rows-query'
import { tableKeys } from '@/data/tables/keys'
import { invalidateTableMetadata } from '@/data/tables/table-metadata-invalidation'
import { getTableQuery, RetrieveTableResult } from '@/data/tables/table-retrieve-query'
import type { UpdateTableBody } from '@/data/tables/table-update-mutation'
import { getTables } from '@/data/tables/tables-query'
import { isObject, isObjectContainingKeys, timeout, tryParseJson } from '@/lib/helpers'
import type { SafePostgresColumn } from '@/lib/postgres-types'
import { RoleImpersonationState, wrapWithRoleImpersonation } from '@/lib/role-impersonation'
import type { useTrack } from '@/lib/telemetry/track'
import type { DeepReadonly } from '@/lib/type-helpers'
import { isRoleImpersonationEnabled } from '@/state/role-impersonation-state'
import type { SidePanel } from '@/state/table-editor'

const BATCH_SIZE = 1000
const CHUNK_SIZE = 1024 * 1024 * 0.1 // 0.1MB

type Track = ReturnType<typeof useTrack>

/**
 * Extracts the row data from the current side panel state.
 * Used when queuing cell edit operations to get the row being edited.
 * Accepts both mutable and readonly (valtio snapshot) versions of SidePanel.
 *
 * @param sidePanel - The current side panel state (can be readonly from valtio snapshot)
 * @returns The row data if available, undefined otherwise
 */
export function getRowFromSidePanel(
  sidePanel: SidePanel | DeepReadonly<SidePanel> | undefined
): SupaRow | undefined {
  if (!sidePanel) return undefined

  switch (sidePanel.type) {
    case 'json':
      return sidePanel.jsonValue.row as SupaRow | undefined
    case 'cell':
      return sidePanel.value?.row as SupaRow | undefined
    case 'row':
      return sidePanel.row as SupaRow | undefined
    case 'foreign-row-selector':
      return sidePanel.foreignKey.row as SupaRow | undefined
    default:
      return undefined
  }
}

// Every statement includes its terminator. Only the outer operation may commit.
const executeEditorTransaction = async ({
  projectRef,
  connectionString,
  queryName,
  statements,
}: {
  projectRef: string
  connectionString?: string | null
  queryName: 'column-create' | 'column-update' | 'table-update' | 'table-duplicate'
  statements: SafeSqlFragment[]
}) => {
  if (statements.length === 0) return
  await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName,
    queryKey: [queryName],
    sql: safeSql`BEGIN;\n${joinSqlFragments(statements, '\n')}\nCOMMIT;`,
    grant: unguarded.migrating,
  })
}

const getPrimaryKeyStatements = (
  table: RetrieveTableResult,
  primaryKey: Constraint | undefined,
  columns: string[],
  target: { schema: string; name: string } = table
) => {
  if (table.primary_keys.length > 0 && !primaryKey) {
    throw new Error('Could not find the primary key constraint. Refresh the table and try again.')
  }
  return {
    drop:
      table.primary_keys.length > 0 && primaryKey
        ? [
            safeSql`${getDropConstraintSQL({ schema: table.schema, table: table.name, name: primaryKey.name })};`,
          ]
        : [],
    add:
      columns.length > 0
        ? [
            safeSql`${getAddPrimaryKeySQL({ schema: target.schema, table: target.name, columns, constraintName: table.primary_keys.length ? primaryKey?.name : undefined })};`,
          ]
        : [],
  }
}

const hasColumnForeignKey = ({
  columnName,
  originalColumnName = columnName,
  foreignKeyRelations,
  existingForeignKeyRelations = [],
}: {
  columnName: string
  originalColumnName?: string
  foreignKeyRelations: ForeignKey[]
  existingForeignKeyRelations?: ForeignKeyConstraint[]
}) => {
  if (foreignKeyRelations.length > 0) {
    return foreignKeyRelations.some(
      (fk) => !fk.toRemove && fk.columns.some((col) => col.source === columnName)
    )
  }
  return existingForeignKeyRelations.some((fk) => fk.source_columns.includes(originalColumnName))
}

/**
 * The methods below involve several contexts due to the UI flow of the
 * dashboard and hence do not sit within their own stores
 */

export const createColumn = async ({
  projectRef,
  connectionString,
  payload,
  selectedTable,
  primaryKey,
  foreignKeyRelations = [],
  skipSuccessMessage = false,
  toastId: _toastId,
  track,
}: {
  projectRef: string
  connectionString?: string | null
  payload: CreateColumnPayload
  selectedTable: RetrieveTableResult
  primaryKey?: Constraint
  foreignKeyRelations?: ForeignKey[]
  skipSuccessMessage?: boolean
  toastId?: string | number
  track?: Track
}) => {
  const toastId = _toastId ?? toast.loading(`Creating column "${payload.name}"...`)
  try {
    const { isPrimaryKey, ...formattedPayload } = payload
    const keys = isPrimaryKey
      ? getPrimaryKeyStatements(selectedTable, primaryKey, [
          ...selectedTable.primary_keys.map((key) => key.name),
          payload.name,
        ])
      : undefined
    const statements = [getCreateColumnSql(formattedPayload)]
    if (keys) statements.push(...keys.drop, ...keys.add)
    if (foreignKeyRelations.length > 0) {
      statements.push(
        getAddForeignKeySQL({ table: selectedTable, foreignKeys: foreignKeyRelations })
      )
    }
    await executeEditorTransaction({
      projectRef,
      connectionString,
      queryName: 'column-create',
      statements,
    })

    track?.(
      'table_column_created',
      {
        hasForeignKey: hasColumnForeignKey({
          columnName: formattedPayload.name,
          foreignKeyRelations,
        }),
        isArray: Boolean(payload.type.isArray),
      },
      { project: projectRef }
    )

    if (!skipSuccessMessage) {
      toast.success(`Successfully created column "${formattedPayload.name}"`, { id: toastId })
    }
    return { error: undefined }
  } catch (error) {
    toast.error(`An error occurred while creating the column "${payload.name}"`, { id: toastId })
    return { error }
  }
}

export const updateColumn = async ({
  projectRef,
  connectionString,
  originalColumn,
  payload,
  selectedTable,
  primaryKey,
  foreignKeyRelations = [],
  existingForeignKeyRelations = [],
  skipSuccessMessage = false,
  track,
}: {
  projectRef: string
  connectionString?: string | null
  originalColumn: DeepReadonly<SafePostgresColumn>
  payload: UpdateColumnPayload
  selectedTable: RetrieveTableResult
  primaryKey?: Constraint
  foreignKeyRelations?: ForeignKey[]
  existingForeignKeyRelations?: ForeignKeyConstraint[]
  skipSuccessMessage?: boolean
  track?: Track
}) => {
  try {
    const { isPrimaryKey, ...formattedPayload } = payload
    const hasColumnFieldChanges = Object.keys(formattedPayload).length > 0
    const hasPrimaryKeyChange = isPrimaryKey !== undefined
    const existingPrimaryKeys = selectedTable.primary_keys.map((key) => key.name)
    const keys = hasPrimaryKeyChange
      ? getPrimaryKeyStatements(
          selectedTable,
          primaryKey,
          isPrimaryKey
            ? existingPrimaryKeys.concat(formattedPayload.name ?? originalColumn.name)
            : existingPrimaryKeys.filter((name) => name !== originalColumn.name)
        )
      : undefined
    const foreignKeys = getForeignKeyStatements({
      table: selectedTable,
      foreignKeys: foreignKeyRelations,
      existingForeignKeyRelations,
      renamedColumns: formattedPayload.name
        ? new Map([[originalColumn.name, formattedPayload.name]])
        : new Map(),
    })
    const hasForeignKeyChange = foreignKeys.drop.length > 0 || foreignKeys.add.length > 0
    const statements = [...foreignKeys.drop, ...(keys?.drop ?? [])]
    if (hasColumnFieldChanges) statements.push(getUpdateColumnSql(originalColumn, formattedPayload))
    statements.push(...(keys?.add ?? []), ...foreignKeys.add)
    await executeEditorTransaction({
      projectRef,
      connectionString,
      queryName: 'column-update',
      statements,
    })

    if (hasColumnFieldChanges || hasPrimaryKeyChange || hasForeignKeyChange) {
      track?.(
        'table_column_updated',
        {
          hasForeignKey: hasColumnForeignKey({
            columnName: formattedPayload.name ?? originalColumn.name,
            originalColumnName: originalColumn.name,
            foreignKeyRelations,
            existingForeignKeyRelations,
          }),
          isArray:
            payload.type !== undefined
              ? Boolean(payload.type.isArray)
              : originalColumn.data_type === 'ARRAY',
        },
        { project: projectRef }
      )
    }

    if (!skipSuccessMessage) toast.success(`Successfully updated column "${originalColumn.name}"`)
  } catch (error: any) {
    return { error }
  }
}

export const duplicateTable = async (
  projectRef: string,
  connectionString: string | undefined | null,
  payload: { name: string; comment?: string | null },
  metadata: {
    duplicateTable: RetrieveTableResult
    isRLSEnabled: boolean
    isDuplicateRows: boolean
    foreignKeyRelations: ForeignKey[]
  }
) => {
  const queryClient = getQueryClient()
  const { duplicateTable, isRLSEnabled, isDuplicateRows, foreignKeyRelations } = metadata
  const { name: sourceTableName, schema: sourceTableSchema } = duplicateTable
  const duplicatedTableName = payload.name

  const source = { sourceTableName, sourceTableSchema, duplicatedTableName }
  const target = { schema: sourceTableSchema, name: duplicatedTableName }
  const statements = [getDuplicateTableSQL({ ...source, comment: payload.comment })]
  if (isDuplicateRows) {
    statements.push(getDuplicateRowsSQL(source))
    for (const column of duplicateTable.columns ?? []) {
      if (column.is_identity) {
        statements.push(
          getDuplicateIdentitySequenceSQL({
            sourceTableSchema,
            duplicatedTableName,
            columnName: column.name,
          })
        )
      }
    }
  }
  // Defer locking referenced tables until the row copy and sequence scans are complete.
  if (foreignKeyRelations.length > 0) {
    statements.push(getAddForeignKeySQL({ table: target, foreignKeys: foreignKeyRelations }))
  }
  if (isRLSEnabled) {
    statements.push(
      safeSql`${getEnableRLSSQL({ schema: sourceTableSchema, table: duplicatedTableName })};`
    )
  }
  await executeEditorTransaction({
    projectRef,
    connectionString,
    queryName: 'table-duplicate',
    statements,
  })
  await queryClient.invalidateQueries({ queryKey: tableKeys.list(projectRef, sourceTableSchema) })

  const tables = await queryClient.fetchQuery({
    queryKey: tableKeys.list(projectRef, sourceTableSchema),
    queryFn: ({ signal }) =>
      getTables({ projectRef, connectionString, schema: sourceTableSchema }, signal),
  })

  const copy = tables.find((table) => table.schema === target.schema && table.name === target.name)
  if (!copy)
    throw new Error(
      `Created table "${duplicatedTableName}" but could not reload it. Refresh the table list.`
    )
  return copy
}

export const createTable = async ({
  projectRef,
  connectionString,
  toastId,
  payload,
  columns = [],
  foreignKeyRelations,
  isRLSEnabled,
  importContent,
  track,
}: {
  projectRef: string
  connectionString?: string | null
  toastId: string | number
  payload: {
    name: string
    schema: string
    comment?: string | null
  }
  columns: ColumnField[]
  foreignKeyRelations: ForeignKey[]
  isRLSEnabled: boolean
  importContent?: ImportContent
  track: Track
}) => {
  const queryClient = getQueryClient()

  // Build all SQL statements for table creation, columns, and constraints
  // to execute in a single transaction for better performance and atomicity
  const sqlStatements: Array<SafeSqlFragment> = []

  // 1. Create table SQL
  const { sql: createTableSql } = pgMeta.tables.create({ ...payload, no_transaction: true })
  sqlStatements.push(createTableSql)

  // 2. Enable RLS if configured
  if (isRLSEnabled) {
    const enableRLSSQL = getEnableRLSSQL({
      schema: payload.schema,
      table: payload.name,
    })
    sqlStatements.push(enableRLSSQL)
  }

  // 3. Add columns SQL (without primary keys - those are added as constraints)
  for (const column of columns) {
    const columnPayload = generateCreateColumnPayload(
      { schema: payload.schema, name: payload.name } as RetrieveTableResult,
      { ...column, isPrimaryKey: false }
    )
    sqlStatements.push(getCreateColumnSql(columnPayload))
  }

  // 4. Add primary key constraint (supports composite keys)
  const primaryKeyColumns = columns
    .filter((column) => column.isPrimaryKey)
    .map((column) => column.name)
  if (primaryKeyColumns.length > 0) {
    const primaryKeySQL = getAddPrimaryKeySQL({
      schema: payload.schema,
      table: payload.name,
      columns: primaryKeyColumns,
    })
    sqlStatements.push(primaryKeySQL)
  }

  // 5. Add foreign key constraints
  if (foreignKeyRelations.length > 0) {
    const fkSql = getAddForeignKeySQL({
      table: { schema: payload.schema, name: payload.name },
      foreignKeys: foreignKeyRelations,
    })
    const fkSqlWithoutTrailingSemicolon = fkSql.replace(/;+$/, '') as SafeSqlFragment
    sqlStatements.push(fkSqlWithoutTrailingSemicolon)
  }

  // Execute all table creation SQL in a single transaction
  toast.loading(`Creating table ${payload.name}...`, { id: toastId })

  await Sentry.startSpan(
    { name: 'create_table.execute_sql', op: 'db.sql.transaction' },
    async (span) => {
      span.setAttribute('sql.statement_count', sqlStatements.length)
      await executeSql({
        projectRef,
        connectionString,
        sqlOrigin: 'studio',
        queryName: 'table-create-with-columns',
        sql: safeSql`BEGIN; ${joinSqlFragments(sqlStatements, ';\n')}; COMMIT;`,
        queryKey: ['table', 'create-with-columns'],
        grant: unguarded.migrating,
      })
    }
  )

  track('table_created', {
    method: 'table_editor',
    schema_name: payload.schema,
    table_name: payload.name,
  })

  if (isRLSEnabled) {
    track('table_rls_enabled', {
      method: 'table_editor',
      schema_name: payload.schema,
      table_name: payload.name,
    })
  }

  // Fetch the created table
  const table = await Sentry.startSpan(
    { name: 'create_table.fetch_table', op: 'db.table.fetch' },
    async () => {
      return await getTableQuery({
        projectRef,
        connectionString,
        name: payload.name,
        schema: payload.schema,
      })
    }
  )

  // If the user is importing data via a spreadsheet
  if (importContent !== undefined) {
    await Sentry.startSpan(
      { name: 'create_table.import_data', op: 'db.table.import' },
      async (span) => {
        const rowCount = importContent.file
          ? importContent.rowCount
          : (importContent.rows?.length ?? 0)
        span.setAttribute('import.row_count', rowCount)
        span.setAttribute('import.method', importContent.file ? 'csv' : 'paste')

        if (importContent.file && importContent.rowCount > 0) {
          // Via a CSV file
          const { error } = await insertRowsViaSpreadsheet({
            projectRef,
            connectionString,
            file: importContent.file,
            table,
            selectedHeaders: importContent.selectedHeaders,
            onProgressUpdate: (progress: number) => {
              toast.loading(
                <div className="flex flex-col space-y-2" style={{ minWidth: '220px' }}>
                  <SparkBar
                    value={progress}
                    max={100}
                    type="horizontal"
                    barClass="bg-primary-bright"
                    labelBottom={`Adding ${importContent.rowCount.toLocaleString()} rows to ${table.name}`}
                    labelBottomClass=""
                    labelTop={`${progress.toFixed(2)}%`}
                    labelTopClass="tabular-nums"
                  />
                </div>,
                { id: toastId }
              )
            },
            emptyStringAsNullHeaders: importContent.emptyStringAsNullHeaders,
          })

          if (error !== undefined) {
            span.setAttribute('import.error', 1)
            toast.error('Do check your spreadsheet if there are any discrepancies.')
            const message = isObjectContainingKeys(error, ['message'])
              ? String(error.message)
              : 'An unknown error occurred during data import.'
            toast.error(message)
            console.error('Error:', { error, message })
          }
        } else {
          // Via text copy and paste
          await insertTableRows({
            projectRef,
            connectionString,
            table,
            rows: importContent.rows,
            selectedHeaders: importContent.selectedHeaders,
            onProgressUpdate: (progress: number) => {
              toast.loading(
                <div className="flex flex-col space-y-2" style={{ minWidth: '220px' }}>
                  <SparkBar
                    value={progress}
                    max={100}
                    type="horizontal"
                    barClass="bg-primary-bright"
                    labelBottom={`Adding ${importContent.rows.length.toLocaleString()} rows to ${table.name}`}
                    labelTop={`${progress.toFixed(2)}%`}
                    labelTopClass="tabular-nums"
                  />
                </div>,
                { id: toastId }
              )
            },
            emptyStringAsNullHeaders: importContent.emptyStringAsNullHeaders,
          })
        }

        // For identity columns, manually raise the sequences (batched for performance)
        const identityColumns = columns.filter((column) => column.isIdentity)
        if (identityColumns.length > 0) {
          const updateSequenceSQL = joinSqlFragments(
            identityColumns.map((column) =>
              getUpdateIdentitySequenceSQL({
                schema: table.schema,
                table: table.name,
                column: column.name,
              })
            ),
            ';\n'
          )
          await executeSql({
            projectRef,
            connectionString,
            sqlOrigin: 'studio',
            queryName: 'sequences-update-batch-create-table',
            sql: updateSequenceSQL,
            queryKey: ['sequences', 'update-batch'],
            grant: unguarded.migrating,
          })
        }
      }
    )
  }

  await Sentry.startSpan(
    { name: 'create_table.prefetch_editor', op: 'db.table.prefetch' },
    async () => {
      await prefetchEditorTablePage({
        queryClient,
        projectRef,
        connectionString,
        id: table.id,
      })
    }
  )

  // Finally, return the created table
  return { table }
}

/** Maps the original name to the new name of every existing column that is renamed in the form. */
export const getRenamedColumns = ({
  table,
  columns,
}: {
  table: Pick<RetrieveTableResult, 'columns'>
  columns: Pick<ColumnField, 'id' | 'name'>[]
}) => {
  const originalNameById = new Map((table.columns ?? []).map((column) => [column.id, column.name]))
  const renamedColumns = new Map<string, string>()
  for (const column of columns) {
    const originalName = originalNameById.get(column.id)
    // Column names are trimmed when written (see generateUpdateColumnPayload), so compare and map trimmed
    const newName = column.name.trim()
    if (originalName !== undefined && originalName.trim() !== newName) {
      renamedColumns.set(originalName, newName)
    }
  }
  return renamedColumns
}

/** Existing foreign keys that changed in the form, paired with the constraint they were loaded from. */
const getForeignKeysToRewrite = ({
  foreignKeys,
  existingForeignKeyRelations,
}: {
  foreignKeys: ForeignKey[]
  existingForeignKeyRelations: ForeignKeyConstraint[]
}) =>
  foreignKeys
    .filter((x) => typeof x.id === 'number' && !x.toRemove)
    .flatMap((foreignKey) => {
      const existing = existingForeignKeyRelations.find((y) => foreignKey.id === y.id)
      if (existing === undefined) return []
      const hasChanged = checkIfRelationChanged(
        existing as unknown as ForeignKeyConstraint,
        foreignKey
      )
      return hasChanged ? [{ foreignKey, existing }] : []
    })

/**
 * Returns a name that one renamed column is moving to while another renamed column still holds it,
 * as when two columns swap names. Columns are renamed one at a time, so whether the save works
 * depends on the order of the columns in the form.
 */
export const findRenameConflict = (renamedColumns: ReadonlyMap<string, string>) =>
  [...renamedColumns.values()].find((newName) => renamedColumns.has(newName))

/**
 * Returns a source column name that cannot be resolved: it matches the existing constraint, which
 * would make it an original name that was renamed, but it is also the current name of a column in
 * the form, so it could equally be a column picked from the form. Names alone cannot tell the two
 * apart, so the save has to stop rather than guess and attach the key to the wrong column.
 *
 * Targets are never ambiguous: the target selector lists the saved columns of the referenced
 * table, so a target is always an original name.
 */
export const findAmbiguousForeignKeyColumn = ({
  foreignKey,
  existing,
  renamedColumns,
  columnNames,
}: {
  foreignKey: ForeignKey
  existing: Pick<ForeignKeyConstraint, 'source_columns'>
  renamedColumns: ReadonlyMap<string, string>
  /** Trimmed names of every column in the form, including columns that are new */
  columnNames: readonly string[]
}) => {
  const currentNames = new Set(columnNames)
  return foreignKey.columns.find(
    (column, index) =>
      column.source === existing.source_columns[index] &&
      renamedColumns.has(column.source) &&
      currentNames.has(column.source)
  )?.source
}

/**
 * Foreign keys loaded from the database still name columns, and the table they reference when it
 * is the table being edited, as they were before this save. Point a rewritten key at the renamed
 * columns and table so the SQL targets what exists after the save.
 *
 * A source that still matches the existing constraint is an original name and gets mapped. One that
 * differs was picked from the form, which already shows the new names, so it is kept as is. Targets
 * are always original names, because the target selector lists the saved columns of the table.
 */
export const applyRenamesToForeignKey = ({
  foreignKey,
  existing,
  renamedColumns,
  originalTable,
  updatedTable,
}: {
  foreignKey: ForeignKey
  existing?: Pick<ForeignKeyConstraint, 'source_columns'>
  renamedColumns: ReadonlyMap<string, string>
  originalTable: { schema: string; name: string }
  updatedTable: { schema: string; name: string }
}): ForeignKey => {
  const referencesSelf =
    foreignKey.schema === originalTable.schema && foreignKey.table === originalTable.name
  const isTableMoved =
    originalTable.schema !== updatedTable.schema || originalTable.name !== updatedTable.name
  if (renamedColumns.size === 0 && !(referencesSelf && isTableMoved)) return foreignKey

  return {
    ...foreignKey,
    ...(referencesSelf ? { schema: updatedTable.schema, table: updatedTable.name } : {}),
    columns: foreignKey.columns.map((column, index) => ({
      ...column,
      source:
        column.source === existing?.source_columns[index]
          ? (renamedColumns.get(column.source) ?? column.source)
          : column.source,
      target: referencesSelf ? (renamedColumns.get(column.target) ?? column.target) : column.target,
    })),
  }
}

/**
 * Compares the primary key in the form against the one on the table by column id, so that
 * renaming a key column or reordering columns in the form is not mistaken for a primary key
 * change (which would drop and re-add the constraint, and fail if foreign keys reference it).
 * `columnNames` keeps the existing key order and appends newly added key columns.
 */
export const getPrimaryKeyChange = ({
  table,
  columns,
}: {
  table: Pick<RetrieveTableResult, 'columns' | 'primary_keys'>
  columns: Pick<ColumnField, 'id' | 'name' | 'isPrimaryKey'>[]
}) => {
  const columnIdByName = new Map((table.columns ?? []).map((column) => [column.name, column.id]))
  const existingIds = table.primary_keys.flatMap((pk: PGTablePrimaryKey) => {
    const id = columnIdByName.get(pk.name)
    return id === undefined ? [] : [id]
  })

  const nextColumns = columns.filter((column) => column.isPrimaryKey)
  const nextColumnById = new Map(nextColumns.map((column) => [column.id, column]))

  const isUpdated =
    existingIds.length !== table.primary_keys.length ||
    existingIds.length !== nextColumnById.size ||
    existingIds.some((id) => !nextColumnById.has(id))

  const existingIdSet = new Set(existingIds)
  const orderedIds = [
    ...existingIds.filter((id) => nextColumnById.has(id)),
    ...nextColumns.map((column) => column.id).filter((id) => !existingIdSet.has(id)),
  ]

  return {
    isUpdated,
    columnNames: orderedIds.map((id) => nextColumnById.get(id)!.name.trim()),
  }
}

const performTableUpdate = async ({
  projectRef,
  connectionString,
  toastId,
  table,
  payload,
  columns,
  foreignKeyRelations,
  existingForeignKeyRelations,
  primaryKey,
  track,
}: {
  projectRef: string
  connectionString?: string | null
  toastId: string | number
  table: RetrieveTableResult
  payload: UpdateTableBody
  columns: ColumnField[]
  foreignKeyRelations: ForeignKey[]
  existingForeignKeyRelations: ForeignKeyConstraint[]
  primaryKey?: Constraint
  track: Track
}) => {
  const queryClient = getQueryClient()

  // Check before writing anything, so a save that has to stop leaves the table untouched
  const plannedRenames = getRenamedColumns({ table, columns })
  const foreignKeysToRewrite = getForeignKeysToRewrite({
    foreignKeys: foreignKeyRelations,
    existingForeignKeyRelations,
  })
  // Do not guess which column a rewritten foreign key should reference.
  const renameConflict =
    foreignKeysToRewrite.length > 0 ? findRenameConflict(plannedRenames) : undefined
  if (renameConflict !== undefined) {
    throw new Error(
      `Can't update a foreign key while columns are being renamed to each other's names ("${renameConflict}"). Save the column renames first, then edit the foreign key.`
    )
  }
  for (const { foreignKey, existing } of foreignKeysToRewrite) {
    const ambiguousColumn = findAmbiguousForeignKeyColumn({
      foreignKey,
      existing,
      renamedColumns: plannedRenames,
      columnNames: columns.map((column) => column.name.trim()),
    })
    if (ambiguousColumn !== undefined) {
      throw new Error(
        `Can't update the foreign key on "${ambiguousColumn}" while columns are being renamed to each other's names. Save the column renames first, then edit the foreign key.`
      )
    }
  }

  const updatedTable = {
    ...table,
    name: payload.name ?? table.name,
    schema: payload.schema ?? table.schema,
  }
  const { isUpdated, columnNames } = getPrimaryKeyChange({ table, columns })
  const keys = isUpdated
    ? getPrimaryKeyStatements(table, primaryKey, columnNames, updatedTable)
    : undefined
  const foreignKeys = getForeignKeyStatements({
    table,
    target: updatedTable,
    foreignKeys: foreignKeyRelations,
    existingForeignKeyRelations,
    renamedColumns: plannedRenames,
  })

  // Drop constraints against the original relation. All subsequent column edits
  // and replacement constraints must use its name and schema after the move.
  const statements = [...foreignKeys.drop, ...(keys?.drop ?? [])]
  const hasTableChanges = !isEmpty(payload)
  if (hasTableChanges) {
    statements.push(pgMeta.tables.update(table, { ...payload, no_transaction: true }).sql)
  }

  const originalColumns = table.columns ?? []
  const retainedIds = new Set(columns.map((column) => column.id))
  const target = { schema: updatedTable.schema, table: updatedTable.name }
  for (const column of originalColumns) {
    if (!retainedIds.has(column.id)) {
      statements.push(pgMeta.columns.remove({ ...target, name: column.name }).sql)
    }
  }
  const byId = new Map(originalColumns.map((column) => [column.id, column]))
  for (const column of columns) {
    if (column.isNewColumn) {
      const columnPayload = generateCreateColumnPayload(updatedTable, {
        ...column,
        isPrimaryKey: false,
      })
      statements.push(getCreateColumnSql(columnPayload))
      continue
    }
    const originalColumn = byId.get(column.id)
    if (!originalColumn) {
      throw new Error(`Could not find column "${column.name}". Refresh the table and try again.`)
    }
    const { isPrimaryKey: _isPrimaryKey, ...changes } = generateUpdateColumnPayload(
      originalColumn,
      updatedTable,
      column
    )
    if (!isEmpty(changes))
      statements.push(getUpdateColumnSql({ ...originalColumn, ...target }, changes))
  }
  statements.push(...(keys?.add ?? []), ...foreignKeys.add)
  if (statements.length > 0) {
    toast.loading(`Updating table ${table.name}...`, { id: toastId })
    await executeEditorTransaction({
      projectRef,
      connectionString,
      queryName: 'table-update',
      statements,
    })
  }

  if (payload.rls_enabled === true) {
    track('table_rls_enabled', {
      method: 'table_editor',
      schema_name: updatedTable.schema,
      table_name: updatedTable.name,
    })
  }
  if (hasTableChanges) {
    await queryClient.invalidateQueries({
      queryKey: tableKeys.infiniteListPrefix(projectRef, table.schema),
    })
    if (updatedTable.schema !== table.schema) {
      await queryClient.invalidateQueries({
        queryKey: tableKeys.infiniteListPrefix(projectRef, updatedTable.schema),
      })
    }
  }

  await invalidateTableMetadata(queryClient, {
    projectRef,
    schema: table.schema,
    tableId: table.id,
    tableName: table.name,
    newSchema: updatedTable.schema,
    newTableName: updatedTable.name,
    includeRows: true,
    includeLint: true,
  })

  return {
    table: await prefetchTableEditor(queryClient, {
      projectRef,
      connectionString,
      id: table.id,
    }),
    hasChanges: statements.length > 0,
    columnCountChanged: columns.length !== originalColumns.length,
  }
}

export const updateTable = async (args: Parameters<typeof performTableUpdate>[0]) => {
  try {
    return await performTableUpdate(args)
  } catch (error) {
    // Refresh metadata after a failed save or readback without resetting pending foreign key edits.
    const { projectRef, table, payload } = args
    await invalidateTableMetadata(getQueryClient(), {
      projectRef,
      schema: table.schema,
      tableId: table.id,
      tableName: table.name,
      newSchema: payload.schema ?? table.schema,
      newTableName: payload.name ?? table.name,
      includeRows: true,
      includeLint: true,
      includeForeignKeys: false,
    })
    throw error
  }
}

/**
 * Used in insertRowsViaSpreadsheet + insertTableRows
 */
export const formatRowsForInsert = ({
  rows,
  headers,
  columns = [],
  emptyStringAsNullHeaders = headers,
}: {
  rows: unknown[]
  headers: string[]
  columns?: RetrieveTableResult['columns']
  emptyStringAsNullHeaders?: string[]
}) => {
  return rows.map((row) => {
    const formattedRow: Record<string, unknown> = {}
    if (!isObject(row)) {
      return formattedRow
    }

    headers.forEach((header) => {
      const column = columns?.find((c) => c.name === header)

      const originalValue = row[header]

      if ((column?.format ?? '').includes('json')) {
        formattedRow[header] = tryParseJson(originalValue)
      } else if ((column?.data_type ?? '') === 'ARRAY') {
        if (
          typeof originalValue === 'string' &&
          originalValue.startsWith('{') &&
          originalValue.endsWith('}')
        ) {
          const formattedPostgresArraytoJsonArray = `[${originalValue.slice(1, originalValue.length - 1)}]`
          formattedRow[header] = tryParseJson(formattedPostgresArraytoJsonArray)
        } else {
          formattedRow[header] = tryParseJson(originalValue)
        }
      } else if (originalValue === '') {
        formattedRow[header] =
          column?.is_nullable && emptyStringAsNullHeaders.includes(header) ? null : ''
      } else {
        formattedRow[header] = originalValue
      }
    })
    return formattedRow
  })
}

export async function insertRowsViaSpreadsheet({
  projectRef,
  connectionString,
  file,
  table,
  selectedHeaders,
  emptyStringAsNullHeaders = selectedHeaders,
  roleImpersonationState,
  onProgressUpdate,
}: {
  projectRef: string
  connectionString: string | undefined | null
  file: File
  table: RetrieveTableResult
  selectedHeaders: string[]
  emptyStringAsNullHeaders?: string[]
  roleImpersonationState?: RoleImpersonationState
  onProgressUpdate: (progress: number) => void
}): Promise<{ error: unknown }> {
  let chunkNumber = 0
  let insertError: unknown = undefined
  const t1 = new Date()
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      // dynamicTyping has to be disabled so that "00001" doesn't get parsed as 1.
      dynamicTyping: false,
      skipEmptyLines: true,
      chunkSize: CHUNK_SIZE,
      quoteChar: file.type === 'text/tab-separated-values' ? '' : '"',
      chunk: async (results, parser) => {
        parser.pause()

        const formattedData = formatRowsForInsert({
          rows: results.data,
          headers: selectedHeaders,
          columns: table.columns,
          emptyStringAsNullHeaders,
        })

        const insertQuery = wrapWithRoleImpersonation(
          new Query().from(table.name, table.schema).insert(formattedData).toSql(),
          roleImpersonationState
        )
        try {
          await executeWithRetry(() =>
            executeSql({
              projectRef,
              connectionString,
              sqlOrigin: 'studio',
              queryName: 'table-rows-spreadsheet-import',
              sql: insertQuery,
              isRoleImpersonationEnabled: isRoleImpersonationEnabled(roleImpersonationState?.role),
              grant: unguarded.migrating,
            })
          )
        } catch (error) {
          console.warn(error)
          insertError = error
          parser.abort()
        }

        chunkNumber += 1
        const progress = (chunkNumber * CHUNK_SIZE) / file.size
        const progressPercentage = progress > 1 ? 100 : progress * 100
        onProgressUpdate(progressPercentage)
        parser.resume()
      },
      complete: () => {
        const t2 = new Date()
        console.log(
          `Total time taken for importing spreadsheet: ${(t2.getTime() - t1.getTime()) / 1000} seconds`
        )
        if (insertError === undefined) {
          const sequenceColumns = (table.columns ?? []).filter(
            (column) =>
              column.is_identity ||
              (typeof column.default_value === 'string' &&
                column.default_value.includes('nextval('))
          )

          if (sequenceColumns.length === 0) {
            resolve({ error: insertError })
            return
          }

          const updateSequenceSQL = joinSqlFragments(
            sequenceColumns.map((column) =>
              getUpdateIdentitySequenceSQL({
                schema: table.schema,
                table: table.name,
                column: column.name,
              })
            ),
            ';\n'
          )

          executeSql({
            projectRef,
            connectionString,
            sqlOrigin: 'studio',
            queryName: 'sequences-update-batch-spreadsheet-import',
            sql: updateSequenceSQL,
            queryKey: ['sequences', 'update-batch'],
            grant: unguarded.migrating,
          })
            .then(() => resolve({ error: insertError }))
            .catch((error) => resolve({ error }))
          return
        }

        resolve({ error: insertError })
      },
    })
  })
}

export async function insertTableRows({
  projectRef,
  connectionString,
  table,
  rows,
  selectedHeaders,
  emptyStringAsNullHeaders = selectedHeaders,
  roleImpersonationState,
  onProgressUpdate,
}: {
  projectRef: string
  connectionString: string | undefined | null
  table: RetrieveTableResult
  rows: unknown[]
  selectedHeaders: string[]
  emptyStringAsNullHeaders?: string[]
  roleImpersonationState?: RoleImpersonationState
  onProgressUpdate: (progress: number) => void
}): Promise<{ error: unknown }> {
  let insertError: unknown = undefined
  let insertProgress = 0

  const formattedRows = formatRowsForInsert({
    rows,
    headers: selectedHeaders,
    columns: table.columns,
    emptyStringAsNullHeaders,
  })

  const batches = chunk(formattedRows, BATCH_SIZE)
  const tasks = batches.map((batch) => {
    return () => {
      return Promise.race([
        new Promise(async (resolve, reject) => {
          const insertQuery = wrapWithRoleImpersonation(
            new Query().from(table.name, table.schema).insert(batch).toSql(),
            roleImpersonationState
          )
          try {
            await executeSql({
              projectRef,
              connectionString,
              sqlOrigin: 'studio',
              queryName: 'table-rows-insert-batch',
              sql: insertQuery,
              isRoleImpersonationEnabled: isRoleImpersonationEnabled(roleImpersonationState?.role),
              grant: unguarded.migrating,
            })
          } catch (error) {
            insertError = error
            reject(error)
          }

          insertProgress = insertProgress + batch.length / rows.length
          resolve({})
        }),
        timeout(30_000),
      ])
    }
  })

  const batchedPromises = chunk(tasks, 10)
  for (const batchedPromise of batchedPromises) {
    const res = await Promise.allSettled(batchedPromise.map((batch) => batch()))
    const failedBatch = res.find((result) => result.status === 'rejected')
    if (failedBatch?.status === 'rejected') {
      if (insertError === undefined) insertError = failedBatch.reason
      break
    }
    onProgressUpdate(insertProgress * 100)
  }

  if (insertError !== undefined) {
    return { error: insertError }
  }

  const sequenceColumns = (table.columns ?? []).filter(
    (column) =>
      column.is_identity ||
      (typeof column.default_value === 'string' && column.default_value.includes('nextval('))
  )

  if (sequenceColumns.length === 0) {
    return { error: insertError }
  }

  const updateSequenceSQL = joinSqlFragments(
    sequenceColumns.map((column) =>
      getUpdateIdentitySequenceSQL({
        schema: table.schema,
        table: table.name,
        column: column.name,
      })
    ),
    ';\n'
  )

  try {
    await executeSql({
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'sequences-update-batch-insert-rows',
      sql: updateSequenceSQL,
      queryKey: ['sequences', 'update-batch'],
      grant: unguarded.migrating,
    })
    return { error: insertError }
  } catch (error) {
    return { error }
  }
}

const getForeignKeyStatements = ({
  table,
  target = table,
  foreignKeys,
  existingForeignKeyRelations,
  renamedColumns,
}: {
  table: { id: number; schema: string; name: string }
  target?: { schema: string; name: string }
  foreignKeys: ForeignKey[]
  existingForeignKeyRelations: ForeignKeyConstraint[]
  renamedColumns: ReadonlyMap<string, string>
}) => {
  const rewrites = getForeignKeysToRewrite({ foreignKeys, existingForeignKeyRelations })
  const removed = [
    ...foreignKeys.filter((key) => key.toRemove && typeof key.id === 'number'),
    ...rewrites.map(({ foreignKey }) => foreignKey),
  ]
  const added = [
    ...foreignKeys
      .filter((key) => typeof key.id === 'string' && !key.toRemove)
      .map((foreignKey) => ({ foreignKey, existing: undefined })),
    ...rewrites,
  ].map(({ foreignKey, existing }) =>
    applyRenamesToForeignKey({
      foreignKey,
      existing,
      renamedColumns,
      originalTable: table,
      updatedTable: target,
    })
  )
  return {
    drop: removed.length ? [getRemoveForeignKeySQL({ table, foreignKeys: removed })] : [],
    add: added.length ? [getAddForeignKeySQL({ table: target, foreignKeys: added })] : [],
  }
}
