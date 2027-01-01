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
import { chunk, find, isEmpty } from 'lodash'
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
import { createDatabaseColumn } from '@/data/database-columns/database-column-create-mutation'
import { deleteDatabaseColumn } from '@/data/database-columns/database-column-delete-mutation'
import { updateDatabaseColumn } from '@/data/database-columns/database-column-update-mutation'
import type { Constraint } from '@/data/database/constraints-query'
import { ForeignKeyConstraint } from '@/data/database/foreign-key-constraints-query'
import { unguarded } from '@/data/fetchers'
import { prefetchEditorTablePage } from '@/data/prefetchers/project.$ref.editor.$id'
import { getQueryClient } from '@/data/query-client'
import { executeSql, MAX_QUERY_SIZE } from '@/data/sql/execute-sql-mutation'
import { prefetchTableEditor } from '@/data/table-editor/table-editor-query'
import { executeWithRetry } from '@/data/table-rows/table-rows-query'
import { tableKeys } from '@/data/tables/keys'
import { invalidateTableMetadata } from '@/data/tables/table-metadata-invalidation'
import { getTable, getTableQuery, RetrieveTableResult } from '@/data/tables/table-retrieve-query'
import {
  UpdateTableBody,
  updateTable as updateTableMutation,
} from '@/data/tables/table-update-mutation'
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

const addPrimaryKey = async (
  projectRef: string,
  connectionString: string | undefined | null,
  schema: string,
  table: string,
  columns: string[]
) => {
  const query = getAddPrimaryKeySQL({ schema, table, columns })
  return await executeSql({
    projectRef: projectRef,
    connectionString: connectionString,
    sqlOrigin: 'studio',
    queryName: 'primary-keys',
    sql: query,
    queryKey: ['primary-keys'],
    grant: unguarded.migrating,
  })
}

const dropConstraint = async (
  projectRef: string,
  connectionString: string | undefined | null,
  schema: string,
  table: string,
  name: string
) => {
  const query = getDropConstraintSQL({ schema, table, name })
  return await executeSql({
    projectRef: projectRef,
    connectionString: connectionString,
    sqlOrigin: 'studio',
    queryName: 'drop-constraint',
    sql: query,
    queryKey: ['drop-constraint'],
    grant: unguarded.migrating,
  })
}

const addForeignKey = async ({
  projectRef,
  connectionString,
  table,
  foreignKeys,
}: {
  projectRef: string
  connectionString?: string | null
  table: { schema: string; name: string }
  foreignKeys: ForeignKey[]
}) => {
  const query = getAddForeignKeySQL({ table, foreignKeys })
  return await executeSql({
    projectRef: projectRef,
    connectionString: connectionString,
    sqlOrigin: 'studio',
    queryName: 'foreign-keys-add',
    sql: query,
    queryKey: ['foreign-keys'],
    grant: unguarded.migrating,
  })
}

const removeForeignKey = async ({
  projectRef,
  connectionString,
  table,
  foreignKeys,
}: {
  projectRef: string
  connectionString?: string | null
  table: { schema: string; name: string }
  foreignKeys: ForeignKey[]
}) => {
  const query = getRemoveForeignKeySQL({ table, foreignKeys })
  return await executeSql({
    projectRef: projectRef,
    connectionString: connectionString,
    sqlOrigin: 'studio',
    queryName: 'foreign-keys-remove',
    sql: query,
    queryKey: ['foreign-keys'],
    grant: unguarded.migrating,
  })
}

