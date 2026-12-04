import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable'
import type { PGColumn } from '@supabase/pg-meta'
import {
  forwardRef,
  memo,
  Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import DataGrid, {
  CalculatedColumn,
  CellClickArgs,
  CellMouseEvent,
  DataGridHandle,
} from 'react-data-grid'
import { flushSync } from 'react-dom'
import { Button, cn, DropdownMenu, DropdownMenuTrigger } from 'ui'
import { GenericSkeletonLoader } from 'ui-patterns/ShimmeringLoader'
import { ref as valtioRef } from 'valtio'

import type { GridProps, SupaColumn, SupaRow } from '../../types'
import { isPendingAddRow, isPendingDeleteRow } from '../../types'
import { isBoolColumn } from '../../utils/types'
import { RowContextMenuContent } from '../menu/RowContextMenu'
import { ColumnOverlayItem } from './ColumnOverlayItem'
import { useOnRowsChange } from './Grid.utils'
import { GridError } from './GridError'
import { useTableFilter } from '@/components/grid/hooks/useTableFilter'
import { handleCellKeyDown } from '@/components/grid/SupabaseGrid.utils'
import { getStableRowIdentifiers } from '@/components/grid/utils/queueOperationUtils'
import { formatForeignKeys } from '@/components/interfaces/TableGridEditor/SidePanelEditor/ForeignKeySelector/ForeignKeySelector.utils'
import { AgentCellsField } from '@/components/ui/UiAgent/UiAgentParts'
import { useForeignKeyConstraintsQuery } from '@/data/database/foreign-key-constraints-query'
import { ENTITY_TYPE } from '@/data/entity-types/entity-type-constants'
import { isTableLike } from '@/data/table-editor/table-editor-types'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'
import { useCsvFileDrop } from '@/hooks/ui/useCsvFileDrop'
import type { StudioError } from '@/lib/errors/studio-errors'
import { useTrack } from '@/lib/telemetry/track'
import type { AgentCellEdit } from '@/lib/ui-agent/ui-agent-primitives'
import { useTableEditorStateSnapshot } from '@/state/table-editor'
import { useTableEditorTableStateSnapshot } from '@/state/table-editor-table'

const rowKeyGetter = (row: SupaRow) => {
  return row?.idx ?? -1
}

interface IGrid extends GridProps {
  rows: SupaRow[]
  error: StudioError | null
  isDisabled?: boolean
  isLoading: boolean
  isSuccess: boolean
  isError: boolean
}

// [Joshen] Just for visibility this is causing some hook errors in the browser
export const Grid = memo(
  forwardRef<DataGridHandle, IGrid>(
    (
      {
        width,
        height,
        containerClass,
        gridClass,
        rowClass,
        rows,
        error,
        isDisabled = false,
        isLoading,
        isSuccess,
        isError,
      },
      ref: Ref<DataGridHandle> | undefined
    ) => {
      const tableEditorSnap = useTableEditorStateSnapshot()
      const snap = useTableEditorTableStateSnapshot()
      const { filters, clearFilters } = useTableFilter()

      const { data: project } = useSelectedProjectQuery()

      const onRowsChange = useOnRowsChange(rows)

      const gridRef = useRef<DataGridHandle>(null)
      useImperativeHandle(ref, () => gridRef.current as DataGridHandle, [])

      // Edits a cell for the UI agent the way typing into it does: select it, then save.
      const handleAgentEditCell = useCallback(
        ({ row: rowText, column: columnName, value }: AgentCellEdit) => {
          const column = snap.table.columns.find((x) => x.name === columnName)
          if (!column) return `There's no column "${columnName}"`
          if (!snap.editable || column.isPrimaryKey || !column.isUpdatable) {
            return `The "${columnName}" column can't be edited here`
          }
          const matches = rows.filter((row) =>
            snap.table.columns.some((x) => row[x.name] != null && String(row[x.name]) === rowText)
          )
          if (matches.length === 0) return `No row has a value of "${rowText}"`
          if (matches.length > 1)
            return `${matches.length} rows match "${rowText}"; name a value only one row has`
          const [target] = matches
          const rowIdx = rows.indexOf(target)
          const gridColumn = snap.gridColumns.find((x) => x.key === columnName)
          if (gridColumn) gridRef.current?.selectCell({ rowIdx, idx: gridColumn.idx })

          const nextValue =
            value === null || value === undefined
              ? null
              : isBoolColumn(column.format)
                ? value === true || String(value).toLowerCase() === 'true'
                : typeof value === 'object'
                  ? JSON.stringify(value)
                  : String(value)
          const nextRows = rows.map((row) =>
            row === target ? { ...row, [columnName]: nextValue } : row
          )
          onRowsChange(nextRows, {
            indexes: [rowIdx],
            column: gridColumn as CalculatedColumn<SupaRow, unknown>,
          })
          return undefined
        },
        [rows, snap, onRowsChange]
      )

      function onSelectedRowsChange(selectedRows: Set<number>) {
        snap.setSelectedRows(selectedRows)
      }

      function onSelectedCellChange(args: {
        rowIdx: number
        row: SupaRow
        column: CalculatedColumn<SupaRow, unknown>
      }) {
        snap.setSelectedCellPosition({ idx: args.column.idx, rowIdx: args.rowIdx })
      }

      const page = snap.page
      const table = snap.table
      const tableEntityType = snap.originalTable?.entity_type
      const isForeignTable = tableEntityType === ENTITY_TYPE.FOREIGN_TABLE
      const isTableEmpty = (rows ?? []).length === 0
      const canImportData = snap.editable && !isForeignTable

      const track = useTrack()

      const { isDraggedOver, onDragOver, onFileDrop } = useCsvFileDrop({
        enabled: isTableEmpty && canImportData,
        onFileDropped: (file) => tableEditorSnap.onImportData(valtioRef(file)),
        onTelemetryEvent: (eventName) => track(eventName),
      })

      const { data } = useForeignKeyConstraintsQuery({
        projectRef: project?.ref,
        schema: table?.schema ?? undefined,
      })

      function getColumnForeignKey(columnName: string) {
        const { targetTableSchema, targetTableName, targetColumnName } =
          table?.columns.find((x) => x.name == columnName)?.foreignKey ?? {}

        const fk = data?.find(
          (key) =>
            key.source_schema === table?.schema &&
            key.source_table === table?.name &&
            key.source_columns.includes(columnName) &&
            key.target_schema === targetTableSchema &&
            key.target_table === targetTableName &&
            key.target_columns.includes(targetColumnName ?? '')
        )

        return fk !== undefined ? formatForeignKeys([fk])[0] : undefined
      }

      function onRowDoubleClick(row: SupaRow, column: { name: string }) {
        const foreignKey = getColumnForeignKey(column.name)

        if (foreignKey) {
          tableEditorSnap.onEditForeignKeyColumnValue({
            foreignKey,
            row,
            column: column as unknown as PGColumn,
          })
        }
      }

      const removeAllFilters = useCallback(() => {
        clearFilters()
      }, [clearFilters])

      // Compute columns with cellClass for dirty cells
      // This needs to be computed at render time so it reacts to operation queue changes
      const columnsWithDirtyCellClass = useMemo(() => {
        const primaryKeys = isTableLike(snap.originalTable) ? snap.originalTable.primary_keys : []
        const pendingOperations = tableEditorSnap.operationQueue.operations

        // If no pending operations, return columns as-is
        if (pendingOperations.length === 0) {
          return snap.gridColumns as CalculatedColumn<SupaRow, unknown>[]
        }

        return (snap.gridColumns as CalculatedColumn<SupaRow, unknown>[]).map((col) => {
          // Skip special columns like select column
          if (col.key === 'select-row' || col.key === 'add-column') {
            return col
          }

          return {
            ...col,
            cellClass: (row: SupaRow) => {
              // Build row identifiers from primary keys
              const rowIdentifiers: Record<string, unknown> = {}
              for (const pk of primaryKeys) {
                rowIdentifiers[pk.name] = row[pk.name]
              }

              // Check if this cell has pending changes
              const isDirty = tableEditorSnap.hasPendingCellChange(
                snap.table.id,
                getStableRowIdentifiers(row, rowIdentifiers),
                col.key
              )
              return isDirty ? 'rdg-cell--dirty' : undefined
            },
          }
        })
      }, [snap.gridColumns, snap.originalTable, snap.table.id, tableEditorSnap])

      // Compute rowClass function to style pending add/delete rows
      const computedRowClass = useMemo(() => {
        return (row: SupaRow) => {
          const classes: string[] = ['[&>.rdg-cell]:flex', '[&>.rdg-cell]:items-center']

          // Call the original rowClass if provided
          if (rowClass) {
            const originalClass = rowClass(row)
            if (originalClass) {
              classes.push(originalClass)
            }
          }
          if (isPendingAddRow(row)) {
            classes.push('rdg-row--added')
          }
          if (isPendingDeleteRow(row)) {
            classes.push('rdg-row--deleted')
          }

          return classes.length > 0 ? classes.join(' ') : undefined
        }
      }, [rowClass])

      const sensors = useSensors(
        useSensor(PointerSensor, {
          activationConstraint: {
            delay: 150,
            tolerance: 5,
          },
        })
      )
      const [draggedColumn, setDraggedColumn] = useState<SupaColumn | undefined>(undefined)
      const contextMenuTriggerRef = useRef<HTMLDivElement>(null)
      const [contextMenuKey, setContextMenuKey] = useState(0)
      const [isContextMenuOpen, setIsContextMenuOpen] = useState(false)
      const [contextMenuRow, setContextMenuRow] = useState<SupaRow | null>(null)
      const [contextMenuCellPosition, setContextMenuCellPosition] = useState<{
        idx: number
        rowIdx: number
      } | null>(null)

      const openContextMenu = useCallback(
        (
          event: React.MouseEvent,
          row: SupaRow,
          position: {
            idx: number
            rowIdx: number
          }
        ) => {
          const trigger = contextMenuTriggerRef.current
          if (!trigger) return

          trigger.style.left = `${event.clientX}px`
          trigger.style.top = `${event.clientY}px`

          flushSync(() => {
            setContextMenuRow(row)
            setContextMenuCellPosition(position)
            setContextMenuKey((prev) => prev + 1)
            setIsContextMenuOpen(true)
          })
        },
        []
      )

      const handleCellClick = useCallback(
        (_: CellClickArgs<SupaRow, unknown>, event: React.MouseEvent<HTMLElement>) => {
          event.currentTarget.focus()
        },
        []
      )

      const handleCellContextMenu = useCallback(
        (args: CellClickArgs<SupaRow, unknown>, event: CellMouseEvent) => {
          event.preventDefault()
          event.currentTarget.focus()
          args.selectCell()
          event.preventGridDefault()

          const rowIdx = rows.findIndex(
            (candidate) => candidate === args.row || candidate.idx === args.row.idx
          )
          if (rowIdx === -1) return

          const position = { idx: args.column.idx, rowIdx }
          snap.setSelectedCellPosition(position)
          openContextMenu(event, args.row, position)
        },
        [openContextMenu, rows, snap]
      )

      return (
        <div
          data-testid="table-editor-grid-container"
          className={cn('flex flex-col relative transition-colors', containerClass)}
          style={{ width: width || '100%', height: height || '50vh' }}
          onDragOver={onDragOver}
          onDragLeave={onDragOver}
          onDrop={onFileDrop}
        >
          {/* Render no rows fallback outside of the DataGrid */}
          {(rows ?? []).length === 0 && (
            <div
              className={cn(
                'absolute w-full inset-0 flex flex-col items-center justify-center p-2 z-1 pointer-events-none'
              )}
            >
              {isLoading && !isDisabled && (
                <GenericSkeletonLoader className="w-full top-9 absolute p-2" />
              )}

              {isError && (
                <div className="w-full top-9 absolute p-2 pointer-events-auto">
                  <GridError error={error} />
                </div>
              )}

              {isSuccess && (
                <>
                  {page > 1 ? (
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-sm text-light">This page does not have any data</p>
                      <div className="flex items-center space-x-2 mt-4">
                        <Button className="pointer-events-auto" onClick={() => snap.setPage(1)}>
                          Head back to first page
                        </Button>
                      </div>
                    </div>
                  ) : (filters ?? []).length === 0 ? (
                    <div
                      className={cn(
                        'flex flex-col items-center justify-center w-full h-full mt-9 transition',
                        isTableEmpty &&
                          isDraggedOver &&
                          'border-2 border-dashed border-primary-bright'
                      )}
                    >
                      <p className="text-sm text-light pointer-events-auto">This table is empty</p>
                      {tableEntityType === ENTITY_TYPE.FOREIGN_TABLE ? (
                        <div className="flex items-center space-x-2 mt-4">
                          <p className="text-sm text-light pointer-events-auto">
                            This table is a foreign table. Add data to the connected source to get
                            started.
                          </p>
                        </div>
                      ) : canImportData ? (
                        <div className="flex flex-col items-center gap-4 mt-4">
                          <Button
                            className="pointer-events-auto"
                            onClick={() => {
                              tableEditorSnap.onImportData()
                              track('import_data_button_clicked', { tableType: 'Existing Table' })
                            }}
                          >
                            Import data from CSV
                          </Button>
                          <p className="text-xs text-foreground-light pointer-events-auto">
                            or drag and drop a CSV file here
                          </p>
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-sm text-light pointer-events-auto">
                        The filters applied have returned no results from this table
                      </p>
                      <div className="flex items-center space-x-2 mt-4">
                        <Button className="pointer-events-auto" onClick={() => removeAllFilters()}>
                          Remove all filters
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <DndContext
            sensors={sensors}
            onDragStart={({ active }) => {
              // Update the dragged column state to show the drag overlay
              const column = table.columns.find((col) => col.name === active.id)
              setDraggedColumn(column)
            }}
            onDragOver={({ active, over }) => {
              // Dragged column is not over another column
              if (over == null) return
              // Dragged column is over itself
              if (active.id === over.id) return
              // Our ids are the columns keys (their names) so it's safe to either cast or call toString
              snap.moveColumn(active.id.toString(), over.id.toString())
            }}
            onDragEnd={() => {
              setDraggedColumn(undefined)
            }}
          >
            <SortableContext
              items={columnsWithDirtyCellClass.map((column) => column.key)}
              strategy={horizontalListSortingStrategy}
            >
              <DropdownMenu
                modal={false}
                open={isContextMenuOpen}
                onOpenChange={setIsContextMenuOpen}
              >
                <DropdownMenuTrigger asChild>
                  <div ref={contextMenuTriggerRef} className="fixed pointer-events-none w-0 h-0" />
                </DropdownMenuTrigger>
                {contextMenuRow && (
                  <RowContextMenuContent
                    key={contextMenuKey}
                    row={contextMenuRow}
                    selectedCellPosition={contextMenuCellPosition}
                  />
                )}
                <AgentCellsField
                  label="Table cells"
                  onEdit={handleAgentEditCell}
                  className="flex flex-col grow min-h-0"
                >
                  <DataGrid
                    ref={gridRef}
                    className={cn(
                      gridClass,
                      'grow border-t-default! border-b-0!',
                      isContextMenuOpen && 'rdg-context-menu-open'
                    )}
                    rowClass={computedRowClass}
                    columns={columnsWithDirtyCellClass}
                    rows={rows ?? []}
                    rowKeyGetter={rowKeyGetter}
                    selectedRows={snap.selectedRows}
                    onColumnResize={snap.updateColumnSize}
                    onRowsChange={onRowsChange}
                    onSelectedCellChange={onSelectedCellChange}
                    onSelectedRowsChange={onSelectedRowsChange}
                    onCellClick={handleCellClick}
                    onCellContextMenu={handleCellContextMenu}
                    onCellDoubleClick={(props) => {
                      if (typeof props.column.name === 'string') {
                        onRowDoubleClick(props.row, { name: props.column.name })
                      }
                    }}
                    onCellKeyDown={(args, event) =>
                      handleCellKeyDown(args, event, {
                        rows: rows ?? [],
                        columns: snap.table.columns,
                        onRowsChange,
                        sensitiveDataColumns: snap.sensitiveDataColumns,
                      })
                    }
                  />
                </AgentCellsField>
              </DropdownMenu>
              {/* The DragOverlay is necessary to avoid styling issues while dragging a column */}
              <DragOverlay>
                {draggedColumn ? <ColumnOverlayItem column={draggedColumn} /> : null}
              </DragOverlay>
            </SortableContext>
          </DndContext>
        </div>
      )
    }
  )
)