const updateForeignKey = async ({
  projectRef,
  connectionString,
  table,
  foreignKeys,
}: {
  projectRef: string
  connectionString?: string | null
  table: { schema: string; name: string }
  foreignKeys: ForeignKey[]
}) => {
  const query = safeSql`${getRemoveForeignKeySQL({ table, foreignKeys })} ${getAddForeignKeySQL({ table, foreignKeys })}`
  return await executeSql({
    projectRef: projectRef,
    connectionString: connectionString,
    sqlOrigin: 'studio',
    queryName: 'foreign-keys-update',
    sql: query,
    queryKey: ['foreign-keys'],
    grant: unguarded.migrating,
  })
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

/** TODO: Refactor to do in a single transaction */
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
    // Once pg-meta supports composite keys, we can remove this logic
    const { isPrimaryKey, ...formattedPayload } = payload
    await createDatabaseColumn({
      projectRef: projectRef,
      connectionString: connectionString,
      payload: formattedPayload,
    })

    // Firing createColumn in createTable will bypass this block
    if (isPrimaryKey) {
      toast.loading('Assigning primary key to column...', { id: toastId })
      // Same logic in createTable: Remove any primary key constraints first (we'll add it back later)
      const existingPrimaryKeys = selectedTable.primary_keys.map((x) => x.name)

      if (existingPrimaryKeys.length > 0 && primaryKey !== undefined) {
        await dropConstraint(
          projectRef,
          connectionString,
          payload.schema,
          payload.table,
          primaryKey.name
        )
      }

      const primaryKeyColumns = existingPrimaryKeys.concat([formattedPayload.name])
      await addPrimaryKey(
        projectRef,
        connectionString,
        payload.schema,
        payload.table,
        primaryKeyColumns
      )
    }

    // Then add the foreign key constraints here
    if (foreignKeyRelations.length > 0) {
      await addForeignKey({
        projectRef,
        connectionString,
        table: { schema: payload.schema, name: payload.table },
        foreignKeys: foreignKeyRelations,
      })
    }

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

/** TODO: Refactor to do in a single transaction */
export const updateColumn = async ({
  projectRef,
  connectionString,
  originalColumn,
  payload,
  selectedTable,
  primaryKey,
  foreignKeyRelations = [],
  existingForeignKeyRelations = [],
  skipPKCreation,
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
  skipPKCreation?: boolean
  skipSuccessMessage?: boolean
  track?: Track
}) => {
  try {
    const { isPrimaryKey, ...formattedPayload } = payload
    const hasColumnFieldChanges = Object.keys(formattedPayload).length > 0
    const hasPrimaryKeyChange = !skipPKCreation && isPrimaryKey !== undefined
    await updateDatabaseColumn({
      projectRef,
      connectionString,
      originalColumn,
      payload: formattedPayload,
    })

    if (hasPrimaryKeyChange) {
      const existingPrimaryKeys = selectedTable.primary_keys.map((x) => x.name)

      // Primary key is getting updated for the column
      if (existingPrimaryKeys.length > 0 && primaryKey !== undefined) {
        await dropConstraint(
          projectRef,
          connectionString,
          originalColumn.schema,
          originalColumn.table,
          primaryKey.name
        )
      }

      const columnName = formattedPayload.name ?? originalColumn.name
      const primaryKeyColumns = isPrimaryKey
        ? existingPrimaryKeys.concat([columnName])
        : existingPrimaryKeys.filter((x) => x !== columnName)

      if (primaryKeyColumns.length) {
        await addPrimaryKey(
          projectRef,
          connectionString,
          originalColumn.schema,
          originalColumn.table,
          primaryKeyColumns
        )
      }
    }

    // Then update foreign keys
    const hasForeignKeyChange =
      foreignKeyRelations.length > 0
        ? await updateForeignKeys({
            projectRef,
            connectionString,
            table: { schema: originalColumn.schema, name: originalColumn.table },
            foreignKeys: foreignKeyRelations,
            existingForeignKeyRelations,
          })
        : false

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

/** TODO: Refactor to do in a single transaction */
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

  // The following query will copy the structure of the table along with indexes, constraints and
  // triggers. However, foreign key constraints are not duplicated over - has to be done separately
  await executeSql({
    projectRef,
    connectionString,
    sqlOrigin: 'studio',
    queryName: 'table-duplicate',
    sql: getDuplicateTableSQL({
      sourceTableName,
      sourceTableSchema,
      duplicatedTableName,
      comment: payload.comment,
    }),
    grant: unguarded.migrating,
  })
  await queryClient.invalidateQueries({ queryKey: tableKeys.list(projectRef, sourceTableSchema) })

  // Duplicate foreign key constraints over
  if (foreignKeyRelations.length > 0) {
    await addForeignKey({
      projectRef,
      connectionString,
      table: { ...duplicateTable, name: payload.name },
      foreignKeys: foreignKeyRelations,
    })
  }

  // Duplicate rows if needed
  if (isDuplicateRows) {
    await executeSql({
      projectRef,
      connectionString,
      sqlOrigin: 'studio',
      queryName: 'table-duplicate-rows',
      sql: getDuplicateRowsSQL({
        sourceTableName,
        sourceTableSchema,
        duplicatedTableName,
      }),
      grant: unguarded.migrating,
    })

    // Insert into does not copy over auto increment sequences, so we manually do it next if any
    const columns = duplicateTable.columns ?? []
    const identityColumns = columns.filter((column) => column.identity_generation !== null)
    identityColumns.map(async (column) => {
      await executeSql({
        projectRef,
        connectionString,
        sqlOrigin: 'studio',
        queryName: 'table-duplicate-identity-sequence',
        sql: getDuplicateIdentitySequenceSQL({
          sourceTableName,
          sourceTableSchema,
          duplicatedTableName,
          columnName: column.name,
        }),
        grant: unguarded.migrating,
      })
    })
  }

  const tables = await queryClient.fetchQuery({
    queryKey: tableKeys.list(projectRef, sourceTableSchema),
    queryFn: ({ signal }) =>
      getTables({ projectRef, connectionString, schema: sourceTableSchema }, signal),
  })

  const duplicatedTable = find(tables, { schema: sourceTableSchema, name: duplicatedTableName })!

  if (isRLSEnabled) {
    await updateTableMutation({
      projectRef,
      connectionString,
      id: duplicatedTable?.id!,
      name: duplicatedTable?.name!,
      schema: duplicatedTable?.schema!,
      payload: { rls_enabled: isRLSEnabled },
    })
  }

  return duplicatedTable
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
    const { sql: columnSQL } = pgMeta.columns.create({
      schema: columnPayload.schema,
      table: columnPayload.table,
      name: columnPayload.name,
      type: columnPayload.type,
      default_value: columnPayload.defaultValue,
      default_value_format: columnPayload.defaultValueFormat,
      is_identity: columnPayload.isIdentity,
      is_nullable: columnPayload.isNullable,
      is_primary_key: columnPayload.isPrimaryKey,
      is_unique: columnPayload.isUnique,
      comment: columnPayload.comment,
      check: columnPayload.check,
      no_transaction: true,
    })
    sqlStatements.push(columnSQL)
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

/** TODO: Refactor to do in a single transaction */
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
 * depends on the order of the columns in the form, and a failure leaves earlier renames written.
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
  existing: Pick<ForeignKeyConstraint, 'source_columns'>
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
        column.source === existing.source_columns[index]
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
  // Whichever column the key was picked from, a key rewritten after renames that run into each
  // other can end up half-applied, so stop here instead of relying on the source matching below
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

  // Only renames that succeeded: a failed column update leaves the old name in place, and a
  // foreign key must not be pointed at a name that was never written
  const committedRenames = new Map<string, string>()

  const { isUpdated: isPrimaryKeyUpdated, columnNames: primaryKeyColumns } = getPrimaryKeyChange({
    table,
    columns,
  })

  if (isPrimaryKeyUpdated) {
    // Remove any primary key constraints first (we'll add it back later)
    // If we do it later, and if the user deleted a PK column, we'd need to do
    // an additional check when removing PK if the column in the PK was removed
    // So doing this one step earlier, lets us skip that additional check.
    if (primaryKey !== undefined) {
      await dropConstraint(projectRef, connectionString, table.schema, table.name, primaryKey.name)
    }
  }

  if (Object.keys(payload).length > 0) {
    await updateTableMutation({
      projectRef,
      connectionString,
      id: table.id,
      name: table.name,
      schema: table.schema,
      payload,
    })
    await queryClient.invalidateQueries({
      queryKey: tableKeys.infiniteListPrefix(projectRef, table.schema),
    })
    if (payload.schema && payload.schema !== table.schema) {
      await queryClient.invalidateQueries({
        queryKey: tableKeys.infiniteListPrefix(projectRef, payload.schema),
      })
    }
  }

  if (payload.rls_enabled === true) {
    track('table_rls_enabled', {
      method: 'table_editor',
      schema_name: table.schema,
      table_name: payload.name ?? table.name,
    })
  }

  const updatedTable = await queryClient.fetchQuery({
    queryKey: tableKeys.retrieve(
      projectRef,
      payload.name ?? table.name,
      payload.schema ?? table.schema
    ),
    queryFn: ({ signal }) =>
      getTable(
        {
          projectRef,
          connectionString,
          name: payload.name ?? table.name,
          schema: payload.schema ?? table.schema,
        },
        signal
      ),
  })

  const originalColumns = updatedTable.columns ?? []
  const columnIds = columns.map((column) => column.id)

  // Delete any removed columns
  const columnsToRemove = originalColumns.filter((column) => !columnIds.includes(column.id))
  for (const column of columnsToRemove) {
    toast.loading(`Removing column ${column.name} from ${updatedTable.name}`, { id: toastId })
    await deleteDatabaseColumn({
      projectRef,
      connectionString,
      column,
    })
  }

  // Add any new columns / Update any existing columns
  let hasError = false
  let hasColumnChanges = columnsToRemove.length > 0
  for (const column of columns) {
    if (!column.id.includes(table.id.toString())) {
      toast.loading(`Adding column ${column.name} to ${updatedTable.name}`, { id: toastId })
      // Ensure that columns do not created as primary key first, cause the primary key will
      // be added later on further down in the code
      const columnPayload = generateCreateColumnPayload(updatedTable, {
        ...column,
        isPrimaryKey: false,
      })
      const { error } = await createColumn({
        projectRef: projectRef,
        connectionString: connectionString,
        payload: columnPayload,
        selectedTable: updatedTable,
        skipSuccessMessage: true,
        toastId,
      })
      if (!!error) hasError = true
      else hasColumnChanges = true
    } else {
      const originalColumn = find(table.columns, { id: column.id })
      if (originalColumn) {
        const columnPayload = generateUpdateColumnPayload(originalColumn, updatedTable, column)
        if (!isEmpty(columnPayload)) {
          toast.loading(`Updating column ${column.name} from ${updatedTable.name}`, { id: toastId })

          const res = await updateColumn({
            projectRef: projectRef,
            connectionString: connectionString,
            // Use the updated table name and schema since the table might have been renamed
            originalColumn: {
              ...originalColumn,
              table: updatedTable.name,
              schema: updatedTable.schema,
            },
            payload: columnPayload,
            selectedTable: updatedTable,
            skipPKCreation: true,
            skipSuccessMessage: true,
          })
          if (res?.error) {
            hasError = true
            toast.error(`Failed to update column "${column.name}": ${res.error.message}`)
          } else {
            hasColumnChanges = true
            if (columnPayload.name !== undefined) {
              committedRenames.set(originalColumn.name, columnPayload.name)
            }
          }
        }
      }
    }
  }

  // Then add back the primary keys again
  if (isPrimaryKeyUpdated && primaryKeyColumns.length > 0) {
    await addPrimaryKey(
      projectRef,
      connectionString,
      updatedTable.schema,
      updatedTable.name,
      primaryKeyColumns
    )
  }

  // Foreign keys will get updated here accordingly
  const hasForeignKeyChanges = await updateForeignKeys({
    projectRef,
    connectionString,
    table: updatedTable,
    foreignKeys: foreignKeyRelations,
    existingForeignKeyRelations,
    resolveRenames: (foreignKey, existing) =>
      applyRenamesToForeignKey({
        foreignKey,
        existing,
        renamedColumns: committedRenames,
        originalTable: { schema: table.schema, name: table.name },
        updatedTable: { schema: updatedTable.schema, name: updatedTable.name },
      }),
  })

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

  const hasChanges =
    Object.keys(payload).length > 0 ||
    hasColumnChanges ||
    isPrimaryKeyUpdated ||
    hasForeignKeyChanges

  return {
    table: await prefetchTableEditor(queryClient, {
      projectRef,
      connectionString,
      id: table.id,
    }),
    hasError,
    hasChanges,
    columnCountChanged: columns.length !== originalColumns.length,
  }
}

export const updateTable = async (args: Parameters<typeof performTableUpdate>[0]) => {
  try {
    return await performTableUpdate(args)
  } catch (error) {
    // Writes made before the failure are committed, so refresh what the editor reads. Otherwise a
    // retry would plan its renames against the table as it was before this save. The foreign key
    // list is left alone: the editor stays open and refetching it would reset the user's pending
    // foreign key edits to the saved ones.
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

// FileReader instead of `file.text()`, which ignores the byte order mark of UTF-16 files
const readFileAsText = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })

/** Returns a single INSERT for the rows, or several if it would be too large to run */
const getInsertQueries = (
  rows: Record<string, unknown>[],
  getQuery: (rows: Record<string, unknown>[]) => SafeSqlFragment
): SafeSqlFragment[] => {
  const query = getQuery(rows)
  if (rows.length === 1 || new Blob([query]).size <= MAX_QUERY_SIZE) return [query]

  const middle = Math.ceil(rows.length / 2)
  return [
    ...getInsertQueries(rows.slice(0, middle), getQuery),
    ...getInsertQueries(rows.slice(middle), getQuery),
  ]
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

  // Papa Parse decodes each slice of a file on its own, which corrupts multi-byte characters that are
  // split between two slices (mholt/PapaParse#1132). Decode the whole file first and chunk the text.
  let text: string
  try {
    text = await readFileAsText(file)
  } catch (error) {
    return { error }
  }

  return new Promise((resolve) => {
    Papa.parse(text, {
      header: true,
      // dynamicTyping has to be disabled so that "00001" doesn't get parsed as 1.
      dynamicTyping: false,
      skipEmptyLines: true,
      chunkSize: CHUNK_SIZE,
      quoteChar: file.type === 'text/tab-separated-values' ? '' : '"',
      chunk: async (results: Papa.ParseResult<unknown>, parser: Papa.Parser) => {
        // A row that is longer than a chunk leaves that chunk without any complete rows to insert
        if (results.data.length === 0) return

        parser.pause()

        const formattedData = formatRowsForInsert({
          rows: results.data,
          headers: selectedHeaders,
          columns: table.columns,
          emptyStringAsNullHeaders,
        })

        try {
          const insertQueries = getInsertQueries(formattedData, (rows) =>
            wrapWithRoleImpersonation(
              new Query().from(table.name, table.schema).insert(rows).toSql(),
              roleImpersonationState
            )
          )
          for (const insertQuery of insertQueries) {
            await executeWithRetry(() =>
              executeSql({
                projectRef,
                connectionString,
                sqlOrigin: 'studio',
                queryName: 'table-rows-spreadsheet-import',
                sql: insertQuery,
                isRoleImpersonationEnabled: isRoleImpersonationEnabled(
                  roleImpersonationState?.role
                ),
                grant: unguarded.migrating,
              })
            )
          }
        } catch (error) {
          console.warn(error)
          insertError = error
          parser.abort()
        }

        chunkNumber += 1
        const progress = (chunkNumber * CHUNK_SIZE) / text.length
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

const updateForeignKeys = async ({
  projectRef,
  connectionString,
  table,
  foreignKeys,
  existingForeignKeyRelations,
  resolveRenames = (foreignKey) => foreignKey,
}: {
  projectRef: string
  connectionString?: string | null
  table: { schema: string; name: string }
  foreignKeys: ForeignKey[]
  existingForeignKeyRelations: ForeignKeyConstraint[]
  /** Applied only to the foreign keys that get rewritten, after change detection, so a rename on its own never rewrites one */
  resolveRenames?: (foreignKey: ForeignKey, existing: ForeignKeyConstraint) => ForeignKey
}) => {
  // Foreign keys will get updated here accordingly
  const relationsToAdd = foreignKeys.filter((x) => typeof x.id === 'string')
  if (relationsToAdd.length > 0) {
    await addForeignKey({
      projectRef,
      connectionString,
      table,
      foreignKeys: relationsToAdd,
    })
  }

  const relationsToRemove = foreignKeys.filter((x) => x.toRemove)
  if (relationsToRemove.length > 0) {
    await removeForeignKey({
      projectRef,
      connectionString,
      table,
      foreignKeys: relationsToRemove,
    })
  }

  const relationsToUpdate = getForeignKeysToRewrite({
    foreignKeys,
    existingForeignKeyRelations,
  }).map(({ foreignKey, existing }) => resolveRenames(foreignKey, existing))
  if (relationsToUpdate.length > 0) {
    await updateForeignKey({
      projectRef,
      connectionString,
      table,
      foreignKeys: relationsToUpdate,
    })
  }

  return relationsToAdd.length > 0 || relationsToRemove.length > 0 || relationsToUpdate.length > 0
}
